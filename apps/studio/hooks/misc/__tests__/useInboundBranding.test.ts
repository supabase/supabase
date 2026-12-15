// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { useInboundBranding } from '../useInboundBranding'
import {
  GITHUB_IDENTITY_PROVIDER,
  type ExternalIdentityProviderConfig,
} from '@/lib/external-identity-providers'
import { customRenderHook } from '@/tests/lib/custom-render'

// The global mock in vitestSetup.ts stubs `useParams` to always return `{ ref: 'default' }`, which
// doesn't reflect the `method`/`destination` query params this hook relies on — restore the real
// implementation here so it reads them from the TanStack test router.
vi.mock('common', async (importOriginal) => {
  const actual = (await importOriginal()) as object
  return { ...actual }
})

const mockEnabledProviders = vi.hoisted(() => vi.fn<() => ExternalIdentityProviderConfig[]>())

vi.mock('../useEnabledIdentityProviders', () => ({
  useEnabledIdentityProviders: mockEnabledProviders,
}))

const enabledProvider: ExternalIdentityProviderConfig = GITHUB_IDENTITY_PROVIDER

describe('useInboundBranding', () => {
  beforeEach(() => {
    mockEnabledProviders.mockReturnValue([enabledProvider])
  })

  it('focuses an enabled provider without deriving a destination', () => {
    const { result } = customRenderHook(() => useInboundBranding('sign-in'), {
      initialUrl: '/sign-in?method=github',
    })

    expect(result.current.focusProvider?.authProvider).toBe('github')
    expect(result.current.destination).toBeUndefined()
  })

  it('does not focus on a destination id passed as the method param', () => {
    const { result } = customRenderHook(() => useInboundBranding('sign-in'), {
      initialUrl: '/sign-in?method=cli',
    })

    expect(result.current.focusProvider).toBeUndefined()
    expect(result.current.destination).toBeUndefined()
  })

  it('derives the destination from the destination param without a focused provider', () => {
    const { result } = customRenderHook(() => useInboundBranding('sign-in'), {
      initialUrl: '/sign-in?destination=cli',
    })

    expect(result.current.destination?.id).toBe('cli')
    expect(result.current.focusProvider).toBeUndefined()
  })

  it('keeps the destination when a provider is focused', () => {
    const { result } = customRenderHook(() => useInboundBranding('sign-in'), {
      initialUrl: '/sign-in?destination=cli&method=github',
    })

    expect(result.current.destination?.id).toBe('cli')
    expect(result.current.focusProvider?.authProvider).toBe('github')
  })

  it('ignores an unknown destination param', () => {
    const { result } = customRenderHook(() => useInboundBranding('sign-in'), {
      initialUrl: '/sign-in?destination=not-a-real-destination',
    })

    expect(result.current.destination).toBeUndefined()
    expect(result.current.focusProvider).toBeUndefined()
  })

  it('does not focus a provider that is hidden from the current flow', () => {
    mockEnabledProviders.mockReturnValue([{ ...enabledProvider, showOnSignUp: false }])

    const { result } = customRenderHook(() => useInboundBranding('sign-up'), {
      initialUrl: '/sign-up?method=github',
    })

    expect(result.current.focusProvider).toBeUndefined()
    expect(result.current.destination).toBeUndefined()
  })

  it('does not focus a provider that is not enabled', () => {
    mockEnabledProviders.mockReturnValue([])

    const { result } = customRenderHook(() => useInboundBranding('sign-in'), {
      initialUrl: '/sign-in?method=github',
    })

    expect(result.current.focusProvider).toBeUndefined()
    expect(result.current.destination).toBeUndefined()
  })
})
