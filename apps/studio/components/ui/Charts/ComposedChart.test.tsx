import { QueryClient } from '@tanstack/react-query'
import { act, fireEvent, renderHook, screen, within } from '@testing-library/react'
import { HttpResponse } from 'msw'
import { afterEach, expect, test, vi } from 'vitest'

import { ComposedChart } from './ComposedChart'
import { LazyComposedChartHandler } from './ComposedChartHandler'
import { useChartHoverState } from './useChartHoverState'
import { projectKeys } from '@/data/projects/keys'
import { customRender } from '@/tests/lib/custom-render'
import { addAPIMock } from '@/tests/lib/msw'

afterEach(() => {
  const { result, unmount } = renderHook(() => useChartHoverState('synced-charts-test'))
  act(() => {
    result.current.clearHover()
    result.current.setSyncTooltip(true)
  })
  unmount()
  vi.restoreAllMocks()
})

test.each(['line', 'bar'])(
  'syncs %s chart headers without replacing another chart’s focused legend',
  async (chartStyle) => {
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue(
      new DOMRect(0, 0, 640, 160)
    )
    vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(640)
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
    queryClient.setQueryData(projectKeys.detail('default'), { organization_id: 1 })
    const data = [
      { timestamp: '2026-12-11T12:00:00.000Z', requests: 10, errors: 1 },
      { timestamp: '2026-12-11T12:10:00.000Z', requests: 20, errors: 2 },
      { timestamp: '2026-12-11T12:20:00.000Z', requests: 30, errors: 3 },
    ]
    const { container } = customRender(
      <>
        <section aria-label="Requests chart">
          <ComposedChart
            data={data}
            attributes={[{ attribute: 'requests', label: 'Requests' }]}
            xAxisKey="timestamp"
            yAxisKey="requests"
            chartStyle={chartStyle}
            updateDateRange={vi.fn()}
            syncId="database-charts"
            showLegend
            showTooltip
          />
        </section>
        <section aria-label="Errors chart">
          <ComposedChart
            data={data}
            attributes={[{ attribute: 'errors', label: 'Errors' }]}
            xAxisKey="timestamp"
            yAxisKey="errors"
            chartStyle={chartStyle}
            updateDateRange={vi.fn()}
            syncId="database-charts"
            showLegend
            showTooltip
          />
        </section>
      </>,
      { queryClient }
    )
    const requests = within(screen.getByRole('region', { name: 'Requests chart' }))
    const errors = within(screen.getByRole('region', { name: 'Errors chart' }))
    const legend = errors.getByRole('button', { name: 'Errors' })
    legend.focus()
    expect(legend).toHaveFocus()

    const chart = container.querySelector('.recharts-wrapper')!
    fireEvent.mouseEnter(chart, { clientX: 320, clientY: 50 })
    fireEvent.mouseMove(chart, { clientX: 320, clientY: 50 })

    expect(await requests.findByRole('heading', { name: '20' })).toBeVisible()
    expect(errors.getByRole('heading', { name: '2' })).toBeVisible()
    expect(legend).toHaveFocus()
    fireEvent.click(legend)
    expect(legend).toHaveFocus()
    fireEvent.click(legend)
    expect(screen.getAllByRole('tooltip')).toHaveLength(2)
    const { result } = renderHook(() => useChartHoverState('database-charts'))
    act(() => result.current.setSyncTooltip(false))
    expect(errors.getByRole('heading', { name: '2' })).toBeVisible()
    const tooltip = screen.getByRole('tooltip')
    expect(tooltip.parentElement).toBe(document.body)
    expect(tooltip).toHaveTextContent('Requests')
    expect(tooltip).not.toHaveTextContent('Errors')
    act(() => result.current.setSyncTooltip(true))
    expect(screen.getAllByRole('tooltip')).toHaveLength(2)

    fireEvent.mouseLeave(chart)
    expect(screen.queryAllByRole('tooltip')).toHaveLength(0)
    expect(await requests.findByRole('heading', { name: '30' })).toBeVisible()
    expect(errors.getByRole('heading', { name: '3' })).toBeVisible()
  }
)

