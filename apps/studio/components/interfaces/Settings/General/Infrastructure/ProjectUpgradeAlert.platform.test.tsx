import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { components, platformComponents } from 'api-types'
import { mockAnimationsApi } from 'jsdom-testing-mocks'
import { HttpResponse } from 'msw'
import { describe, expect, it, vi } from 'vitest'

import { ProjectUpgradeAlert } from './ProjectUpgradeAlert'
import { COLLATION_DOCS_URL } from '@/components/interfaces/Database/Collation/Collation.constants'
import { createMockAuthContext } from '@/tests/lib/auth-helpers'
import { customRender } from '@/tests/lib/custom-render'
import { MockFeatureFlags } from '@/tests/lib/feature-flags'
import { addAPIMock } from '@/tests/lib/msw'
import { createMockProfileContext } from '@/tests/lib/profile-helpers'
import { mockProjectGrantContext } from '@/tests/lib/project-grant-mocks'

type EligibilityResponse = components['schemas']['ProjectUpgradeEligibilityResponse_Output']
type EligibilityWarning = EligibilityResponse['warnings'][number]
type DiskResponse = platformComponents['schemas']['DiskResponse_Output']

mockAnimationsApi()

const COLLATION_TITLE = "Your database's collation will change with this upgrade"

function mockUpgradeContext(warnings: EligibilityWarning[]) {
  mockProjectGrantContext({ ref: 'default' })
  addAPIMock({
    method: 'get',
    path: '/platform/projects/:ref/disk',
    response: () =>
      HttpResponse.json<DiskResponse>({
        attributes: {
          type: 'gp3',
          size_gb: 8,
          iops: 3000,
          throughput_mbps: 125,
          throughput_mibps: 125,
        },
      }),
  })
  addAPIMock({
    method: 'get',
    path: '/v1/projects/:ref/upgrade/eligibility',
    response: () =>
      HttpResponse.json<EligibilityResponse>({
        current_app_version: 'supabase-postgres-15.8.1.060',
        current_app_version_release_channel: 'ga',
        duration_estimate_hours: 1,
        eligible: true,
        latest_app_version: 'supabase-postgres-17.4.1.060',
        legacy_auth_custom_roles: [],
        objects_to_be_dropped: [],
        target_upgrade_versions: [
          {
            app_version: 'supabase-postgres-17.4.1.060',
            postgres_version: '17',
            release_channel: 'ga',
          },
        ],
        unsupported_extensions: [],
        user_defined_objects_in_internal_schemas: [],
        validation_errors: [],
        warnings,
      }),
  })
}

const renderAlert = ({ isCollationUxEnabled }: { isCollationUxEnabled: boolean }) =>
  customRender(
    <MockFeatureFlags
      flags={{
        collationUpgradeUxOrgs: isCollationUxEnabled ? '*' : '',
        disableProjectUpgrade: false,
      }}
    >
      <ProjectUpgradeAlert />
    </MockFeatureFlags>,
    { profileContext: createMockProfileContext(), authContext: createMockAuthContext() }
  )

/** Opens the confirm dialog once the eligibility response has rendered, so its contents are settled. */
const openDialog = async () => {
  await screen.findByText('Postgres 17.4.1.060 is available for your project.')
  expect(screen.getByRole('link', { name: 'Learn more' })).toHaveAttribute(
    'href',
    expect.stringContaining('/guides/platform/upgrading#specific-upgrade-notes')
  )
  await userEvent.click(screen.getByRole('button', { name: 'Upgrade project' }))
  const dialog = await screen.findByRole('dialog')
  expect(within(dialog).getByText('Upgrade Postgres')).toBeInTheDocument()
  return dialog
}

describe('ProjectUpgradeAlert collation notice', () => {
  it('shows the notice with a docs link when the warning is present and the flag is on', async () => {
    mockUpgradeContext([{ type: 'collation_reindex_required' }])

    renderAlert({ isCollationUxEnabled: true })
    expect(screen.queryByText(COLLATION_TITLE)).not.toBeInTheDocument()
    const dialog = await openDialog()

    expect(within(dialog).getByRole('region', { name: 'Upgrade notes' })).toBeInTheDocument()
    expect(within(dialog).getAllByRole('alert')).toHaveLength(1)
    expect(within(dialog).getByText(COLLATION_TITLE)).toBeInTheDocument()
    expect(
      within(dialog).getByText(/Supabase will try to fix affected indexes/)
    ).toBeInTheDocument()
    expect(within(dialog).getByRole('link', { name: 'Learn more' })).toHaveAttribute(
      'href',
      COLLATION_DOCS_URL
    )
  })

  it('hides the notice when the flag is off', async () => {
    mockUpgradeContext([{ type: 'collation_reindex_required' }])

    renderAlert({ isCollationUxEnabled: false })
    const dialog = await openDialog()

    expect(within(dialog).queryByText(COLLATION_TITLE)).not.toBeInTheDocument()
  })

  it('hides the notice when the warning is absent', async () => {
    mockUpgradeContext([{ type: 'ltree_reindex_required' }])

    renderAlert({ isCollationUxEnabled: true })
    const dialog = await openDialog()

    expect(within(dialog).queryByText(COLLATION_TITLE)).not.toBeInTheDocument()
    expect(
      within(dialog).getByText('ltree indexes must be reindexed after this upgrade')
    ).toBeInTheDocument()
  })
})

it('submits the selected project image only after confirming the upgrade', async () => {
  mockUpgradeContext([])
  const submitUpgrade = vi.fn()
  addAPIMock({
    method: 'post',
    path: '/v1/projects/:ref/upgrade',
    response: async ({ request, params }) => {
      submitUpgrade(params.ref, await request.json())
      return HttpResponse.json({ tracking_id: 'mock-upgrade' })
    },
  })

  renderAlert({ isCollationUxEnabled: false })
  const dialog = await openDialog()
  expect(submitUpgrade).not.toHaveBeenCalled()

  await userEvent.click(within(dialog).getByRole('button', { name: 'Confirm upgrade' }))

  await waitFor(() => {
    expect(submitUpgrade).toHaveBeenCalledExactlyOnceWith('default', {
      target_version: '17',
      release_channel: 'ga',
    })
  })
})
