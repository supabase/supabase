import { QueryClient } from '@tanstack/react-query'
import { act, screen } from '@testing-library/react'
import type { components, platformComponents } from 'api-types'
import { mockAnimationsApi } from 'jsdom-testing-mocks'
import { HttpResponse } from 'msw'
import { beforeEach, describe, expect, it } from 'vitest'

import { ServiceVersionsSection } from './ServiceVersionsSection'
import { configKeys } from '@/data/config/keys'
import { replicaKeys } from '@/data/read-replicas/keys'
import { createMockAuthContext } from '@/tests/lib/auth-helpers'
import { customRender } from '@/tests/lib/custom-render'
import { MockFeatureFlags } from '@/tests/lib/feature-flags'
import { addAPIMock, type APIErrorBody } from '@/tests/lib/msw'
import { createMockProfileContext } from '@/tests/lib/profile-helpers'
import { mockProjectGrantContext } from '@/tests/lib/project-grant-mocks'

type EligibilityResponse = components['schemas']['ProjectUpgradeEligibilityResponse_Output']
type ServiceVersionsResponse = platformComponents['schemas']['ServiceVersions_Output']
type Database = platformComponents['schemas']['DatabaseDetailResponse_Output']

const primary: Database = {
  identifier: 'default',
  inserted_at: '2026-01-01T00:00:00Z',
  status: 'ACTIVE_HEALTHY',
  size: null,
  region: 'us-east-1',
  cloud_provider: 'AWS',
  db_port: 5432,
  db_name: 'postgres',
  db_user: 'postgres',
  restUrl: 'https://default.supabase.co',
  db_host: 'db.default.supabase.co',
  connectionString: null,
  connection_string_read_only: null,
}

mockAnimationsApi()

const mockEligibility = (overrides: Partial<EligibilityResponse>) => {
  addAPIMock({
    method: 'get',
    path: '/v1/projects/:ref/upgrade/eligibility',
    response: () =>
      HttpResponse.json<EligibilityResponse>({
        current_app_version: 'supabase-postgres-15.8.1.060',
        current_app_version_release_channel: 'ga',
        latest_app_version: 'supabase-postgres-17.4.1.060',
        duration_estimate_hours: 1,
        eligible: true,
        legacy_auth_custom_roles: [],
        objects_to_be_dropped: [],
        target_upgrade_versions: [
          {
            postgres_version: '17',
            release_channel: 'ga',
            app_version: 'supabase-postgres-17.4.1.060',
          },
        ],
        unsupported_extensions: [],
        user_defined_objects_in_internal_schemas: [],
        validation_errors: [],
        warnings: [],
        ...overrides,
      }),
  })
}

const renderUpdates = (isCollationUxEnabled = false, queryClient?: QueryClient) =>
  customRender(
    <MockFeatureFlags
      flags={{
        collationUpgradeUxOrgs: isCollationUxEnabled ? '*' : '',
        disableProjectUpgrade: false,
      }}
    >
      <ServiceVersionsSection projectRef="default" />
    </MockFeatureFlags>,
    {
      queryClient,
      profileContext: createMockProfileContext(),
      authContext: createMockAuthContext(),
    }
  )

