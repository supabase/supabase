import { act, renderHook, screen } from '@testing-library/react'
import { HttpResponse } from 'msw'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'

import { LazyComposedChartHandler } from './ComposedChartHandler'
import { useChartHoverState } from './useChartHoverState'
import { customRender } from '@/tests/lib/custom-render'
import { addAPIMock } from '@/tests/lib/msw'

vi.mock('common', async (importOriginal) => ({
  ...(await importOriginal<typeof import('common')>()),
  useParams: () => ({ ref: 'default' }),
}))

beforeEach(() => {
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      constructor(private callback: (entries: { isIntersecting: boolean }[]) => void) {}
      observe() {
        this.callback([{ isIntersecting: true }])
      }
      unobserve() {}
      disconnect() {}
    }
  )
})
afterEach(() => {
  vi.unstubAllGlobals()
})

it('treats missing datapoints as no data rather than 0', async () => {
  const SYNC_ID = 'gaps-test'
  const { result: hover } = renderHook(() => useChartHoverState(SYNC_ID))
  const attributes = ['cpu_usage_busy_system', 'cpu_usage_busy_user']
  const point = (minute: string, system: string, user: string) => ({
    period_start: `2026-12-30T10:${minute}:00Z`,
    values: { cpu_usage_busy_system: system, cpu_usage_busy_user: user },
  })
  const metadata = { format: '', total: 0, totalAverage: 0, yAxisLimit: 100 }
  addAPIMock({
    method: 'get',
    path: '/platform/projects/:ref/infra-monitoring',
    response: () =>
      HttpResponse.json({
        data: [point('02', '1', '2'), point('05', '3', '4')],
        series: Object.fromEntries(attributes.map((attribute) => [attribute, metadata])),
      } as never),
  })

  customRender(
    <LazyComposedChartHandler
      label="CPU usage"
      startDate="2026-12-30T10:00:00Z"
      endDate="2026-12-30T10:10:00Z"
      interval="1m"
      syncId={SYNC_ID}
      attributes={attributes.map((attribute) => ({ attribute, provider: 'infra-monitoring' }))}
    />
  )

  // The range ends in a gap, so the header falls back to the last reported total.
  expect(await screen.findByRole('heading', { name: '7' })).toBeInTheDocument()

  act(() => hover.current.setHover(3))
  expect(screen.getByRole('heading', { name: 'No data' })).toBeInTheDocument()

  act(() => hover.current.setHover(2))
  expect(screen.getByRole('heading', { name: '3' })).toBeInTheDocument()
  act(() => hover.current.clearHover())
})
