import { QueryClient } from '@tanstack/react-query'
import { cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'

import ReportWidget from '../ReportWidget'
import { SharedAPIReport } from '../SharedAPIReport/SharedAPIReport'
import {
  ErrorCountsChartRenderer,
  NetworkTrafficRenderer,
  ResponseSpeedChartRenderer,
  TotalRequestsChartRenderer,
} from './ApiRenderers'
import { CacheHitRateChartRenderer } from './StorageRenderers'
import { projectKeys } from '@/data/projects/keys'
import { formatDateTime } from '@/lib/datetime'
import { customRender } from '@/tests/lib/custom-render'

let queryClient: QueryClient

beforeEach(() => {
  vi.useFakeTimers({ shouldAdvanceTime: true })
  queryClient = new QueryClient({
    defaultOptions: { queries: { staleTime: Infinity, retry: false } },
  })
  queryClient.setQueryData(projectKeys.detail('default'), { organization_id: 1 })
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue(
    new DOMRect(0, 0, 640, 160)
  )
  vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(640)
})

afterEach(async () => {
  cleanup()
  // Radix restores focus on the next tick after a zoom menu unmounts.
  await vi.advanceTimersByTimeAsync(0)
  vi.useRealTimers()
  vi.restoreAllMocks()
})

const start = '2026-12-11T12:00:00.000Z'
const end = '2026-12-11T13:00:00.000Z'

test.each([
  { title: 'Total Requests', renderer: TotalRequestsChartRenderer, metric: 'count', summary: '60' },
  { title: 'Response Errors', renderer: ErrorCountsChartRenderer, metric: 'count', summary: '60' },
  {
    title: 'Response Speed',
    renderer: ResponseSpeedChartRenderer,
    metric: 'avg',
    summary: /30\s?ms/,
  },
  {
    title: 'Network Traffic',
    renderer: NetworkTrafficRenderer,
    metric: 'ingress_mb',
    summary: /60\s?MB/,
  },
])(
  '$title preserves its summary and zooms the selected range',
  async ({ title, renderer, metric, summary }) => {
    const updateDateRange = vi.fn()
    const { container } = customRender(
      <ReportWidget
        title={title}
        renderer={renderer}
        isLoading={false}
        updateDateRange={updateDateRange}
        data={Array.from({ length: 61 }, (_, minute) => ({
          timestamp: new Date(Date.parse(start) + minute * 60_000).toISOString(),
          [metric]: minute % 30 === 0 ? 10 + (minute / 30) * 10 : 0,
        }))}
      />,
      { queryClient }
    )

    expect(screen.getByText(summary)).toBeVisible()
    const chart = container.querySelector('.recharts-wrapper')!
    fireEvent.mouseDown(chart, { clientX: 162.5, clientY: 50 })
    fireEvent.mouseMove(chart, { clientX: 477.5, clientY: 50 })
    fireEvent.mouseUp(chart, { clientX: 477.5, clientY: 50 })
    fireEvent.click(await screen.findByRole('menuitem', { name: /Zoom in/ }))

    expect(updateDateRange).toHaveBeenCalledWith(
      '2026-12-11T12:15:00.000Z',
      '2026-12-11T12:45:00.000Z'
    )
  }
)

test('Storage caching retains percentages and request counts while supporting zoom', async () => {
  const updateDateRange = vi.fn()
  const { container } = customRender(
    <>
      <ReportWidget
        syncId="storage-test"
        title="Request Caching"
        renderer={CacheHitRateChartRenderer}
        isLoading={false}
        updateDateRange={updateDateRange}
        data={[
          { timestamp: end, hit_count: 0, miss_count: 0 },
          { timestamp: String(Date.parse(start) * 1000), hit_count: 3, miss_count: 1 },
        ]}
      />
      <section aria-label="Storage requests">
        <ReportWidget
          syncId="storage-test"
          title="Total Requests"
          renderer={TotalRequestsChartRenderer}
          isLoading={false}
          data={[
            { timestamp: start, count: 20 },
            { timestamp: end, count: 30 },
          ]}
        />
      </section>
    </>,
    { queryClient }
  )

  const chart = container.querySelector('.recharts-wrapper')!
  fireEvent.mouseEnter(chart, { clientX: 100, clientY: 50 })
  fireEvent.mouseMove(chart, { clientX: 100, clientY: 50 })
  expect(await screen.findByText('75.0% (3)')).toBeVisible()
  expect(screen.getByText('25.0% (1)')).toBeVisible()
  expect(
    within(screen.getByRole('region', { name: 'Storage requests' })).getByRole('heading', {
      name: '20',
    })
  ).toBeVisible()
  fireEvent.mouseDown(chart, { clientX: 100, clientY: 50 })
  fireEvent.mouseUp(chart, { clientX: 100, clientY: 50 })
  fireEvent.click(await screen.findByRole('menuitem', { name: /Zoom in/ }))

  expect(updateDateRange).toHaveBeenCalledWith(start, end)
})

test('Storage caching shares the selected twelve-hour range and hover timestamp with requests', async () => {
  const rangeStart = '2026-12-11T00:00:00.000Z'
  const rangeEnd = '2026-12-11T12:00:00.000Z'
  const recent = '2026-12-11T11:00:00.000Z'
  const params = { iso_timestamp_start: rangeStart, iso_timestamp_end: rangeEnd }
  const { container } = customRender(
    <>
      <section aria-label="Cache chart">
        <ReportWidget
          title="Request Caching"
          renderer={CacheHitRateChartRenderer}
          isLoading={false}
          params={params}
          interval="1h"
          syncId="storage-range-test"
          data={[{ timestamp: String(Date.parse(recent) * 1000), hit_count: 3, miss_count: 1 }]}
        />
      </section>
      <section aria-label="Requests chart">
        <ReportWidget
          title="Total Requests"
          renderer={TotalRequestsChartRenderer}
          isLoading={false}
          params={params}
          interval="1h"
          syncId="storage-range-test"
          data={[{ timestamp: recent, count: 4 }]}
        />
      </section>
    </>,
    { queryClient }
  )
  const cache = within(screen.getByRole('region', { name: 'Cache chart' }))
  const requests = within(screen.getByRole('region', { name: 'Requests chart' }))
  for (const chart of [cache, requests]) {
    for (const date of [rangeStart, rangeEnd]) {
      for (const label of await chart.findAllByText(
        formatDateTime(date, { format: 'MMM D, YYYY, hh:mma' })
      )) {
        expect(label).toBeVisible()
      }
    }
  }
  const chart = container.querySelectorAll('.recharts-wrapper')[1]
  fireEvent.mouseEnter(chart, { clientX: 585, clientY: 50 })
  fireEvent.mouseMove(chart, { clientX: 585, clientY: 50 })
  const hoverDate = formatDateTime(recent, { format: 'MMM D, hh:mm:ssa' })
  await waitFor(() => expect(screen.getAllByText(hoverDate)).toHaveLength(2))
  for (const tooltip of screen.getAllByText(hoverDate)) expect(tooltip).toBeVisible()
  fireEvent.mouseLeave(chart)
})

const rangeStart = '2026-12-11T12:00:37.000Z'
const rangeEnd = '2026-12-11T13:00:37.000Z'
const midpoint = '2026-12-11T12:30:00.000Z'

function renderZoomChart() {
  const updateDateRange = vi.fn()
  const { container } = customRender(
    <ReportWidget
      title="Total Requests"
      renderer={TotalRequestsChartRenderer}
      isLoading={false}
      data={[]}
      params={{ iso_timestamp_start: rangeStart, iso_timestamp_end: rangeEnd }}
      interval="1m"
      updateDateRange={updateDateRange}
    />,
    { queryClient }
  )
  return { chart: container.querySelector('.recharts-wrapper')!, updateDateRange }
}

test.each([
  { from: 110, to: 500, y: 45, left: 500, top: 45 },
  { from: 500, to: 110, y: 45, left: 110, top: 45 },
  { from: 110, to: 1500, y: 400, left: 635 - 630 / 122, top: 61 },
  { from: 500, to: -800, y: -100, left: 5 + 630 / 122, top: 5 },
])(
  'anchors the zoom menu at release from $from to $to, bounded by the plot',
  async ({ from, to, y, left, top }) => {
    const { chart } = renderZoomChart()
    fireEvent.mouseDown(chart, { clientX: from, clientY: 60 })
    fireEvent.mouseUp(window, { clientX: to, clientY: y })
    const menu = await screen.findByLabelText('Chart selection')
    expect(menu).toHaveStyle({ position: 'fixed' })
    expect(parseFloat(menu.style.left)).toBeCloseTo(left)
    expect(parseFloat(menu.style.top)).toBeCloseTo(top)
  }
)

test.each([
  { from: 110, to: 1500, expected: ['2026-12-11T12:10:00.000Z', rangeEnd] },
  { from: 320, to: -800, expected: [rangeStart, midpoint] },
  { from: 638, to: 320, expected: [midpoint, rangeEnd] },
  { from: 110, to: 320, expected: ['2026-12-11T12:10:00.000Z', midpoint] },
])(
  'finishes a drag from $from to $to outside the plot using the release position',
  async ({ from, to, expected }) => {
    const { chart, updateDateRange } = renderZoomChart()
    fireEvent.mouseDown(chart, { clientX: from, clientY: 45 })
    fireEvent.mouseLeave(chart)
    fireEvent.mouseMove(window, { clientX: 950, clientY: 400 })
    if (from !== 638) expect(chart.querySelector('.recharts-reference-area')).toBeInTheDocument()
    fireEvent.mouseUp(window, { clientX: to, clientY: 400 })
    fireEvent.click(await screen.findByRole('menuitem', { name: /Zoom in/ }))
    expect(updateDateRange).toHaveBeenCalledExactlyOnceWith(...expected)
  }
)

test.each(['Escape', 'blur'])('cancels the active drag on %s', (cancel) => {
  const { chart } = renderZoomChart()
  fireEvent.mouseDown(chart, { clientX: 110, clientY: 45 })
  fireEvent.mouseMove(window, { clientX: 950, clientY: 400 })
  expect(chart.querySelector('.recharts-reference-area')).toBeInTheDocument()
  if (cancel === 'Escape') fireEvent.keyDown(window, { key: cancel })
  else fireEvent.blur(window)
  fireEvent.mouseUp(window, { clientX: 950, clientY: 400 })
  expect(chart.querySelector('.recharts-reference-area')).not.toBeInTheDocument()
  expect(screen.queryByRole('menuitem', { name: /Zoom in/ })).not.toBeInTheDocument()
})

test('Shared API reports zoom across missing hours using the SQL interval', async () => {
  const updateDateRange = vi.fn()
  const end = '2026-12-11T18:00:00.000Z'
  const { container } = customRender(
    <SharedAPIReport
      syncId="shared-api-test"
      data={{
        topRoutes: [],
        topErrorRoutes: [],
        topSlowRoutes: [],
        totalRequests: [
          { timestamp: '2026-12-11T13:00:00.000Z', count: 7 },
          { timestamp: '2026-12-11T15:00:00.000Z', count: 10 },
        ],
        errorCounts: [
          { timestamp: '2026-12-11T13:00:00.000Z', count: 2 },
          { timestamp: '2026-12-11T17:00:00.000Z', count: 3 },
        ],
        responseSpeed: [{ timestamp: '2026-12-11T15:00:00.000Z', avg: 30 }],
        networkTraffic: [{ timestamp: '2026-12-11T15:00:00.000Z', ingress_mb: 40 }],
      }}
      error={{}}
      isLoading={{}}
      isRefetching={false}
      sql={{
        totalRequests: '',
        topRoutes: '',
        errorCounts: '',
        topErrorRoutes: '',
        responseSpeed: '',
        topSlowRoutes: '',
        networkTraffic: '',
      }}
      dateRange={{
        period_start: { date: start, time_period: '' },
        period_end: { date: end, time_period: '' },
        interval: '2m',
      }}
      updateDateRange={updateDateRange}
    />,
    { queryClient }
  )
  const charts = container.querySelectorAll('.recharts-wrapper')
  expect(charts).toHaveLength(4)
  const errors = charts[1]
  fireEvent.mouseDown(errors, { clientX: 320, clientY: 45 })
  fireEvent.mouseUp(window, { clientX: 4, clientY: 45 })
  fireEvent.click(await screen.findByRole('menuitem', { name: /Zoom in/ }))
  expect(updateDateRange).toHaveBeenCalledExactlyOnceWith(start, '2026-12-11T15:00:00.000Z')
})

test('Storage reports cache query failures instead of plotting zero hits', () => {
  const { container } = customRender(
    <ReportWidget
      title="Request Caching"
      renderer={CacheHitRateChartRenderer}
      isLoading={false}
      params={{ iso_timestamp_start: start, iso_timestamp_end: end }}
      interval="1m"
      error="Cache query failed"
      data={[]}
    />,
    { queryClient }
  )
  expect(screen.getByText(/Cache query failed/)).toBeVisible()
  expect(container.querySelector('.recharts-wrapper')).toBeNull()
})
