import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { platformComponents as components } from 'api-types'
import { mockAnimationsApi } from 'jsdom-testing-mocks'
import { HttpResponse } from 'msw'
import type { ReactNode } from 'react'
import { beforeEach, describe, expect, test, vi } from 'vitest'

import { ONESIGNAL_SECRET_NAMES } from './OneSignal.utils'
import { OneSignalOverviewTab } from './OverviewTab'
import type { ProjectDetail } from '@/data/projects/project-detail-query'
import { customRender } from '@/tests/lib/custom-render'
import { addAPIMock } from '@/tests/lib/msw'
import type { VaultSecret } from '@/types'

type RunQueryBody = components['schemas']['RunQueryBody']

// The shared shell looks the integration up by route and fires extension queries; only the
// slots this tab fills matter here.
vi.mock('../Integration/IntegrationOverviewTab', () => ({
  IntegrationOverviewTab: ({
    actions,
    status,
    children,
  }: {
    actions?: ReactNode
    status?: ReactNode
    children: ReactNode
  }) => (
    <div>
      {status}
      {actions}
      {children}
    </div>
  ),
}))

mockAnimationsApi()

const PROJECT: ProjectDetail = {
  cloud_provider: 'AWS',
  connectionString: 'postgresql://postgres@localhost:5432/postgres',
  db_host: 'db.default.supabase.co',
  high_availability: false,
  id: 1,
  inserted_at: '2026-01-01T00:00:00.000Z',
  integration_source: null,
  is_branch_enabled: false,
  is_hibernating: false,
  is_physical_backups_enabled: false,
  name: 'Test project',
  organization_id: 1,
  ref: 'default',
  region: 'us-east-1',
  restUrl: 'https://default.supabase.co/rest/v1',
  status: 'ACTIVE_HEALTHY',
  subscription_id: 'subscription-1',
  updated_at: '2026-01-01T00:00:00.000Z',
}

const APP_ID = '5eb5a37e-b458-11e3-ac11-000c2940e62c'
const SERVICE_ACCOUNT = JSON.stringify({
  type: 'service_account',
  project_id: 'my-project',
  client_email: 'push@my-project.iam.gserviceaccount.com',
  private_key: 'key',
})

const createSecret = (name: string, id: string): VaultSecret => ({
  id,
  key_id: null,
  name,
  description: 'OneSignal integration',
  secret: 'encrypted',
  created_at: '2026-01-01 00:00:00+00',
  updated_at: '2026-01-01 00:00:00+00',
})

const ALL_SECRETS = Object.values(ONESIGNAL_SECRET_NAMES).map((name, i) =>
  createSecret(name, `00000000-0000-0000-0000-00000000000${i}`)
)
const REQUIRED_SECRETS = ALL_SECRETS.slice(0, 2)

/**
 * Backs every Vault query with an in-memory list, so the list query reflects the writes the
 * form makes. Returns the writes it saw, in order, as "<action> <secret name>".
 */
const mockVault = (initialSecrets: VaultSecret[]) => {
  let secrets = [...initialSecrets]
  const writes: string[] = []
  const nameIn = (query: string) =>
    Object.values(ONESIGNAL_SECRET_NAMES).find((n) => query.includes(`'${n}'`))

  addAPIMock({
    method: 'post',
    path: '/platform/pg-meta/:ref/query',
    response: async ({ request }) => {
      const { query } = (await request.json()) as RunQueryBody

      if (query.includes('vault.create_secret')) {
        const name = nameIn(query)
        writes.push(`create ${name}`)
        const id = `11111111-1111-1111-1111-11111111111${secrets.length}`
        if (name) secrets.push(createSecret(name, id))
        return HttpResponse.json([{ create_secret: id }])
      }
      if (query.includes('vault.update_secret')) {
        const secret = secrets.find((s) => query.includes(s.id))
        writes.push(`update ${secret?.name}`)
        return HttpResponse.json([{ update_secret: '' }])
      }
      if (/delete\s+from/i.test(query)) {
        writes.push('delete')
        secrets = secrets.filter((secret) => !query.includes(secret.id))
        return HttpResponse.json([])
      }
      // vault.secrets list query
      return HttpResponse.json<VaultSecret[]>(secrets)
    },
  })

  return { writes }
}

