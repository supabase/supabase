import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, expect, it } from 'vitest'

import { ProjectUpdates } from './ProjectUpdates'
import { ProjectUpdatesTab } from '@/components/ui/DevToolbar/ProjectUpdatesTab'
import { createMockAuthContext } from '@/tests/lib/auth-helpers'
import { customRender } from '@/tests/lib/custom-render'
import { addAPIMock } from '@/tests/lib/msw'
import { createMockProfileContext } from '@/tests/lib/profile-helpers'
import { mockProjectGrantContext } from '@/tests/lib/project-grant-mocks'

beforeEach(() => {
  localStorage.removeItem('studio-project-updates-preview:default')
  mockProjectGrantContext({ ref: 'default' })
  addAPIMock({
    method: 'get',
    path: '/platform/projects/:ref/service-versions',
    response: { 'supabase-postgres': '15.10.1.100', postgrest: '12.2.8' },
  })
  addAPIMock({
    method: 'get',
    path: '/v1/projects/:ref/upgrade/eligibility',
    response: {
      eligible: true,
      current_app_version: 'supabase-postgres-15.10.1.100',
      current_app_version_release_channel: 'ga',
      latest_app_version: 'supabase-postgres-15.12.1.100',
      target_upgrade_versions: [
        {
          postgres_version: '15',
          release_channel: 'ga',
          app_version: 'supabase-postgres-15.12.1.100',
        },
        {
          postgres_version: '17',
          release_channel: 'ga',
          app_version: 'supabase-postgres-17.6.1.100',
        },
      ],
      duration_estimate_hours: 1,
      legacy_auth_custom_roles: [],
      objects_to_be_dropped: [],
      unsupported_extensions: [],
      user_defined_objects_in_internal_schemas: [],
      validation_errors: [],
      warnings: [],
    },
  })
  addAPIMock({
    method: 'get',
    path: '/platform/projects/:ref/disk',
    response: {
      attributes: {
        iops: 3000,
        size_gb: 8,
        throughput_mbps: 125,
        throughput_mibps: 125,
        type: 'gp3',
      },
    },
  })
})

it('remembers whether to show installed services alongside updates for each project', async () => {
  const user = userEvent.setup()
  function openProject() {
    return customRender(
      <>
        <ProjectUpdatesTab />
        <ProjectUpdates projectRef="default" />
      </>
    )
  }

  const first = openProject()
  expect(await screen.findByRole('heading', { name: 'Installed' })).toBeVisible()
  await user.click(screen.getByRole('checkbox', { name: 'Combine service versions and updates' }))
  expect(await screen.findByRole('heading', { name: 'Upcoming update' })).toBeVisible()
  expect(screen.queryByRole('heading', { name: 'Installed' })).not.toBeInTheDocument()
  first.unmount()

  const reopened = openProject()
  expect(await screen.findByRole('heading', { name: 'Upcoming update' })).toBeVisible()
  expect(screen.queryByRole('heading', { name: 'Installed' })).not.toBeInTheDocument()
  reopened.unmount()

  addAPIMock({ method: 'get', path: '/platform/projects/:ref/databases', response: [] })
  customRender(<ProjectUpdates projectRef="other-layout-preview" />)
  expect(await screen.findByRole('heading', { name: 'Installed' })).toBeVisible()
  expect(screen.queryByRole('heading', { name: 'Upcoming update' })).not.toBeInTheDocument()
})

it('blocks a manual upgrade when the user starts scheduled maintenance', async () => {
  const user = userEvent.setup()
  customRender(<ProjectUpdates projectRef="default" />, {
    authContext: createMockAuthContext(),
    profileContext: createMockProfileContext(),
  })
  expect(await screen.findByText('Postgres 17.6.1.100 is now available.')).toBeVisible()
  const review = await screen.findByRole('button', { name: 'Review upgrade' })
  expect(review).toBeEnabled()
  await user.click(screen.getByRole('button', { name: 'Apply now' }))
  const dialog = await screen.findByRole('alertdialog', { name: 'Apply update now' })
  await user.click(within(dialog).getByRole('button', { name: 'Apply now' }))
  expect(await screen.findByText('In progress', { exact: true })).toBeVisible()
  await waitFor(() => expect(review).toHaveAttribute('aria-disabled', 'true'))
  await user.click(review)
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
})

it('previews the major upgrade independently of the live offer and blocks it during maintenance', async () => {
  const user = userEvent.setup()
  customRender(
    <>
      <ProjectUpdatesTab />
      <ProjectUpdates projectRef="default" />
    </>
  )
  const upgradeControl = screen.getByRole('checkbox', { name: 'Postgres upgrade available' })
  const updateState = screen.getByRole('combobox', { name: 'Update state' })
  const review = () => screen.getByRole('button', { name: 'Review upgrade' })
  async function selectUpdateState(name: string) {
    await user.click(updateState)
    await user.click(within(await screen.findByRole('listbox')).getByRole('option', { name }))
  }

  expect(await screen.findByText('Postgres 15.12.1.100 is now available.')).toBeVisible()
  await user.click(upgradeControl)
  expect(await screen.findByText('Postgres 17.12.0.002 is now available.')).toBeVisible()
  await user.click(review())
  expect(await screen.findByRole('dialog', { name: 'Review Postgres upgrade' })).toBeVisible()
  expect(screen.queryByRole('button', { name: 'Confirm upgrade' })).not.toBeInTheDocument()
  await user.keyboard('{Escape}')

  await selectUpdateState('No update scheduled')
  expect(await screen.findByText('No updates scheduled')).toBeVisible()
  await user.click(review())
  expect(await screen.findByRole('dialog', { name: 'Review Postgres upgrade' })).toBeVisible()
  await user.keyboard('{Escape}')

  await selectUpdateState('In progress')
  await waitFor(() => expect(review()).toHaveAttribute('aria-disabled', 'true'))
  await user.click(review())
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()

  await user.click(upgradeControl)
  expect(await screen.findByText('Postgres 15.12.1.100 is now available.')).toBeVisible()
})
