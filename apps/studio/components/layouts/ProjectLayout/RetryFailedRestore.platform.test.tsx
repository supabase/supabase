import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { platformComponents as components } from 'api-types'
import { mockAnimationsApi } from 'jsdom-testing-mocks'
import { HttpResponse } from 'msw'
import { beforeEach, describe, expect, test, vi } from 'vitest'

import { RestoreFailedState } from './RestoreFailedState'
import { RetryFailedRestore } from './RetryFailedRestore'
import { createMockAuthContext } from '@/tests/lib/auth-helpers'
import { customRender } from '@/tests/lib/custom-render'
import { addAPIMock } from '@/tests/lib/msw'
import { NO_PERMISSIONS } from '@/tests/lib/permissions-fixtures'
import { createMockProfileContext } from '@/tests/lib/profile-helpers'
import { mockProjectGrantContext } from '@/tests/lib/project-grant-mocks'

type BackupsResponse = components['schemas']['BackupsResponse_Output']
type Backup = BackupsResponse['backups'][number]
type DownloadableBackupsResponse = components['schemas']['DownloadableBackupsResponse_Output']

const { mockUseFlag } = vi.hoisted(() => ({ mockUseFlag: vi.fn((_name: string) => true) }))

// Re-declares the setup file's `useParams` stub, since a file-level mock replaces the global one
vi.mock('common', async (importOriginal) => {
  const actual = await importOriginal<typeof import('common')>()
  const { routeAwareHook } = await import('@/tests/lib/route-aware-hooks')
  return {
    ...actual,
    useParams: routeAwareHook(actual.useParams, () => ({ ref: 'default' })),
    useFlag: mockUseFlag,
  }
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

const mockSubscription = () =>
  addAPIMock({
    method: 'get',
    path: '/platform/organizations/:slug/billing/subscription',
    response: {
      addons: [],
      billing_via_partner: false,
      current_period_end: 1700000000,
      current_period_start: 1700000000,
      next_invoice_at: 1700000000,
      payment_method_type: 'card',
      plan: { id: 'pro', name: 'Pro' },
      project_addons: [],
      usage_billing_enabled: false,
    },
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

const renderOptions = {
  authContext: createMockAuthContext(),
  profileContext: createMockProfileContext(),
}

const renderComponent = () => customRender(<RetryFailedRestore />, renderOptions)

describe('RetryFailedRestore', () => {
  beforeEach(() => {
    mockUseFlag.mockReturnValue(true)
  })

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
    expect(within(dialog).getByText('This cannot be undone')).toBeVisible()
    expect(within(dialog).getByText('Everything changed after this backup')).toBeVisible()
    await user.type(within(dialog).getByRole('textbox'), 'default')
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
    await user.type(within(dialog).getByRole('textbox'), 'default')
    await user.click(within(dialog).getByRole('button', { name: 'Retry restore' }))

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(requests).toEqual([{ ref: 'default', body: { id: 1 } }])
  })

  test('does not retry until the project ref is typed', async () => {
    mockProjectGrantContext({ ref: 'default' })
    mockBackups([createBackup({ id: 1 })])
    const requests = mockRestore()
    const user = userEvent.setup()

    renderComponent()

    await clickRetryRestore()
    const dialog = await screen.findByRole('dialog')
    await user.type(within(dialog).getByRole('textbox'), 'not-the-ref')
    await user.click(within(dialog).getByRole('button', { name: 'Retry restore' }))

    expect(await within(dialog).findByText('Value entered does not match')).toBeInTheDocument()
    expect(requests).toEqual([])
  })

  test('disables the retry without backup write permission', async () => {
    mockProjectGrantContext({ ref: 'default', permissions: NO_PERMISSIONS })
    mockBackups([createBackup({ id: 1 })])

    renderComponent()

    expect(await screen.findByRole('button', { name: 'Retry restore' })).toBeAriaDisabled()
  })

  // The screen also loads the downloadable backups: a different list, from a different endpoint
  test('keeps both backup lists separate on the failed restore screen', async () => {
    mockProjectGrantContext({ ref: 'default' })
    mockSubscription()
    mockBackups([createBackup({ id: 1, inserted_at: '2026-11-20T03:00:00.000Z' })])
    addAPIMock({
      method: 'get',
      path: '/platform/database/:ref/backups/downloadable-backups',
      response: () =>
        HttpResponse.json<DownloadableBackupsResponse>({
          status: 'ok',
          backups: [createBackup({ id: 99, isPhysicalBackup: false })],
        }),
    })
    const downloads: unknown[] = []
    addAPIMock({
      method: 'post',
      path: '/platform/database/:ref/backups/download',
      response: async ({ request }) => {
        downloads.push(await request.json())
        return HttpResponse.json<{ fileUrl: string }>({ fileUrl: '#backup' })
      },
    })

    customRender(<RestoreFailedState />, renderOptions)

    expect(await screen.findByRole('combobox', { name: 'Backup' })).toHaveTextContent(
      '20 Nov 2026 03:00:00 (UTC)'
    )

    const downloadButton = screen.getByRole('button', { name: 'Download backup' })
    await waitFor(() => expect(downloadButton).not.toBeAriaDisabled())
    fireEvent.click(downloadButton)

    await waitFor(() => expect(downloads).toEqual([{ id: 99 }]))
  })

  test('hides the retry on the failed restore screen while the flag is off', async () => {
    mockUseFlag.mockImplementation((name) => name !== 'enableDashboardRestoreFailedRecovery')
    mockProjectGrantContext({ ref: 'default' })
    mockBackups([createBackup({ id: 1 })])
    addAPIMock({
      method: 'get',
      path: '/platform/database/:ref/backups/downloadable-backups',
      response: () => HttpResponse.json<DownloadableBackupsResponse>({ status: 'ok', backups: [] }),
    })

    customRender(<RestoreFailedState />, renderOptions)

    expect(await screen.findByRole('link', { name: 'Contact support' })).toBeVisible()
    expect(screen.queryByRole('combobox', { name: 'Backup' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Retry restore' })).not.toBeInTheDocument()
  })

  describe('failed restore screen', () => {
    const mockDownloadableBackups = () =>
      addAPIMock({
        method: 'get',
        path: '/platform/database/:ref/backups/downloadable-backups',
        response: () =>
          HttpResponse.json<DownloadableBackupsResponse>({ status: 'ok', backups: [] }),
      })

    test('lays out support, retry and download as separate options', async () => {
      mockProjectGrantContext({ ref: 'default' })
      mockBackups([createBackup({ id: 1 })])
      mockSubscription()
      mockDownloadableBackups()

      customRender(<RestoreFailedState />, renderOptions)

      expect(await screen.findByText('Restore failed. Your data is safe.')).toBeVisible()
      expect(screen.getByText('Talk to support')).toBeVisible()
      expect(await screen.findByText('Retry it yourself')).toBeVisible()
      expect(screen.getByRole('button', { name: 'Download backup' })).toBeVisible()
    })

    test('leaves out the retry option when there is no restorable backup', async () => {
      mockProjectGrantContext({ ref: 'default' })
      mockBackups([createBackup({ id: 1, isPhysicalBackup: false })])
      mockSubscription()
      mockDownloadableBackups()

      customRender(<RestoreFailedState />, renderOptions)

      expect(await screen.findByText('Talk to support')).toBeVisible()
      expect(screen.getByRole('link', { name: 'Contact support' })).toBeVisible()
      await waitFor(() => expect(screen.queryByText('Retry it yourself')).not.toBeInTheDocument())
    })
  })
})
