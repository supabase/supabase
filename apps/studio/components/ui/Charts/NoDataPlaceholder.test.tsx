import { expect, it } from 'vitest'

import { millisecondFormatter } from './Charts.utils'
import { ComposedChart } from './ComposedChart'
import { customRender } from '@/tests/lib/custom-render'
it.each([
  ['—', '—'],
  [0, '0ms'],
] as const)('preserves empty highlight %s', (value, expected) => {
  const { container } = customRender(
    <ComposedChart
      xAxisKey="timestamp"
      yAxisKey="duration"
      updateDateRange={() => {}}
      title="Execution"
      data={[]}
      attributes={[]}
      format={(v) => millisecondFormatter(Number(v))}
      highlightedValue={value}
    />
  )
  expect(container).toHaveTextContent('Execution' + expected)
})
