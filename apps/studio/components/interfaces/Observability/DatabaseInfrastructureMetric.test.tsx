import { QueryClient } from '@tanstack/react-query'
import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import { HttpResponse } from 'msw'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { DatabaseInfrastructureSection } from './DatabaseInfrastructureSection'
import { ObservabilityOverview } from './ObservabilityOverview'
import type { InfraMonitoringMultiResponse } from '@/data/analytics/infra-monitoring-query'
import { configKeys } from '@/data/config/keys'
import { databaseKeys } from '@/data/database/keys'
import { miscKeys } from '@/data/misc/keys'
import { projectKeys } from '@/data/projects/keys'
import { replicaKeys } from '@/data/read-replicas/keys'
import {
  createDatabaseSelectorState,
  DatabaseSelectorStateContext,
} from '@/state/database-selector'
import { customRender } from '@/tests/lib/custom-render'
import { addAPIMock, type APIErrorBody } from '@/tests/lib/msw'

vi.mock('./ServiceHealthTable', () => ({ ServiceHealthTable: () => null }))
vi.mock('@/components/ui/Logs/ChartIntervalDropdown', () => ({
  ChartIntervalDropdown: () => null,
}))

const values: Record<string, number> = {
  avg_cpu_usage: 25,
  ram_usage: 60,
  disk_io_budget: 99,
  disk_fs_used_system: 10,
  disk_fs_used_wal: 5,
  pg_database_size: 35,
  disk_fs_size: 100,
  pg_stat_database_num_backends: 12,
}

function mockMetrics(
  failedAttribute?: string,
  includeErrors = true,
  pointOverrides: Record<string, string | undefined> = {}
) {
  const requests: string[][] = []
  addAPIMock({
    method: 'get',
    path: '/platform/projects/:ref/infra-monitoring',
    response: ({ request }) => {
      const attributes = new URL(request.url).searchParams.get('attributes')!.split(',')
      requests.push(attributes)
      const succeeded = attributes.filter(
        (attribute) => failedAttribute !== '*' && attribute !== failedAttribute
      )
      const failed = attributes.filter((attribute) => !succeeded.includes(attribute))
      const series = Object.fromEntries(
        succeeded.map((attribute) => [
          attribute,
          {
            totalAverage: values[attribute],
            total: values[attribute],
            format: '%',
            yAxisLimit: 100,
          },
        ])
      )
      const pointValues = Object.fromEntries(
        succeeded.map((attribute) => [attribute, String(values[attribute])])
      )
      return HttpResponse.json<InfraMonitoringMultiResponse>({
        series,
        data: succeeded.length
          ? [
              {
                period_start: '2026-09-24T00:00:00Z',
                values: { ...pointValues, ...pointOverrides },
              },
            ]
          : [],
        ...(includeErrors
          ? {
              errors: Object.fromEntries(
                failed.map((attribute) => [attribute, { message: 'Metric is not supported' }])
              ),
            }
          : {}),
      })
    },
  })
  return requests
}

function renderMetrics({
  hasMaxConnections = true,
  showOverview = false,
  selectedDatabaseId = 'default',
} = {}) {
  const selector = createDatabaseSelectorState()
  selector.setSelectedDatabaseId(selectedDatabaseId)
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false, staleTime: Infinity } },
  })
  queryClient.setQueryData(projectKeys.detail('default'), {
    ref: 'default',
    status: 'ACTIVE_HEALTHY',
    connectionString: 'postgresql://localhost/postgres',
  })
  if (selectedDatabaseId === 'replica') {
    queryClient.setQueryData(replicaKeys.list('default'), [
      { identifier: 'default', connection_string_read_only: 'fixture-primary' },
      { identifier: 'replica', connection_string_read_only: 'fixture-replica' },
    ])
  }
  if (hasMaxConnections) {
    queryClient.setQueryData(databaseKeys.maxConnections('default'), { maxConnections: 100 })
  }
  queryClient.setQueryData(configKeys.postgrest('default'), { db_schema: 'public' })
  queryClient.setQueryData(miscKeys.enabledFeaturesOverride(), { disabled_features: [] })
  customRender(
    showOverview ? (
      <DatabaseSelectorStateContext.Provider value={selector}>
        <ObservabilityOverview />
      </DatabaseSelectorStateContext.Provider>
    ) : (
      <DatabaseInfrastructureSection
        interval="1day"
        refreshKey={0}
        dbErrorRate={0}
        isLoading={false}
        slowQueriesCount={7}
      />
    ),
    { queryClient }
  )
  return selector
}

