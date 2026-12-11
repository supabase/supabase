import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HttpResponse } from 'msw'
import { beforeEach, describe, expect, test, vi } from 'vitest'

import VercelIntegrationConnectionForm from './VercelIntegrationConnectionForm'
import { VERCEL_ENV_SYNC_KEYS } from '@/components/interfaces/Integrations/Vercel/Integrations-Vercel.constants'
import type { VercelConnectionEnvVarsData } from '@/data/integrations/integrations-vercel-connection-env-vars-query'
import type {
  Integration,
  IntegrationProjectConnection,
} from '@/data/integrations/integrations.types'
import { createMockOrganizationResponse } from '@/tests/helpers'
import { customRender } from '@/tests/lib/custom-render'
import { addAPIMock } from '@/tests/lib/msw'
import { createMockProfileContext } from '@/tests/lib/profile-helpers'

const ORGANIZATION_SLUG = 'acme'
const PROJECT_REF = 'project-ref'
const CONNECTION_ID = 'connection-1'

const flags = vi.hoisted(() => ({ enableVercelEnvVarSelection: true }))

vi.mock('common', async (importOriginal) => {
  const actual = await importOriginal<typeof import('common')>()
  return {
    ...actual,
    useIsLoggedIn: () => true,
    useParams: () => ({ ref: PROJECT_REF, slug: ORGANIZATION_SLUG }),
    useFlag: (name: string) => flags[name as keyof typeof flags] ?? false,
  }
})

vi.mock('@/lib/constants', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/constants')>()
  return { ...actual, IS_PLATFORM: true }
})

const CONNECTION: IntegrationProjectConnection = {
  id: CONNECTION_ID,
  inserted_at: '2026-01-01T00:00:00.000Z',
  updated_at: '2026-01-01T00:00:00.000Z',
  added_by: { username: 'dev', id: '1', primary_email: 'dev@example.com' },
  supabase_project_ref: PROJECT_REF,
  foreign_project_id: 'prj_1',
  organization_integration_id: 'integration-1',
  env_sync_targets: ['production'],
  env_sync_keys: null,
  public_env_var_prefix: 'NEXT_PUBLIC_',
  metadata: { id: 'prj_1', name: 'app', framework: null },
}

const INTEGRATION: Integration = {
  id: 'integration-1',
  added_by: CONNECTION.added_by,
  inserted_at: CONNECTION.inserted_at,
  updated_at: CONNECTION.updated_at,
  connections: [CONNECTION],
  organization: { slug: ORGANIZATION_SLUG },
  integration: { name: 'Vercel' },
}

const DEFAULT_ENV_VARS: VercelConnectionEnvVarsData['env_vars'] = [
  {
    id: 'service-prod',
    key: 'SUPABASE_SERVICE_ROLE_KEY',
    target: ['production'],
    git_branch: null,
  },
  {
    id: 'service-branch',
    key: 'SUPABASE_SERVICE_ROLE_KEY',
    target: ['preview'],
    git_branch: 'dev',
  },
  { id: 'public-url', key: 'NEXT_PUBLIC_SUPABASE_URL', target: ['production'], git_branch: null },
  { id: 'kept-url', key: 'SUPABASE_URL', target: ['production'], git_branch: null },
  { id: 'user-owned', key: 'MY_OWN_VAR', target: ['production'], git_branch: null },
]

let patchBodies: Array<Record<string, unknown>>
let deleteBodies: Array<{ env_var_ids: string[] }>

function mockEndpoints() {
  patchBodies = []
  deleteBodies = []
  let envVars = [...DEFAULT_ENV_VARS]

  addAPIMock({
    method: 'get',
    path: '/platform/projects/:ref',
    response: {
      cloud_provider: 'AWS',
      connectionString: null,
      db_host: `db.${PROJECT_REF}.supabase.co`,
      dbVersion: 'supabase-postgres-15.1.0',
      high_availability: false,
      id: 1,
      infra_compute_size: 'micro',
      inserted_at: '2026-01-01T00:00:00.000Z',
      integration_source: null,
      is_branch_enabled: false,
      is_physical_backups_enabled: false,
      name: 'Production',
      organization_id: 1,
      ref: PROJECT_REF,
      region: 'us-east-1',
      restUrl: `https://${PROJECT_REF}.supabase.co`,
      status: 'ACTIVE_HEALTHY',
      subscription_id: 'subscription-1',
      updated_at: '2026-01-01T00:00:00.000Z',
    },
  })
  addAPIMock({
    method: 'get',
    path: '/platform/organizations',
    response: [createMockOrganizationResponse({ id: 1, slug: ORGANIZATION_SLUG })],
  })
  addAPIMock({
    method: 'patch',
    path: '/platform/integrations/vercel/connections/:connection_id',
    response: async ({ request }) => {
      patchBodies.push((await request.json()) as Record<string, unknown>)
      return new HttpResponse(null, { status: 204 })
    },
  })
  addAPIMock({
    method: 'get',
    path: '/platform/integrations/vercel/connections/:connection_id/env-vars',
    response: () => HttpResponse.json<VercelConnectionEnvVarsData>({ env_vars: envVars }),
  })
  addAPIMock({
    method: 'delete',
    path: '/platform/integrations/vercel/connections/:connection_id/env-vars',
    response: async ({ request }) => {
      const body = (await request.json()) as { env_var_ids: string[] }
      deleteBodies.push(body)
      envVars = envVars.filter((envVar) => !body.env_var_ids.includes(envVar.id))
      return new HttpResponse(null, { status: 204 })
    },
  })
}

