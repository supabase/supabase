import { QueryClient } from '@tanstack/react-query'
import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import { HttpResponse } from 'msw'
import { describe, expect, it, vi } from 'vitest'

import { DatabaseInfrastructureSection } from './DatabaseInfrastructureSection'
import { ObservabilityOverview } from './ObservabilityOverview'
import type { ServiceHealthTableProps } from './ServiceHealthTable'
import type { InfraMonitoringMultiResponse } from '@/data/analytics/infra-monitoring-query'
import { configKeys } from '@/data/config/keys'
import { databaseKeys } from '@/data/database/keys'
import { miscKeys } from '@/data/misc/keys'
import { projectKeys } from '@/data/projects/keys'
import { customRender } from '@/tests/lib/custom-render'
import { addAPIMock, type APIErrorBody } from '@/tests/lib/msw'

vi.mock('./ServiceHealthTable', () => ({
  ServiceHealthTable: ({ services, onBarClick }: ServiceHealthTableProps) => (
    <div>
      {services.map((service) => (
        <button
          key={service.key}
          tabIndex={0}
          onClick={() =>
            onBarClick(service)({
              timestamp: service.key === 'db' ? '2026-09-24T12:00:00Z' : '2026-09-24T06:00:00Z',
              ok_count: 0,
              warning_count: 0,
              error_count: 0,
            })
          }
        >
          {service.name}
        </button>
      ))}
    </div>
  ),
}))
vi.mock('@/components/ui/Logs/ChartIntervalDropdown', () => ({
  ChartIntervalDropdown: ({ onChange }: { onChange: (value: string) => void }) => (
    <button tabIndex={0} onClick={() => onChange('7day')}>
      Last 7 days
    </button>
  ),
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

function mockMetrics(failedAttribute?: string, includeErrors = true) {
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
          ? [{ period_start: '2026-09-24T00:00:00Z', values: pointValues }]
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

function renderMetrics({ hasMaxConnections = true, showOverview = false } = {}) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false, staleTime: Infinity } },
  })
  queryClient.setQueryData(projectKeys.detail('default'), {
    ref: 'default',
    status: 'ACTIVE_HEALTHY',
    connectionString: 'postgresql://localhost/postgres',
  })
  if (hasMaxConnections) {
    queryClient.setQueryData(databaseKeys.maxConnections('default'), { maxConnections: 100 })
  }
  queryClient.setQueryData(configKeys.postgrest('default'), { db_schema: 'public' })
  queryClient.setQueryData(miscKeys.enabledFeaturesOverride(), { disabled_features: [] })
  return customRender(
    showOverview ? (
      <ObservabilityOverview />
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
}

function card(label: string) {
  return within(screen.getByRole('link', { name: new RegExp(label) }))
}

describe('DatabaseInfrastructureSection batched metrics', () => {
  it('opens the full selected bucket range from service health bars', async () => {
    mockMetrics()
    addAPIMock({
      method: 'get',
      path: '/platform/projects/:ref/analytics/endpoints/service-health',
      response: { result: [] },
    })
    addAPIMock({
      method: 'post',
      path: '/platform/pg-meta/:ref/query',
      response: () =>
        HttpResponse.json<{ slow_queries_count: number }[]>([{ slow_queries_count: 7 }]),
    })
    const { router } = renderMetrics({ showOverview: true })

    fireEvent.click(screen.getByRole('button', { name: 'Last 7 days' }))
    fireEvent.click(screen.getByRole('button', { name: 'Database' }))
    await waitFor(() =>
      expect(router.state.location.searchStr).toContain('its=2026-09-24T12%3A00%3A00Z')
    )
    expect(router.state.location.searchStr).toContain('ite=2026-09-24T18%3A00%3A00.000Z')

    fireEvent.click(screen.getByRole('button', { name: 'Edge Functions' }))
    await waitFor(() =>
      expect(router.state.location.searchStr).toContain('its=2026-09-24T06%3A00%3A00Z')
    )
    expect(router.state.location.searchStr).toContain('ite=2026-09-24T12%3A00%3A00.000Z')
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
      response: ({ request }) => {
        const key = new URL(request.url).searchParams.get('key')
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
