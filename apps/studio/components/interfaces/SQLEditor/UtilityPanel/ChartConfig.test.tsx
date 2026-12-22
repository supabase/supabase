import { QueryClient } from '@tanstack/react-query'
import { afterEach, vi, it, expect } from 'vitest'

import { ChartConfig } from './ChartConfig'
import { projectKeys } from '@/data/projects/keys'
import { customRender } from '@/tests/lib/custom-render'

afterEach(() => {
  vi.restoreAllMocks()
})

it.each(['alpha', 32])('labels SQL categories by value (%s)', (x) => {
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue(
    new DOMRect(0, 0, 640, 160)
  )
  const queryClient = new QueryClient({ defaultOptions: { queries: { staleTime: Infinity } } })
  queryClient.setQueryData(projectKeys.detail('default'), { ref: 'default' })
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
    />,
    { queryClient }
  )
  expect(container.querySelector('.recharts-xAxis')).toHaveTextContent(String(x))
})