function renderForm() {
  return customRender(
    <VercelIntegrationConnectionForm connection={CONNECTION} integration={INTEGRATION} />,
    { profileContext: createMockProfileContext() }
  )
}

async function save() {
  const saveButton = await screen.findByRole('button', { name: 'Save' })
  await waitFor(() => expect(saveButton).toBeEnabled())
  await userEvent.click(saveButton)
}

describe('VercelIntegrationConnectionForm env sync keys', () => {
  beforeEach(() => {
    flags.enableVercelEnvVarSelection = true
    mockEndpoints()
  })

  test('saves the selected subset and deletes only the removed variables from Vercel', async () => {
    renderForm()

    await userEvent.click(
      await screen.findByRole('checkbox', { name: 'SUPABASE_SERVICE_ROLE_KEY' })
    )
    // Public keys show the name stored in Vercel, so the prefix is resolved.
    await userEvent.click(screen.getByRole('checkbox', { name: 'NEXT_PUBLIC_SUPABASE_URL' }))
    await save()

    await waitFor(() => expect(patchBodies).toHaveLength(1))
    const savedKeys = patchBodies[0].env_sync_keys as string[]
    expect(savedKeys).toHaveLength(VERCEL_ENV_SYNC_KEYS.length - 2)
    expect(savedKeys).not.toContain('SUPABASE_SERVICE_ROLE_KEY')
    expect(savedKeys).not.toContain('PUBLIC_SUPABASE_URL')

    await userEvent.click(await screen.findByRole('button', { name: 'Delete variables' }))

    await waitFor(() => expect(deleteBodies).toHaveLength(1))
    expect(deleteBodies[0].env_var_ids.toSorted()).toEqual([
      'public-url',
      'service-branch',
      'service-prod',
    ])
  })

  test('keeping the removed variables sends no delete request', async () => {
    renderForm()

    await userEvent.click(
      await screen.findByRole('checkbox', { name: 'SUPABASE_SERVICE_ROLE_KEY' })
    )
    await save()
    await userEvent.click(await screen.findByRole('button', { name: 'Keep variables' }))

    await waitFor(() =>
      expect(screen.queryByText('Delete removed variables from Vercel?')).not.toBeInTheDocument()
    )
    expect(deleteBodies).toHaveLength(0)
  })

  test('saving with every key selected sends null so new keys keep syncing', async () => {
    renderForm()

    // Toggle a key off and on so the form is dirty but ends with every key selected.
    const checkbox = await screen.findByRole('checkbox', { name: 'POSTGRES_URL' })
    await userEvent.click(checkbox)
    await userEvent.click(checkbox)
    await userEvent.type(screen.getByPlaceholderText(/An empty prefix/), 'X')
    await save()

    await waitFor(() => expect(patchBodies).toHaveLength(1))
    expect(patchBodies[0].env_sync_keys).toBeNull()
    expect(screen.queryByText('Delete removed variables from Vercel?')).not.toBeInTheDocument()
  })

  test('with the flag off, the key picker is hidden and the stored keys are left alone', async () => {
    flags.enableVercelEnvVarSelection = false
    renderForm()

    await userEvent.type(await screen.findByPlaceholderText(/An empty prefix/), 'X')
    await save()

    await waitFor(() => expect(patchBodies).toHaveLength(1))
    expect(screen.queryByRole('checkbox', { name: 'POSTGRES_URL' })).not.toBeInTheDocument()
    expect(patchBodies[0]).not.toHaveProperty('env_sync_keys')
  })
})