function card(label: string) {
  return within(screen.getByRole('link', { name: new RegExp(label) }))
}

describe('DatabaseInfrastructureSection batched metrics', () => {
  beforeEach(() => {
    addAPIMock({
      method: 'post',
      path: '/platform/pg-meta/:ref/query',
      response: () => HttpResponse.json<never[]>([]),
    })
  })

  // Responses with an `errors` field are exercised by the isolation cases below
  it('renders all metrics from one request without an errors field', async () => {
    const requests = mockMetrics(undefined, false)
    renderMetrics()

    expect(await card('CPU').findByText('25%')).toBeInTheDocument()
    expect(await card('Memory').findByText('60%')).toBeInTheDocument()
    expect(await card('Disk IO balance').findByText('99%')).toBeInTheDocument()
    expect(await card('Disk Usage').findByText('50%')).toBeInTheDocument()
    expect(await card('Peak Connections').findByText('12/100')).toBeInTheDocument()
    expect(requests).toHaveLength(1)
    expect(requests[0].sort()).toEqual(Object.keys(values).sort())
  })

  it.each([
    [undefined, 'No data'],
    ['0', '0/100'],
  ] as const)('shows the peak connection reading %s as %s', async (reading, expected) => {
    mockMetrics(undefined, true, { pg_stat_database_num_backends: reading })
    renderMetrics()

    expect(await card('Peak Connections').findByText(expected)).toBeInTheDocument()
    expect(await card('CPU').findByText('25%')).toBeInTheDocument()
  })

  it('announces missing peak connections after loading without changing the other cards', async () => {
    mockMetrics(undefined, true, { pg_stat_database_num_backends: undefined })
    renderMetrics()

    const status = card('Peak Connections').getByRole('status', { busy: true })
    expect(await within(status).findByText('No data')).toBeInTheDocument()
    expect(status).toHaveAttribute('aria-busy', 'false')
    expect(card('CPU').queryByRole('status')).not.toBeInTheDocument()
  })

  it.each([
    ['disk_io_budget', 'Disk IO balance'],
    ['disk_fs_used_wal', 'Disk Usage'],
    ['pg_stat_database_num_backends', 'Peak Connections'],
  ])('isolates a failed %s result to %s', async (attribute, label) => {
    const requests = mockMetrics(attribute)
    renderMetrics()

    expect(await card(label).findByText('Unable to load')).toBeInTheDocument()
    expect(await card('CPU').findByText('25%')).toBeInTheDocument()
    expect(await card('Memory').findByText('60%')).toBeInTheDocument()
    expect(screen.getAllByText('Unable to load')).toHaveLength(1)
    expect(screen.queryByText('Metric is not supported')).not.toBeInTheDocument()
    expect(card(label).queryByText('0%')).not.toBeInTheDocument()
    expect(requests).toHaveLength(1)
  })

  it('shows every affected card error when all results fail', async () => {
    const requests = mockMetrics('*')
    renderMetrics()
    await waitFor(() => expect(screen.getAllByText('Unable to load')).toHaveLength(5))
    expect(requests).toHaveLength(1)
  })

  it('does not display missing series as zero', async () => {
    mockMetrics('disk_io_budget', false)
    renderMetrics()
    expect(await card('Disk IO balance').findByText('Unable to load')).toBeInTheDocument()
    expect(await card('CPU').findByText('25%')).toBeInTheDocument()
  })

  it('reads primary hit rates with a replica selected and announces refreshed results', async () => {
    mockMetrics()
    addAPIMock({
      method: 'get',
      path: '/platform/projects/:ref/analytics/endpoints/service-health',
      response: { result: [] },
    })
    let phase = 0
    const connections: (string | null)[] = []
    addAPIMock({
      method: 'post',
      path: '/platform/pg-meta/:ref/query',
      response: async ({ request }) => {
        if (
          !(await request.text()).includes('reports-query-performance-cache-and-index-hit-rate')
        ) {
          return HttpResponse.json<never[]>([])
        }
        connections.push(request.headers.get('x-connection-encrypted'))
        if (phase === 0) {
          return HttpResponse.json<APIErrorBody>({ message: 'Hit rates failed' }, { status: 500 })
        }
        return HttpResponse.json<{ name: string; ratio: number | null }[]>([
          { name: 'table hit rate', ratio: phase === 1 ? 0 : 0.75 },
          { name: 'index hit rate', ratio: phase === 1 ? null : 0.9 },
        ])
      },
    })
    const selector = renderMetrics({ showOverview: true, selectedDatabaseId: 'replica' })
    const table = screen.getByRole('status', { name: 'Table hit rate' })
    const index = screen.getByRole('status', { name: 'Index hit rate' })
    await waitFor(() => expect(table).toHaveTextContent('Unable to load'))
    expect(index).toHaveTextContent('Unable to load')
    expect(await card('CPU').findByText('25%')).toBeInTheDocument()
    phase++
    fireEvent.click(screen.getByRole('button', { name: 'Refresh' }))
    await waitFor(() => expect(table).toHaveTextContent('0.00%'))
    expect(index).toHaveTextContent('No data')
    phase++
    fireEvent.click(screen.getByRole('button', { name: 'Refresh' }))
    await waitFor(() => expect(table).toHaveTextContent('75.00%'))
    expect(index).toHaveTextContent('90.00%')
    expect(new Set(connections)).toEqual(new Set(['fixture-primary']))
    expect(selector.selectedDatabaseId).toBe('replica')
    fireEvent.click(screen.getByRole('link', { name: /Table hit rate/ }))
    expect(selector.selectedDatabaseId).toBe('default')
  }, 15000)

  it('retries the failed connection limit when the overview Refresh button is clicked', async () => {
    mockMetrics()
    addAPIMock({
      method: 'get',
      path: '/platform/projects/:ref/analytics/endpoints/service-health',
      response: { result: [] },
    })
    let hasConnectionLimitFailed = false
    addAPIMock({
      method: 'post',
      path: '/platform/pg-meta/:ref/query',
      response: async ({ request }) => {
        const key = new URL(request.url).searchParams.get('key')
        if (
          (await request.clone().text()).includes(
            'reports-query-performance-cache-and-index-hit-rate'
          )
        ) {
          return HttpResponse.json<{ name: string; ratio: string | null }[]>([
            { name: 'table hit rate', ratio: '0' },
            { name: 'index hit rate', ratio: null },
          ])
        }
        if (key !== 'max-connections') {
          return HttpResponse.json<{ slow_queries_count: number }[]>([{ slow_queries_count: 7 }])
        }
        if (!hasConnectionLimitFailed) {
          hasConnectionLimitFailed = true
          return HttpResponse.json<APIErrorBody>(
            { message: 'Connection limit query failed' },
            { status: 500 }
          )
        }
        return HttpResponse.json<{ max_connections: string }[]>([{ max_connections: '100' }])
      },
    })
    renderMetrics({ hasMaxConnections: false, showOverview: true })

    expect(await card('Peak Connections').findByText('Unable to load')).toBeInTheDocument()
    expect(await card('CPU').findByText('25%')).toBeInTheDocument()
    expect(await card('Memory').findByText('60%')).toBeInTheDocument()
    expect(screen.getAllByText('Unable to load')).toHaveLength(1)
    expect(screen.queryByText('Connection limit query failed')).not.toBeInTheDocument()

    expect(await card('Table hit rate').findByText('0.00%')).toBeInTheDocument()
    expect(await card('Index hit rate').findByText('No data')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Refresh' }))

    expect(await card('Peak Connections').findByText('12/100')).toBeInTheDocument()
    expect(card('Peak Connections').queryByText('Unable to load')).not.toBeInTheDocument()
    expect(await card('CPU').findByText('25%')).toBeInTheDocument()
  }, 15000)

  it('shows one friendly request-wide failure and preserves slow queries', async () => {
    addAPIMock({
      method: 'get',
      path: '/platform/projects/:ref/infra-monitoring',
      response: () =>
        HttpResponse.json<APIErrorBody>({ message: 'Project not found' }, { status: 404 }),
    })
    renderMetrics()
    expect(await screen.findByText('Failed to load database metrics')).toBeInTheDocument()
    expect(screen.getAllByText('Failed to load database metrics')).toHaveLength(1)
    expect(screen.queryByText('Project not found')).not.toBeInTheDocument()
    expect(screen.queryByText('Unable to load')).not.toBeInTheDocument()
    expect(screen.queryByRole('link', { name: /CPU/ })).not.toBeInTheDocument()
    expect(card('Slow Queries').getByText('7')).toBeInTheDocument()
    expect(screen.getByText(/Try refreshing your browser/)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'contact support' })).toHaveAttribute(
      'href',
      expect.stringContaining('projectRef=default')
    )
    expect(screen.getByRole('link', { name: 'Supabase status page' })).toHaveAttribute(
      'href',
      'https://status.supabase.com/'
    )
  })
})