const fillRequired = async () => {
  await userEvent.type(await screen.findByLabelText('App ID'), APP_ID)
  await userEvent.type(screen.getByLabelText('REST API key'), 'os_v2_app_test')
}

describe('OneSignalOverviewTab', () => {
  beforeEach(() => {
    addAPIMock({ method: 'get', path: '/platform/projects/:ref', response: PROJECT })
  })

  test('shows validation errors and saves nothing for invalid values', async () => {
    const { writes } = mockVault([])
    customRender(<OneSignalOverviewTab />)

    await userEvent.type(await screen.findByLabelText('App ID'), 'not-a-uuid')
    fireEvent.change(screen.getByLabelText('Firebase service account (optional)'), {
      target: { value: '{ "type": "authorized_user" }' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Save' }))

    expect(await screen.findByText(/App ID must be a UUID/)).toBeInTheDocument()
    expect(screen.getByText('Enter your OneSignal REST API key')).toBeInTheDocument()
    expect(screen.getByText(/Must be a service account key/)).toBeInTheDocument()
    expect(writes).toEqual([])
  })

  test('saves only the app ID and API key when no service account is given', async () => {
    const { writes } = mockVault([])
    customRender(<OneSignalOverviewTab />)

    expect(screen.queryByText('Configured')).not.toBeInTheDocument()

    await fillRequired()
    fireEvent.click(screen.getByRole('button', { name: 'Save' }))

    expect(await screen.findByText('Configured')).toBeInTheDocument()
    expect(writes).toEqual(['create OneSignal_App_Id', 'create OneSignal_Api_Key'])
    // The form clears after saving because the stored values are write-only.
    expect(screen.getByLabelText('REST API key')).toHaveValue('')
  })

  test('saves the Firebase service account when one is pasted', async () => {
    const { writes } = mockVault([])
    customRender(<OneSignalOverviewTab />)

    await fillRequired()
    fireEvent.change(screen.getByLabelText('Firebase service account (optional)'), {
      target: { value: SERVICE_ACCOUNT },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Save' }))

    await waitFor(() =>
      expect(writes).toEqual([
        'create OneSignal_App_Id',
        'create OneSignal_Api_Key',
        'create Firebase_Service_Account',
      ])
    )
  })

  test('updates the existing secrets and keeps the saved service account when left blank', async () => {
    const { writes } = mockVault(ALL_SECRETS)
    customRender(<OneSignalOverviewTab />)

    expect(await screen.findByText('Configured')).toBeInTheDocument()
    expect(screen.getByText(/Leave blank to keep it/)).toBeInTheDocument()

    await fillRequired()
    fireEvent.click(screen.getByRole('button', { name: 'Save' }))

    await waitFor(() =>
      expect(writes).toEqual(['update OneSignal_App_Id', 'update OneSignal_Api_Key'])
    )
  })

  test('uninstall deletes every OneSignal secret after confirmation', async () => {
    const { writes } = mockVault([...ALL_SECRETS, createSecret('unrelated', 'other-id')])
    customRender(<OneSignalOverviewTab />)

    await userEvent.click(await screen.findByRole('button', { name: 'Uninstall' }))
    const dialog = await screen.findByRole('dialog')
    expect(writes).toEqual([])

    await userEvent.click(within(dialog).getByRole('button', { name: 'Uninstall' }))

    await waitFor(() => expect(screen.queryByText('Configured')).not.toBeInTheDocument())
    expect(screen.queryByRole('button', { name: 'Uninstall' })).not.toBeInTheDocument()
    expect(writes).toEqual(['delete', 'delete', 'delete'])
  })

  test('shows OneSignal as configured without a Firebase service account', async () => {
    mockVault(REQUIRED_SECRETS)
    customRender(<OneSignalOverviewTab />)

    expect(await screen.findByText('Configured')).toBeInTheDocument()
  })
})