describe('project upgrade discovery', () => {
  beforeEach(() => {
    mockProjectGrantContext({ ref: 'default' })
    addAPIMock({
      method: 'get',
      path: '/platform/projects/:ref/service-versions',
      response: () =>
        HttpResponse.json<ServiceVersionsResponse>({
          gotrue: '2.0.0',
          postgrest: '12.2.8',
          'supabase-postgres': '15.8.1.060',
        }),
    })
  })

  it('keeps installed versions visible with one concise upgrade-check error', async () => {
    const message = 'Unable to reach the server. Please check your network or try again later.'
    addAPIMock({
      method: 'get',
      path: '/v1/projects/:ref/upgrade/eligibility',
      response: () => HttpResponse.json<APIErrorBody>({ message }, { status: 500 }),
    })
    renderUpdates()

    expect(await screen.findByText('Failed to check for Postgres upgrades')).toBeInTheDocument()
    expect(screen.getByDisplayValue('2.0.0')).toBeInTheDocument()
    expect(screen.getByDisplayValue('12.2.8')).toBeInTheDocument()
    expect(screen.getByDisplayValue('15.8.1.060')).toBeInTheDocument()
    expect(screen.getByText(message, { exact: false })).toBeInTheDocument()
    expect(screen.queryByText(/Try refreshing your browser/)).not.toBeInTheDocument()
    expect(screen.queryByText(/^Error:/)).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'contact support' })).toHaveAttribute(
      'href',
      expect.stringContaining('projectRef=default')
    )
  })

  it('shows one concise service-version error without an upgrade-check error', async () => {
    mockEligibility({ eligible: false })
    const message = 'Unable to reach the server. Please check your network or try again later.'
    addAPIMock({
      method: 'get',
      path: '/platform/projects/:ref/service-versions',
      response: () => HttpResponse.json<APIErrorBody>({ message }, { status: 500 }),
    })
    renderUpdates()

    expect(await screen.findByText('Failed to retrieve versions')).toBeInTheDocument()
    expect(screen.getByText(message, { exact: false })).toBeInTheDocument()
    expect(screen.queryByText(/Try refreshing your browser/)).not.toBeInTheDocument()
    expect(screen.queryByText(/^Error:/)).not.toBeInTheDocument()
    expect(screen.queryByText('Failed to check for Postgres upgrades')).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'contact support' })).toHaveAttribute(
      'href',
      expect.stringContaining('projectRef=default')
    )
  })

  it('uses current service versions after a failed eligibility refresh', async () => {
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
    queryClient.setQueryData<EligibilityResponse>(configKeys.upgradeEligibility('default'), {
      current_app_version: 'supabase-postgres-14.1.0.001',
      latest_app_version: 'supabase-postgres-14.1.0.001',
      current_app_version_release_channel: 'beta',
      eligible: false,
      duration_estimate_hours: 1,
      target_upgrade_versions: [],
      legacy_auth_custom_roles: [],
      objects_to_be_dropped: [],
      unsupported_extensions: [],
      user_defined_objects_in_internal_schemas: [],
      validation_errors: [],
      warnings: [],
    })
    addAPIMock({
      method: 'get',
      path: '/v1/projects/:ref/upgrade/eligibility',
      response: () => HttpResponse.json<APIErrorBody>({ message: 'Check failed' }, { status: 500 }),
    })
    renderUpdates(false, queryClient)
    await screen.findByText('Failed to check for Postgres upgrades')
    expect(screen.getByDisplayValue('15.8.1.060')).toBeInTheDocument()
    expect(screen.queryByDisplayValue('14.1.0.001')).not.toBeInTheDocument()
    expect(screen.queryByText('beta')).not.toBeInTheDocument()
    expect(screen.queryByText('Latest')).not.toBeInTheDocument()
  })

  it('shows the project error instead of loading versions indefinitely', async () => {
    addAPIMock({
      method: 'get',
      path: '/platform/projects/:ref',
      response: () =>
        HttpResponse.json<APIErrorBody>({ message: 'Project check failed' }, { status: 500 }),
    })
    renderUpdates()
    expect(await screen.findByText('Failed to retrieve project details')).toBeInTheDocument()
    expect(
      screen.queryByRole('status', { name: 'Loading service versions' })
    ).not.toBeInTheDocument()
  })

  it.each([false, true])(
    'waits for a settled replica check, including cached data: %s',
    async (hasCache) => {
      mockEligibility({})
      const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
      if (hasCache) queryClient.setQueryData(replicaKeys.list('default'), [primary])
      const response = Promise.withResolvers<Database[]>()
      const started = Promise.withResolvers<void>()
      addAPIMock({
        method: 'get',
        path: '/platform/projects/:ref/databases',
        response: async () => {
          started.resolve()
          return HttpResponse.json<Database[]>(await response.promise)
        },
      })
      addAPIMock({
        method: 'get',
        path: '/platform/projects/:ref/disk',
        response: () =>
          HttpResponse.json<platformComponents['schemas']['DiskResponse_Output']>({
            attributes: {
              type: 'gp3',
              size_gb: 8,
              iops: 3000,
              throughput_mbps: 125,
              throughput_mibps: 125,
            },
          }),
      })
      renderUpdates(false, queryClient)
      await act(async () => await started.promise)
      expect(screen.queryByRole('heading', { name: 'Available' })).not.toBeInTheDocument()
      expect(screen.queryByRole('button', { name: 'Upgrade project' })).not.toBeInTheDocument()
      await act(async () => response.resolve([primary]))
      expect(await screen.findByRole('button', { name: 'Upgrade project' })).toBeInTheDocument()
      expect(screen.getByRole('heading', { name: 'Available' })).toBeInTheDocument()
    }
  )

  it.each([
    { current_app_version: '' },
    { latest_app_version: '' },
    { target_upgrade_versions: [] },
  ])('withholds unusable upgrades when metadata is incomplete: %j', async (overrides) => {
    mockEligibility(overrides)
    addAPIMock({
      method: 'get',
      path: '/platform/projects/:ref/databases',
      response: () => HttpResponse.json<Database[]>([primary]),
    })
    renderUpdates()
    expect(await screen.findByText('Unable to check for project upgrades')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Upgrade project' })).not.toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Available' })).not.toBeInTheDocument()
  })

  it('names the target version alongside an unsupported-extension blocker', async () => {
    mockEligibility({
      eligible: false,
      validation_errors: [{ type: 'unsupported_extension', extension_name: 'pgjwt' }],
    })
    renderUpdates()
    expect(await screen.findByText('pgjwt')).toBeInTheDocument()
    expect(screen.getByText(/Postgres 17.4.1.060/)).toBeInTheDocument()
    expect(screen.getByText('Remove the unsupported extension.')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Upgrade project' })).not.toBeInTheDocument()
  })

  it('does not claim Latest when the response has no version metadata', async () => {
    mockEligibility({ eligible: false, current_app_version: '', latest_app_version: '' })
    renderUpdates()
    await screen.findByText('Unable to check for project upgrades')
    expect(screen.getByText('Refresh the page to check again.')).toBeInTheDocument()
    expect(screen.queryByText('Latest')).not.toBeInTheDocument()
  })

  it('shows a recoverable error and withholds the upgrade action when the replica check fails', async () => {
    mockEligibility({})
    addAPIMock({
      method: 'get',
      path: '/platform/projects/:ref/databases',
      response: () =>
        HttpResponse.json<APIErrorBody>({ message: 'Replica check failed' }, { status: 500 }),
    })

    renderUpdates()

    expect(await screen.findByText('Failed to check read replicas')).toBeInTheDocument()
    expect(screen.getByText(/Replica check failed/)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'contact support' })).toBeInTheDocument()
    expect(screen.queryByText(/Try refreshing your browser/)).not.toBeInTheDocument()
    expect(screen.queryByText(/^Error:/)).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Upgrade project' })).not.toBeInTheDocument()
  })
})
