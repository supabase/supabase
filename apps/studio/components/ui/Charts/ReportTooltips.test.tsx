import { fireEvent, waitFor } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'

import BarChart from './BarChart'
import StackedBarChart from './StackedBarChart'
import { customRender } from '@/tests/lib/custom-render'

afterEach(() => vi.restoreAllMocks())

test.each(['requests', 'cache'])('shows %s tooltip without a sync group', async (chart) => {
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue(
    new DOMRect(0, 0, 640, 160)
  )
  vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(640)
  const data = [0, 1].map((minute) => ({
    timestamp: Date.UTC(2026, 11, 14, 12, minute),
    count: 42,
    type: 'hit',
  }))
  const props = { data, xAxisKey: 'timestamp', yAxisKey: 'count' }
  const { container } = customRender(
    chart === 'requests' ? (
      <BarChart {...props} />
    ) : (
      <StackedBarChart {...props} stackKey="type" variant="percentages" />
    )
  )
  const plot = container.querySelector('.recharts-wrapper')!
  fireEvent.mouseEnter(plot, { clientX: 120, clientY: 75 })
  fireEvent.mouseMove(plot, { clientX: 120, clientY: 75 })
  const tooltip = container.querySelector('.recharts-tooltip-wrapper')
  await waitFor(() => {
    expect(tooltip).toBeVisible()
    expect(tooltip).toHaveTextContent('42')
    expect(tooltip).toHaveTextContent('2026')
  })
  fireEvent.mouseLeave(plot)
  await waitFor(() => expect(tooltip).not.toBeVisible())
})
