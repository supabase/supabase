import { vi, it, expect } from 'vitest'

import { ChartConfig } from './ChartConfig'
import { customRender } from '@/tests/lib/custom-render'

vi.mock('@/components/ui/Charts/BarChart', () => ({
  default: ({
    XAxisProps,
    data,
    xAxisKey,
  }: import('@/components/ui/Charts/BarChart').BarChartProps) => (
    <>{XAxisProps?.tickFormatter?.(data[0][xAxisKey], 0)}</>
  ),
}))
it.each(['alpha', 32])('labels SQL categories by value (%s)', (x) => {
  const { container } = customRender(
    <ChartConfig
      results={{
        rows: [
          { x, y: 1 },
          { x: 'beta', y: 2 },
        ],
      }}
      config={{ xKey: 'x', yKey: 'y', type: 'bar', cumulative: false, showLabels: true }}
      onConfigChange={vi.fn()}
    />
  )
  expect(container).toHaveTextContent(String(x))
})
