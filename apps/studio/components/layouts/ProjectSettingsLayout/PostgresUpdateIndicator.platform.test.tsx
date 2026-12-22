import { QueryClient } from '@tanstack/react-query'
import { act, screen, waitFor } from '@testing-library/react'
import type { components } from 'api-types'
import { HttpResponse } from 'msw'
import { describe, expect, it, vi } from 'vitest'

import { useGenerateSettingsMenu } from './SettingsMenu.utils'
import { ProductMenu } from '@/components/ui/ProductMenu'
import { configKeys } from '@/data/config/keys'
import { projectKeys } from '@/data/projects/keys'
import { createMockAuthContext } from '@/tests/lib/auth-helpers'
import { customRender } from '@/tests/lib/custom-render'
import { addAPIMock, type APIErrorBody } from '@/tests/lib/msw'
import { createMockProfile, createMockProfileContext } from '@/tests/lib/profile-helpers'
import { mockProjectGrantContext } from '@/tests/lib/project-grant-mocks'

type Eligibility = components['schemas']['ProjectUpgradeEligibilityResponse_Output']
const available: Eligibility = {
  current_app_version: 'supabase-postgres-17.6.1.141',
  latest_app_version: 'supabase-postgres-17.12.0.010',
  current_app_version_release_channel: 'ga',
  eligible: true,
  duration_estimate_hours: 1,
  target_upgrade_versions: [],
  legacy_auth_custom_roles: [],
  objects_to_be_dropped: [],
  unsupported_extensions: [],
  user_defined_objects_in_internal_schemas: [],
  validation_errors: [],
  warnings: [],
}
const key = configKeys.upgradeEligibility('default')
const label = 'Postgres update available'

function SettingsMenu() {
  return <ProductMenu page="general" menu={useGenerateSettingsMenu()} />
}

function renderMenu(
  queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } }),
  disabledFeatures: string[] = []
) {
  customRender(<SettingsMenu />, {
    queryClient,
    profileContext: createMockProfileContext({
      profile: createMockProfile({ disabled_features: disabledFeatures }),
    }),
    authContext: createMockAuthContext(),
  })
  return queryClient
}

describe('Service Versions update indicator', () => {
  it.each([true, false])(
    'shows an available version even when eligibility is %s',
    async (eligible) => {
      mockProjectGrantContext({ ref: 'default' })
      addAPIMock({
        method: 'get',
        path: '/v1/projects/:ref/upgrade/eligibility',
        response: () =>
          HttpResponse.json<Eligibility>({
            ...available,
            eligible,
            validation_errors: eligible
              ? []
              : [{ type: 'unsupported_extension', extension_name: 'pgjwt' }],
          }),
      })
      renderMenu()
      expect(
        await screen.findByRole('link', { name: /Service Versions.*Postgres update available/ })
      ).toHaveAttribute('href', '/project/default/settings/service-versions')
    }
  )

  it.each([
    ['current', { latest_app_version: available.current_app_version }, false],
    ['unknown target', { latest_app_version: '' }, false],
    ['unknown current version', { current_app_version: '' }, false],
    ['failed refresh', {}, true],
  ] as const)('hides the dot for %s', async (_, overrides, fails) => {
    mockProjectGrantContext({ ref: 'default' })
    addAPIMock({
      method: 'get',
      path: '/v1/projects/:ref/upgrade/eligibility',
      response: () =>
        fails
          ? HttpResponse.json<APIErrorBody>({ message: 'Check failed' }, { status: 500 })
          : HttpResponse.json<Eligibility>({ ...available, ...overrides }),
    })
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
    if (fails) client.setQueryData(key, available)
    renderMenu(client)
    await waitFor(() => {
      expect(client.getQueryState(key)?.status).toBe(fails ? 'error' : 'success')
      expect(screen.queryByText(label)).not.toBeInTheDocument()
    })
  })

  it('waits for the initial availability check', async () => {
    mockProjectGrantContext({ ref: 'default' })
    const started = Promise.withResolvers<void>()
    const response = Promise.withResolvers<Eligibility>()
    addAPIMock({
      method: 'get',
      path: '/v1/projects/:ref/upgrade/eligibility',
      response: async () => {
        started.resolve()
        return HttpResponse.json<Eligibility>(await response.promise)
      },
    })
    renderMenu()
    await act(async () => await started.promise)
    expect(screen.queryByText(label)).not.toBeInTheDocument()
    await act(async () => response.resolve(available))
    expect(await screen.findByText(label)).toBeInTheDocument()
  })

  it.each(['paused', 'feature disabled'])(
    'does not fetch upgrade eligibility when %s',
    async (state) => {
      mockProjectGrantContext({
        ref: 'default',
        status: state === 'paused' ? 'INACTIVE' : 'ACTIVE_HEALTHY',
      })
      const handler = vi.fn(() => HttpResponse.json<Eligibility>(available))
      addAPIMock({
        method: 'get',
        path: '/v1/projects/:ref/upgrade/eligibility',
        response: handler,
      })
      const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
      client.setQueryData(key, available)
      renderMenu(client, state === 'feature disabled' ? ['project_settings:database_upgrades'] : [])
      await waitFor(() =>
        expect(client.getQueryState(projectKeys.detail('default'))?.status).toBe('success')
      )
      expect(screen.queryByText(label)).not.toBeInTheDocument()
      expect(handler).not.toHaveBeenCalled()
    }
  )
})
