import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it } from 'vitest'

import { ProjectUpgradeAlert } from './ProjectUpgradeAlert'
import { customRender } from '@/tests/lib/custom-render'
import { addAPIMock } from '@/tests/lib/msw'
import { mockProjectGrantContext } from '@/tests/lib/project-grant-mocks'

it('preselects the preferred major upgrade and blocks confirmation if maintenance starts during review', async () => {
  mockProjectGrantContext({ ref: 'default' })
  addAPIMock({
    method: 'get',
    path: '/platform/projects/:ref/disk',
    response: { attributes: { size_gb: 8, iops: 3000, type: 'io2' } },
  })
  addAPIMock({
    method: 'get',
    path: '/v1/projects/:ref/upgrade/eligibility',
    response: {
      eligible: true,
      current_app_version: 'supabase-postgres-15.8.1.001',
      current_app_version_release_channel: 'ga',
      latest_app_version: 'supabase-postgres-17.12.0.002',
      target_upgrade_versions: [
        {
          postgres_version: '15',
          release_channel: 'ga',
          app_version: 'supabase-postgres-15.10.0.001',
        },
        {
          postgres_version: '17',
          release_channel: 'ga',
          app_version: 'supabase-postgres-17.12.0.002',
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

  const user = userEvent.setup()
  const { rerender } = customRender(
    <ProjectUpgradeAlert layout="compact" majorUpgradeState="preferred" />
  )
  expect(await screen.findByText('Postgres 17.12.0.002 is now available.')).toBeVisible()
  await user.click(screen.getByRole('button', { name: 'Review upgrade' }))
  const dialog = await screen.findByRole('dialog')
  expect(within(dialog).getByRole('combobox')).toHaveTextContent('17.12.0.002')
  expect(within(dialog).getByRole('button', { name: 'Confirm upgrade' })).toBeEnabled()

  rerender(<ProjectUpgradeAlert layout="compact" majorUpgradeState="blocked" />)
  expect(within(dialog).getByRole('button', { name: 'Confirm upgrade' })).toBeDisabled()
  expect(within(dialog).getByRole('status')).toHaveTextContent(
    'Wait for the current maintenance run to finish'
  )
  await user.click(within(dialog).getByRole('button', { name: 'Cancel' }))
  expect(screen.getByRole('button', { name: 'Review upgrade' })).toHaveAttribute(
    'aria-disabled',
    'true'
  )
})
