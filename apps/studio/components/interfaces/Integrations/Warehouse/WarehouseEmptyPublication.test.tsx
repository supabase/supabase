import { QueryClient } from '@tanstack/react-query'
import { fireEvent, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { components } from 'api-types'
import { mockAnimationsApi } from 'jsdom-testing-mocks'
import { HttpResponse } from 'msw'
import { describe, expect, test } from 'vitest'
import { z } from 'zod'

import { WarehouseOverviewTab } from './OverviewTab'
import type { SchemasData } from '@/data/database/schemas-query'
import type { ProjectDetail } from '@/data/projects/project-detail-query'
import type { TablesData } from '@/data/tables/tables-query'
import { customRender } from '@/tests/lib/custom-render'
import { addAPIMock, type APIErrorBody } from '@/tests/lib/msw'

type PublicationDetailsResponse = components['schemas']['PublicationDetailsResponse_Output']
type ReplicationSourcesResponse = components['schemas']['SourcesResponse_Output']
type WarehouseSetupStatusResponse = components['schemas']['WarehouseSetupStatusResponse_Output']
type WarehouseSetupResponse = components['schemas']['WarehouseSetupResponse_Output']

mockAnimationsApi()

const PIPELINE_ID = '03dg2o5teb2eucxr9ggh3uie6'

const PROJECT: ProjectDetail = {
  cloud_provider: 'AWS',
  connectionString: 'postgresql://postgres@localhost:5432/postgres',
  db_host: 'db.default.supabase.co',
  dbVersion: 'supabase-postgres-17.6.1.001',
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

const SCHEMAS: SchemasData = [
  { id: 1, name: 'public', owner: 'postgres', comment: null },
  { id: 2, name: 'analytics', owner: 'postgres', comment: null },
]

const createTable = (id: number, schema: string, name: string): TablesData[number] => ({
  id,
  schema,
  name,
  rls_enabled: false,
  rls_forced: false,
  replica_identity: 'DEFAULT',
  bytes: 1024,
  size: '1024 bytes',
  live_rows_estimate: 10,
  dead_rows_estimate: 0,
  comment: null,
  primary_keys: [],
  relationships: [],
})

const TABLES: TablesData = [
  createTable(1, 'public', 'orders'),
  createTable(2, 'public', 'customers'),
  createTable(3, 'analytics', 'events'),
]

const SOURCES: ReplicationSourcesResponse = {
  sources: [
    {
      id: 1,
      name: 'default',
      tenant_id: 'tenant',
      config: { host: 'db.internal', name: 'main-db', port: 5432, username: 'etl_user' },
    },
  ],
}

const publicationTable: PublicationDetailsResponse['tables'][number] = {
  id: 1,
  schema: 'public',
  name: 'orders',
  kind: 'table',
  partition_parent_id: null,
}

const buildPublication = (
  publicationTables: PublicationDetailsResponse['tables']
): PublicationDetailsResponse => ({
  name: 'supabase_warehouse',
  config: {
    type: 'tables',
    tables: publicationTables.map(({ id, schema, name }) => ({
      id,
      schema,
      name,
      columns: null,
      row_filter: null,
    })),
    operations: ['insert', 'update', 'delete', 'truncate'],
    publish_via_partition_root: false,
  },
  tables: publicationTables,
})

function mockWarehouse({
  setupStatus = 'setting_up',
  publicationTables = [],
  hasPipeline = true,
}: {
  setupStatus?: 'setting_up' | 'copying'
  publicationTables?: PublicationDetailsResponse['tables']
  hasPipeline?: boolean
} = {}) {
  let status: WarehouseSetupStatusResponse = {
    setup_status: setupStatus,
    pipeline_id: hasPipeline ? PIPELINE_ID : undefined,
    fdw_status: null,
    steps: [],
    tables: [],
  }
  let publication = buildPublication(publicationTables)

  addAPIMock({ method: 'get', path: '/platform/projects/:ref', response: PROJECT })
  addAPIMock({
    method: 'get',
    path: '/platform/warehouse/:ref/setup-status',
    response: () => HttpResponse.json<WarehouseSetupStatusResponse>(status),
  })
  addAPIMock({
    method: 'get',
    path: '/platform/replication/:ref/sources',
    response: () => HttpResponse.json<ReplicationSourcesResponse>(SOURCES),
  })
  addAPIMock({
    method: 'get',
    path: '/platform/replication/v2/:ref/sources/:source_id/publications/:publication_name',
    response: () => HttpResponse.json<PublicationDetailsResponse>(publication),
  })
  addAPIMock({
    method: 'post',
    path: '/platform/pg-meta/:ref/query',
    response: async ({ request }) => {
      const { query } = z.object({ query: z.string() }).parse(await request.json())
      return HttpResponse.json<SchemasData | TablesData>(
        query.includes("obj_description(n.oid, 'pg_namespace')") ? SCHEMAS : TABLES
      )
    },
  })
  return {
    setPublicationTables: (tables: PublicationDetailsResponse['tables']) => {
      publication = buildPublication(tables)
    },
    setStatusTables: (tables: WarehouseSetupStatusResponse['tables']) => {
      status = { ...status, tables }
    },
  }
}

const renderOverview = () => {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  customRender(<WarehouseOverviewTab />, { queryClient })
  return queryClient
}

describe('Warehouse with an empty publication', () => {
  test.each(['setting_up', 'copying'] as const)(
    'allows selecting tables before the first backfill while %s',
    async (setupStatus) => {
      const { setPublicationTables, setStatusTables } = mockWarehouse({ setupStatus })
      const requests: unknown[] = []
      addAPIMock({
        method: 'post',
        path: '/platform/warehouse/:ref/setup',
        response: async ({ request }) => {
          requests.push(await request.json())
          setPublicationTables([publicationTable])
          const tables: WarehouseSetupStatusResponse['tables'] =
            setupStatus === 'copying'
              ? [{ schema: 'public', name: 'orders', copy_name: 'public.orders', state: 'syncing' }]
              : []
          setStatusTables(tables)
          return HttpResponse.json<WarehouseSetupResponse>({ pipeline_id: PIPELINE_ID, tables })
        },
      })
      renderOverview()

      expect(await screen.findByText('No tables selected')).toBeInTheDocument()
      expect(await screen.findByText('0 tables selected')).toBeInTheDocument()
      expect(screen.queryByText('Warehouse is being set up')).not.toBeInTheDocument()
      expect(screen.queryByRole('heading', { name: 'Connect' })).not.toBeInTheDocument()
      expect(screen.getByRole('button', { name: 'Update replicated tables' })).toBeDisabled()

      fireEvent.click(screen.getByRole('combobox', { name: 'Select tables to replicate' }))
      await userEvent.click(screen.getByText('orders'))
      expect(screen.getByText('1 table selected')).toBeInTheDocument()
      await userEvent.click(screen.getByRole('button', { name: 'Update replicated tables' }))

      await waitFor(() =>
        expect(requests).toEqual([
          { targets: [{ type: 'table', schema: 'public', name: 'orders' }] },
        ])
      )
      expect(await screen.findByText('Warehouse is being set up')).toBeInTheDocument()
      if (setupStatus === 'copying') {
        expect(
          screen.getByText('Backfilling selected tables. 0 of 1 tables synced.')
        ).toBeInTheDocument()
      }
      expect(screen.queryByText('No tables selected')).not.toBeInTheDocument()
    }
  )

  test('keeps setup progress when publication tables have no replication status yet', async () => {
    mockWarehouse({ publicationTables: [publicationTable] })
    const queryClient = renderOverview()

    expect(await screen.findByText('Warehouse is being set up')).toBeInTheDocument()
    await waitFor(() => expect(queryClient.isFetching()).toBe(0))
    expect(screen.queryByText('No tables selected')).not.toBeInTheDocument()
    expect(
      screen.queryByRole('combobox', { name: 'Select tables to replicate' })
    ).not.toBeInTheDocument()
  })

  test('keeps setup progress while the pipeline is being created', async () => {
    mockWarehouse({ hasPipeline: false })
    const queryClient = renderOverview()

    expect(await screen.findByText('Warehouse is being set up')).toBeInTheDocument()
    await waitFor(() => expect(queryClient.isFetching()).toBe(0))
    expect(screen.queryByText('No tables selected')).not.toBeInTheDocument()
    expect(
      screen.queryByRole('combobox', { name: 'Select tables to replicate' })
    ).not.toBeInTheDocument()
  })

  test('keeps the selection available when updating replicated tables fails', async () => {
    mockWarehouse()
    addAPIMock({
      method: 'post',
      path: '/platform/warehouse/:ref/setup',
      response: () =>
        HttpResponse.json<APIErrorBody>(
          { message: 'Could not update the publication' },
          { status: 500 }
        ),
    })
    renderOverview()

    fireEvent.click(await screen.findByRole('combobox', { name: 'Select tables to replicate' }))
    await userEvent.click(screen.getByText('orders'))
    await userEvent.click(screen.getByRole('button', { name: 'Update replicated tables' }))

    expect(await screen.findByText('Failed to update replicated tables')).toBeInTheDocument()
    expect(screen.getByText('1 table selected')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Update replicated tables' })).toBeEnabled()
  })

  test('shows a publication lookup error without treating it as an empty selection', async () => {
    mockWarehouse()
    addAPIMock({
      method: 'get',
      path: '/platform/replication/v2/:ref/sources/:source_id/publications/:publication_name',
      response: () =>
        HttpResponse.json<APIErrorBody>({ message: 'Publication lookup failed' }, { status: 500 }),
    })
    renderOverview()

    expect(await screen.findByText('Failed to load replicated tables')).toBeInTheDocument()
    expect(screen.queryByText('No tables selected')).not.toBeInTheDocument()
    expect(
      screen.queryByRole('combobox', { name: 'Select tables to replicate' })
    ).not.toBeInTheDocument()
  })
})
