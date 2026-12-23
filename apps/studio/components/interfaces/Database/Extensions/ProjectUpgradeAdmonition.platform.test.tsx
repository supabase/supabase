import { screen } from '@testing-library/react'
import type { components, platformComponents } from 'api-types'
import { mockAnimationsApi } from 'jsdom-testing-mocks'
import { HttpResponse } from 'msw'
import { beforeEach, describe, expect, it } from 'vitest'

import { ProjectUpgradeAdmonition } from './ProjectUpgradeAdmonition'
import { ServiceVersionsSection } from '@/components/interfaces/Settings/ServiceVersions/ServiceVersionsSection'
import { createMockAuthContext } from '@/tests/lib/auth-helpers'
import { customRender } from '@/tests/lib/custom-render'
import { MockFeatureFlags } from '@/tests/lib/feature-flags'
import { addAPIMock } from '@/tests/lib/msw'
import { createMockProfileContext } from '@/tests/lib/profile-helpers'
import { mockProjectGrantContext } from '@/tests/lib/project-grant-mocks'

type EligibilityResponse = components['schemas']['ProjectUpgradeEligibilityResponse_Output']
type ServiceVersionsResponse = platformComponents['schemas']['ServiceVersions_Output']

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
        target_upgrade_versions: [],
        unsupported_extensions: [],
        user_defined_objects_in_internal_schemas: [],
        validation_errors: [],
        warnings: [],
        ...overrides,
      }),
  })
}

const renderUpdates = (isCollationUxEnabled = false) =>
  customRender(
    <MockFeatureFlags
      flags={{
        collationUpgradeUxOrgs: isCollationUxEnabled ? '*' : '',
        disableProjectUpgrade: false,
      }}
    >
      <ServiceVersionsSection />
    </MockFeatureFlags>,
    { profileContext: createMockProfileContext(), authContext: createMockAuthContext() }
  )

describe('project upgrade discovery', () => {
  beforeEach(() => {
    mockProjectGrantContext({ ref: 'default' })
    addAPIMock({
      method: 'get',
      path: '/platform/projects/:ref/databases',
      response: () =>
        HttpResponse.json<platformComponents['schemas']['DatabaseDetailResponse_Output'][]>([]),
    })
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

  it('keeps the upgrade discoverable from Extensions when an unsupported extension blocks it', async () => {
    mockEligibility({
      eligible: false,
      validation_errors: [{ type: 'unsupported_extension', extension_name: 'pgjwt' }],
    })

    const { unmount } = customRender(<ProjectUpgradeAdmonition projectRef="default" />, {
      profileContext: createMockProfileContext(),
      authContext: createMockAuthContext(),
    })
    expect(await screen.findByRole('link', { name: 'View upgrade' })).toHaveAttribute(
      'href',
      '/project/default/settings/service-versions'
    )
    unmount()

    renderUpdates()

    expect(await screen.findByText('A newer version of Postgres is available')).toBeInTheDocument()
    expect(screen.getByText('pgjwt')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Manage' })).toHaveAttribute(
      'href',
      '/project/default/database/extensions?filter=pgjwt'
    )
    expect(screen.queryByRole('button', { name: 'Upgrade project' })).not.toBeInTheDocument()
  })

  it('does not suggest a project image upgrade when the project is already current', async () => {
    mockEligibility({
      eligible: false,
      current_app_version: 'supabase-postgres-17.4.1.060',
    })
    customRender(
      <>
        <ProjectUpgradeAdmonition projectRef="default" />
        <ServiceVersionsSection />
      </>,
      {
        profileContext: createMockProfileContext(),
        authContext: createMockAuthContext(),
      }
    )
    expect(await screen.findByText('Latest')).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'View upgrade' })).not.toBeInTheDocument()
  })
})
