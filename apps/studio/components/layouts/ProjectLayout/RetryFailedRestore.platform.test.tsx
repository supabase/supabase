import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { platformComponents as components } from 'api-types'
import { mockAnimationsApi } from 'jsdom-testing-mocks'
import { HttpResponse } from 'msw'
import { describe, expect, test, vi } from 'vitest'

import { RetryFailedRestore } from './RetryFailedRestore'
import { customRender } from '@/tests/lib/custom-render'
import { addAPIMock } from '@/tests/lib/msw'
import { NO_PERMISSIONS } from '@/tests/lib/permissions-fixtures'
import { createMockProfileContext } from '@/tests/lib/profile-helpers'
import { mockProjectGrantContext } from '@/tests/lib/project-grant-mocks'

type BackupsResponse = components['schemas']['BackupsResponse_Output']
type Backup = BackupsResponse['backups'][number]

vi.mock('common', async () => {
  const actual = await vi.importActual<Record<string, unknown>>('common')
  return { ...actual, useIsLoggedIn: () => true, useParams: () => ({ ref: 'default' }) }
})

mockAnimationsApi()

const createBackup = (overrides: Partial<Backup>): Backup => ({
  id: 1,
  inserted_at: '2026-11-20T03:00:00.000Z',
  isPhysicalBackup: true,
  project_id: 1,
  status: 'COMPLETED',
  ...overrides,
})

const mockBackups = (backups: Backup[]) =>
  addAPIMock({
    method: 'get',
    path: '/platform/database/:ref/backups',
    response: () =>
      HttpResponse.json<BackupsResponse>({
        backups,
        physicalBackupData: {},
        pitr_enabled: false,
        region: 'us-east-1',
        walg_enabled: true,
      }),
  })

const mockRestore = () => {
  const requests: Array<{ ref: string | undefined; body: unknown }> = []
  addAPIMock({
    method: 'post',
    path: '/platform/database/:ref/backups/restore-physical',
    response: async ({ request, params }) => {
      requests.push({ ref: params.ref as string | undefined, body: await request.json() })
      return HttpResponse.json<Record<string, never>>({}, { status: 201 })
    },
  })
  return requests
}

// Permissions resolve asynchronously, and the button stays aria-disabled until they do
const clickRetryRestore = async () => {
  const button = await screen.findByRole('button', { name: 'Retry restore' })
  await waitFor(() => expect(button).not.toBeAriaDisabled())
  fireEvent.click(button)
}

const renderComponent = () =>
  customRender(<RetryFailedRestore />, { profileContext: createMockProfileContext() })

describe('RetryFailedRestore', () => {
  test('retries the restore from the latest completed physical backup by default', async () => {
    mockProjectGrantContext({ ref: 'default' })
    mockBackups([
      createBackup({ id: 1, inserted_at: '2026-11-18T03:00:00.000Z' }),
      createBackup({ id: 2, inserted_at: '2026-11-20T03:00:00.000Z' }),
      // Not usable for recovering a failed restore
      createBackup({ id: 3, inserted_at: '2026-11-21T03:00:00.000Z', isPhysicalBackup: false }),
      createBackup({ id: 4, inserted_at: '2026-11-22T03:00:00.000Z', status: 'PENDING' }),
      createBackup({ id: 5, inserted_at: '2026-11-23T03:00:00.000Z', status: 'FAILED' }),
    ])
    const requests = mockRestore()
    const user = userEvent.setup()

    renderComponent()

    expect(await screen.findByRole('combobox', { name: 'Backup' })).toHaveTextContent(
      '20 Nov 2026 03:00:00 (UTC)'
    )

    await clickRetryRestore()
    const dialog = await screen.findByRole('dialog')
    expect(within(dialog).getByText(/Changes made after this backup will be lost/)).toBeVisible()
    await user.click(within(dialog).getByRole('button', { name: 'Retry restore' }))

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(requests).toEqual([{ ref: 'default', body: { id: 2 } }])
  })

  test('only offers completed physical backups, and restores the one selected', async () => {
    mockProjectGrantContext({ ref: 'default' })
    mockBackups([
      createBackup({ id: 1, inserted_at: '2026-11-18T03:00:00.000Z' }),
      createBackup({ id: 2, inserted_at: '2026-11-20T03:00:00.000Z' }),
      createBackup({ id: 3, inserted_at: '2026-11-21T03:00:00.000Z', isPhysicalBackup: false }),
      createBackup({ id: 4, inserted_at: '2026-11-22T03:00:00.000Z', status: 'PENDING' }),
    ])
    const requests = mockRestore()
    const user = userEvent.setup()

    renderComponent()

    await user.click(await screen.findByRole('combobox', { name: 'Backup' }))
    const listbox = await screen.findByRole('listbox')
    expect(
      within(listbox)
        .getAllByRole('option')
        .map((option) => option.textContent)
    ).toEqual(['20 Nov 2026 03:00:00 (UTC)', '18 Nov 2026 03:00:00 (UTC)'])
    await user.click(within(listbox).getByRole('option', { name: /18 Nov 2026/ }))

    await clickRetryRestore()
    const dialog = await screen.findByRole('dialog')
    await user.click(within(dialog).getByRole('button', { name: 'Retry restore' }))

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(requests).toEqual([{ ref: 'default', body: { id: 1 } }])
  })

  test('disables the retry without backup write permission', async () => {
    mockProjectGrantContext({ ref: 'default', permissions: NO_PERMISSIONS })
    mockBackups([createBackup({ id: 1 })])

    renderComponent()

    expect(await screen.findByRole('button', { name: 'Retry restore' })).toBeAriaDisabled()
  })
})
