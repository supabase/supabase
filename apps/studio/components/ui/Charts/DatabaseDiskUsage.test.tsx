import { QueryClient } from '@tanstack/react-query'
import { act, screen } from '@testing-library/react'
import { mockIntersectionObserver } from 'jsdom-testing-mocks'
import { HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'

import type { MultiAttribute } from './ComposedChart.utils'
import { LazyComposedChartHandler } from './ComposedChartHandler'
import type { InfraMonitoringMultiResponse } from '@/data/analytics/infra-monitoring-query'
import { analyticsKeys } from '@/data/analytics/keys'
import { getReportAttributesV2 } from '@/data/reports/database-charts'
import { PROJECT } from '@/data/reports/database-charts.test-fixtures'
import { canRequestUndoLogSize } from '@/data/reports/database-charts.utils'
import { customRender } from '@/tests/lib/custom-render'
import { addAPIMock } from '@/tests/lib/msw'

const observer = mockIntersectionObserver()
const metadata = { totalAverage: 100, total: 200, yAxisLimit: 1000, format: 'bytes' }
const values = {
  disk_fs_used_system: '100',
  disk_fs_used_wal: '50',
  pg_database_size: '250',
  disk_fs_size: '1000',
}

function renderDiskChart(showUndoLogSize: boolean) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  const project = PROJECT
  const chart = getReportAttributesV2(
    [],
    project,
    undefined,
    undefined,
    undefined,
    false,
    false,
    false,
    false,
    undefined,
    showUndoLogSize
  ).find((chart) => chart.id === 'disk-size')
  if (!chart) throw new Error('Disk usage chart is required')
  customRender(
    <LazyComposedChartHandler
      {...chart}
      attributes={chart.attributes as MultiAttribute[]}
      startDate="2026-12-08T07:00:00Z"
      endDate="2026-12-08T08:00:00Z"
    />,
    { initialUrl: '/project/default/observability/database', queryClient }
  )
  act(() => observer.enterAll())
  return queryClient
}

function mockDiskMetrics(response: InfraMonitoringMultiResponse) {
  addAPIMock({
    method: 'get',
    path: '/platform/projects/:ref/infra-monitoring',
    response: () => HttpResponse.json<InfraMonitoringMultiResponse>(response),
  })
}

describe('database disk usage legend', () => {
  it('shows undo that begins after the first historical point for a beta primary', async () => {
    mockDiskMetrics({
      series: Object.fromEntries(
        [...Object.keys(values), 'orioledb_undo_size'].map((attribute) => [attribute, metadata])
      ),
      data: [
        { period_start: '2026-12-08T07:00:00Z', values },
        { period_start: '2026-12-08T07:05:00Z', values: { ...values, orioledb_undo_size: '0' } },
      ],
    })
    renderDiskChart(
      canRequestUndoLogSize({ ref: 'default', high_availability: false }, 'beta', undefined)
    )
    expect(await screen.findByText('System')).toBeVisible()
    expect(screen.getByText('Undo log size')).toBeVisible()
    expect(screen.getByText('Database')).toBeVisible()
  })

  it('keeps Postgres disk usage unchanged even when the response contains undo', async () => {
    mockDiskMetrics({
      series: Object.fromEntries(
        [...Object.keys(values), 'orioledb_undo_size'].map((attribute) => [attribute, metadata])
      ),
      data: [
        { period_start: '2026-12-08T07:00:00Z', values: { ...values, orioledb_undo_size: '100' } },
      ],
    })
    renderDiskChart(
      canRequestUndoLogSize({ ref: 'default', high_availability: false }, undefined, undefined)
    )
    expect(await screen.findByText('System')).toBeVisible()
    expect(screen.queryByText('Undo log size')).not.toBeInTheDocument()
  })

  it.each(['missing', 'error'] as const)(
    'keeps the existing series visible when undo is %s',
    async (failure) => {
      const series = Object.fromEntries(
        Object.keys(values).map((attribute) => [attribute, metadata])
      )
      if (failure === 'error') series.orioledb_undo_size = metadata
      mockDiskMetrics({
        series,
        data: [
          {
            period_start: '2026-12-08T07:00:00Z',
            values: { ...values, orioledb_undo_size: failure === 'error' ? '100' : undefined },
          },
        ],
        errors:
          failure === 'error' ? { orioledb_undo_size: { message: 'Unavailable' } } : undefined,
      })
      renderDiskChart(true)
      await screen.findByText(/^(System|Unable to load data for Disk Usage)$/)
      expect(screen.getByText('System')).toBeVisible()
      expect(screen.getByText('Database')).toBeVisible()
      expect(screen.queryByText('Undo log size')).not.toBeInTheDocument()
      expect(screen.queryByText('Unable to load data for Disk Usage')).not.toBeInTheDocument()
    }
  )
})

it('refreshes the disk chart with the report range even when the attribute selection differs', async () => {
  let isRefreshed = false
  addAPIMock({
    method: 'get',
    path: '/platform/projects/:ref/infra-monitoring',
    response: () => {
      const series = Object.fromEntries(
        Object.keys(values).map((attribute) => [attribute, metadata])
      )
      if (isRefreshed) series.orioledb_undo_size = metadata
      return HttpResponse.json<InfraMonitoringMultiResponse>({
        series,
        data: [
          {
            period_start: '2026-12-08T07:00:00Z',
            values: { ...values, orioledb_undo_size: isRefreshed ? '100' : undefined },
          },
        ],
      })
    },
  })
  const queryClient = renderDiskChart(true)
  expect(await screen.findByText('System')).toBeVisible()
  expect(screen.queryByText('Undo log size')).not.toBeInTheDocument()
  isRefreshed = true
  await act(() =>
    queryClient.invalidateQueries({
      queryKey: analyticsKeys.infraMonitoringGroup('default', {
        startDate: '2026-12-08T07:00:00Z',
        endDate: '2026-12-08T08:00:00Z',
        interval: '1h',
        databaseIdentifier: undefined,
      }),
    })
  )
  expect(await screen.findByText('Undo log size')).toBeVisible()
})
