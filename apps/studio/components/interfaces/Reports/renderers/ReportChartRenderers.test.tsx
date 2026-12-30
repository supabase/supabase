import { fireEvent, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'

import ReportWidget from '../ReportWidget'
import {
  ErrorCountsChartRenderer,
  NetworkTrafficRenderer,
  ResponseSpeedChartRenderer,
  TotalRequestsChartRenderer,
} from './ApiRenderers'
import { CacheHitRateChartRenderer } from './StorageRenderers'
import { customRender } from '@/tests/lib/custom-render'

const flags = vi.hoisted(() => ({ line: false }))
vi.mock('common', async (importOriginal) => ({
  ...(await importOriginal<typeof import('common')>()),
  useFlag: (name: string) => name === 'defaultToLineCharts' && flags.line,
}))
beforeEach(() => {
  flags.line = false
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue(
    new DOMRect(0, 0, 640, 160)
  )
  vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(640)
})
afterEach(() => vi.restoreAllMocks())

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
])('$title retains its summary', ({ title, renderer, metric, summary }) => {
  customRender(
    <ReportWidget
      title={title}
      renderer={renderer}
      isLoading={false}
      data={[10, 20, 30].map((value, i) => ({
        timestamp: new Date(Date.UTC(2026, 11, 11, 12 + i)).toISOString(),
        [metric]: value,
      }))}
    />
  )
  expect(screen.getByText(summary)).toBeVisible()
})

test.each([true, false])(
  'cache shows percentages and counts with line default %s',
  async (line) => {
    flags.line = line
    const { container } = customRender(
      <ReportWidget
        title="Request Caching"
        renderer={CacheHitRateChartRenderer}
        isLoading={false}
        data={[1, 0].map((i) => ({
          timestamp: String(Date.UTC(2026, 11, 11, 12 + i) * 1000),
          hit_count: i === 0 ? 3 : 1,
          miss_count: 1,
        }))}
      />
    )
    const chart = container.querySelector('.recharts-wrapper')!
    expect(
      chart.querySelectorAll(line ? '.recharts-area-curve, .recharts-line-curve' : '.recharts-bar')
    ).toHaveLength(2)
    fireEvent.mouseEnter(chart, { clientX: 120, clientY: 75 })
    fireEvent.mouseMove(chart, { clientX: 120, clientY: 75 })
    await waitFor(() => {
      expect(document.body).toHaveTextContent(/75(\.0)?% \(3\)/)
      expect(document.body).toHaveTextContent(/25(\.0)?% \(1\)/)
    })
  }
)
