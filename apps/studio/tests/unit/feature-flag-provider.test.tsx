import { act, render, waitFor } from '@testing-library/react'
import {
  AuthContext,
  FeatureFlagProvider,
  gotrueClient,
  useFeatureFlags,
  type CallFeatureFlagsResponse,
  type FeatureFlagContextType,
} from 'common'
import { HttpResponse } from 'msw'
import type { ComponentProps } from 'react'
import { describe, expect, it, vi } from 'vitest'

import { FeatureFlagProviderWithOrgContext } from '@/components/interfaces/App/FeatureFlagProviderWithOrgContext'
import { API_URL } from '@/lib/constants'
import { createMockAuthContext, createMockSession } from '@/tests/lib/auth-helpers'
import { customRender } from '@/tests/lib/custom-render'
import { addAPIMock, type APIErrorBody } from '@/tests/lib/msw'

type AuthContextValue = ComponentProps<typeof AuthContext.Provider>['value']
type ConfigCatFlagsFetcher = NonNullable<
  ComponentProps<typeof FeatureFlagProvider>['getConfigCatFlags']
>

const LOGGED_OUT: AuthContextValue = {
  session: null,
  error: null,
  isLoading: false,
  refreshSession: async () => null,
}

const ANOTHER_USER = createMockAuthContext({
  session: createMockSession({ user: { ...createMockSession().user, id: 'another-user' } }),
})

let flags: FeatureFlagContextType
const FlagsProbe = () => {
  flags = useFeatureFlags()
  return null
}

const renderProvider = (auth: AuthContextValue, getConfigCatFlags: ConfigCatFlagsFetcher) => {
  const tree = (authContext: AuthContextValue) => (
    <AuthContext.Provider value={authContext}>
      <FeatureFlagProvider enabled={{ cc: true, ph: false }} getConfigCatFlags={getConfigCatFlags}>
        <FlagsProbe />
      </FeatureFlagProvider>
    </AuthContext.Provider>
  )
  const { rerender } = render(tree(auth))
  return { changeAuth: (authContext: AuthContextValue) => rerender(tree(authContext)) }
}

const flagsLoaded = () => waitFor(() => expect(flags.hasLoaded).toBe(true))

// The first fetch lands at once, the refetch only when `landRefetch` is called
const createFetcherWithHeldRefetch = () => {
  let landRefetch = () => {}
  const refetch = new Promise<[]>((resolve) => {
    landRefetch = () => resolve([])
  })
  const fetcher = vi.fn<ConfigCatFlagsFetcher>().mockResolvedValueOnce([]).mockReturnValue(refetch)
  return { fetcher, landRefetch: () => landRefetch() }
}

describe('FeatureFlagProvider hasFlagsForSignedInUser', () => {
  it('is true for flags fetched for the signed-in user', async () => {
    renderProvider(createMockAuthContext(), async () => [])
    await flagsLoaded()

    expect(flags.hasFlagsForSignedInUser).toBe(true)
  })

  it('is false for a logged-out visitor', async () => {
    renderProvider(LOGGED_OUT, async () => [])
    await flagsLoaded()

    expect(flags.hasFlagsForSignedInUser).toBe(false)
  })

  it.each<[string, AuthContextValue]>([
    ['flags fetched before sign-in', LOGGED_OUT],
    ['flags fetched for another user', ANOTHER_USER],
  ])('is false for %s until the refetch lands', async (_, authAtFirstFetch) => {
    const { fetcher, landRefetch } = createFetcherWithHeldRefetch()
    const { changeAuth } = renderProvider(authAtFirstFetch, fetcher)
    await flagsLoaded()

    changeAuth(createMockAuthContext())
    expect(flags.hasFlagsForSignedInUser).toBe(false)

    landRefetch()
    await waitFor(() => expect(flags.hasFlagsForSignedInUser).toBe(true))
  })
})

describe('FeatureFlagProvider PostHog flags for a user with MFA enabled', () => {
  it('loads the flags refused to the pre-MFA token once the challenge is verified', async () => {
    const onAuthStateChange = vi.spyOn(gotrueClient, 'onAuthStateChange')
    const session = createMockSession()
    let isMfaVerified = false
    addAPIMock({
      method: 'get',
      path: '/platform/telemetry/feature-flags',
      response: () =>
        isMfaVerified
          ? HttpResponse.json<CallFeatureFlagsResponse>({ someExperiment: 'variant' })
          : HttpResponse.json<APIErrorBody>(
              { message: 'Insufficient AAL: MFA required' },
              { status: 403 }
            ),
    })

    render(
      <AuthContext.Provider value={createMockAuthContext({ session })}>
        <FeatureFlagProvider API_URL={API_URL} enabled={{ cc: false, ph: true }}>
          <FlagsProbe />
        </FeatureFlagProvider>
      </AuthContext.Provider>
    )
    await flagsLoaded()
    expect(flags.posthog).not.toHaveProperty('someExperiment')

    isMfaVerified = true
    act(() => {
      onAuthStateChange.mock.calls.forEach(([notifySubscriber]) =>
        notifySubscriber('MFA_CHALLENGE_VERIFIED', session)
      )
    })

    await waitFor(() => expect(flags.posthog).toEqual({ someExperiment: 'variant' }))
  })
})

describe('FeatureFlagProviderWithOrgContext route org slug fallback', () => {
  it('sends the route organization_slug on the initial flag fetch while selected organization is pending', async () => {
    const requestedOrgSlugs: Array<string | null> = []
    addAPIMock({
      method: 'get',
      path: '/platform/telemetry/feature-flags',
      response: ({ request }) => {
        requestedOrgSlugs.push(new URL(request.url).searchParams.get('organization_slug'))
        return HttpResponse.json<CallFeatureFlagsResponse>({ orgScopedFlag: true })
      },
    })

    customRender(
      <FeatureFlagProviderWithOrgContext API_URL={API_URL} enabled={{ cc: false, ph: true }}>
        <FlagsProbe />
      </FeatureFlagProviderWithOrgContext>,
      {
        initialUrl: '/org/acme-org/billing',
        authContext: createMockAuthContext(),
      }
    )

    await flagsLoaded()
    expect(requestedOrgSlugs[0]).toBe('acme-org')
    expect(flags.posthog).toEqual({ orgScopedFlag: true })
  })
})