test.each(['line', 'bar'])(
  'syncs sparse %s series by timestamp rather than row index',
  async (chartStyle) => {
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue(
      new DOMRect(0, 200, 640, 160)
    )
    vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(640)
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
    queryClient.setQueryData(projectKeys.detail('default'), { organization_id: 1 })
    const { container } = customRender(
      <>
        <ComposedChart
          data={[
            { timestamp: '2026-12-11T12:00:00.000Z', requests: 10 },
            { timestamp: '2026-12-11T12:10:00.000Z', requests: 20 },
            { timestamp: '2026-12-11T12:20:00.000Z', requests: 30 },
          ]}
          attributes={[{ attribute: 'requests', label: 'Requests' }]}
          xAxisKey="timestamp"
          yAxisKey="requests"
          chartStyle={chartStyle}
          updateDateRange={vi.fn()}
          syncId="sparse-test"
          showTooltip
        />
        <section aria-label="Sparse errors">
          <ComposedChart
            data={[
              { timestamp: '2026-12-11T12:10:00.000Z', errors: 200 },
              { timestamp: '2026-12-11T12:20:00.000Z', errors: 300 },
            ]}
            attributes={[{ attribute: 'errors', label: 'Errors' }]}
            xAxisKey="timestamp"
            yAxisKey="errors"
            chartStyle={chartStyle}
            updateDateRange={vi.fn()}
            syncId="sparse-test"
            showTooltip
          />
        </section>
      </>,
      { queryClient }
    )
    const chart = container.querySelector('.recharts-wrapper')!
    fireEvent.mouseEnter(chart, { clientX: 320, clientY: 250 })
    fireEvent.mouseMove(chart, { clientX: 320, clientY: 250 })
    expect(
      await within(screen.getByRole('region', { name: 'Sparse errors' })).findByRole('heading', {
        name: '200',
      })
    ).toBeVisible()
    const positions = () => screen.getAllByRole('tooltip').map((tip) => tip.style.transform)
    const initial = positions()
    fireEvent.mouseMove(chart, { clientX: 320, clientY: 300 })
    expect(positions()).toEqual(initial)
    fireEvent.mouseMove(chart, { clientX: 550, clientY: 250 })
    await screen.findByRole('heading', { name: '300' })
    expect(positions()).not.toEqual(initial)
    const tooltips = screen.getAllByRole('tooltip')
    expect(tooltips).toHaveLength(2)
    for (const tooltip of tooltips) {
      expect(parseFloat(tooltip.style.top)).toBeGreaterThan(150)
      expect(tooltip.style.transition).toContain('transform')
    }
    fireEvent.scroll(window)
    for (const tooltip of tooltips) expect(tooltip.style.transition).toBe('none')
    fireEvent.mouseLeave(chart)
    expect(screen.queryAllByRole('tooltip')).toHaveLength(0)
  }
)

test.each([true, false])(
  'updates category and stats without reformatting the range total (sync=%s)',
  async (sync) => {
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue(
      new DOMRect(0, 0, 640, 160)
    )
    vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(640)
    const { result } = renderHook(() => useChartHoverState('local'))
    act(() => result.current.setSyncHover(sync))
    const format = vi.fn(String)
    const { container } = customRender(
      <ComposedChart
        data={[
          { category: 'First', requests: 10, errors: 1 },
          { category: 'Middle', requests: 20, errors: 5 },
          { category: 'Last', requests: 30, errors: 3 },
        ]}
        attributes={[
          { attribute: 'requests', label: 'Requests' },
          { attribute: 'errors', label: 'Errors' },
        ]}
        showLegend
        xAxisKey="category"
        xAxisIsDate={false}
        yAxisKey="requests"
        showTotal={false}
        highlightedValue={60}
        format={format}
        highlightedLabel="All"
        syncId="local"
        chartStyle="bar"
        updateDateRange={vi.fn()}
        showTooltip
        getHeaderStats={(rows) => [{ label: 'Rows', value: rows.length, tone: 'warning' }]}
      />
    )
    const chart = container.querySelector('.recharts-wrapper')!
    fireEvent.mouseEnter(chart, { clientX: 320, clientY: 50 })
    fireEvent.mouseMove(chart, { clientX: 320, clientY: 50 })
    await screen.findByRole('heading', { name: 'Middle' })
    expect(screen.getByRole('heading', { name: '25' })).toBeVisible()
    fireEvent.click(screen.getByRole('button', { name: 'Errors' }))
    expect(screen.getByRole('heading', { name: '20' })).toBeVisible()
    fireEvent.mouseMove(chart, { clientX: 320, clientY: 50 })
    await screen.findByRole('heading', { name: '20' })
    expect(format).toHaveBeenCalledWith(60)
    format.mockClear()
    for (const [clientX, name] of [
      [510, '30'],
      [320, '20'],
      [110, '10'],
    ] as const) {
      fireEvent.mouseMove(chart, { clientX, clientY: 50 })
      await screen.findByRole('heading', { name })
    }
    expect(format).not.toHaveBeenCalledWith(60)
    expect(screen.getByRole('heading', { name: 'First' })).toBeVisible()
    expect(screen.getByText('1')).toBeVisible()
    fireEvent.mouseLeave(chart)
    expect(screen.getByRole('heading', { name: 'All' })).toBeVisible()
    expect(screen.getByText('3')).toBeVisible()
  }
)

test('waits for visibility before reporting a failed Database request', async () => {
  let reveal!: () => void
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      constructor(callback: (entries: { isIntersecting: boolean }[]) => void) {
        reveal = () => callback([{ isIntersecting: true }])
      }
      observe() {}
      unobserve() {}
      disconnect() {}
    }
  )
  try {
    addAPIMock({
      method: 'get',
      path: '/platform/projects/:ref/infra-monitoring',
      response: () =>
        HttpResponse.json({
          data: [],
          series: {},
          errors: { max_cpu_usage: { message: 'CPU unavailable' } },
        }),
    })
    customRender(
      <LazyComposedChartHandler
        label="CPU"
        attributes={[{ attribute: 'max_cpu_usage', provider: 'infra-monitoring', label: 'CPU' }]}
        startDate="2026-12-11T12:00:00Z"
        endDate="2026-12-11T13:00:00Z"
        interval="1m"
      />
    )
    expect(screen.getByText('Loading data for CPU')).toBeVisible()
    act(reveal)
    expect(await screen.findByText('Unable to load data for CPU')).toBeVisible()
  } finally {
    vi.unstubAllGlobals()
  }
})
