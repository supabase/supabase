import { act, fireEvent, render, renderHook, screen } from '@testing-library/react'
import { TooltipProvider } from 'ui'
import { expect, it, vi } from 'vitest'

import { ComposedChart, type ComposedChartProps } from './ComposedChart'
import { useChartHoverState } from './useChartHoverState'

const reads = { attribute: 'disk_bytes_read', label: 'Read throughput' }
const writes = { attribute: 'disk_bytes_written', label: 'Write throughput' }

function renderThroughput(attributes: ComposedChartProps['attributes']) {
  render(
    <TooltipProvider>
      <ComposedChart
        title="Disk throughput"
        syncId="disk"
        showLegend
        updateDateRange={vi.fn()}
        xAxisKey="timestamp"
        yAxisKey="disk_bytes_read"
        format="bytes-per-second"
        attributes={attributes}
        data={[
          { timestamp: '2026-07-28T09:00:00Z', disk_bytes_read: 1024, disk_bytes_written: 2048 },
          { timestamp: '2026-07-28T09:01:00Z', disk_bytes_read: 4096, disk_bytes_written: 4096 },
        ]}
      />
    </TooltipProvider>
  )
}

it('keeps throughput units and excludes hidden series when another chart is hovered', () => {
  const { result } = renderHook(() => useChartHoverState('source'))
  renderThroughput([reads, writes])

  fireEvent.click(screen.getByText('Write throughput'))
  expect(screen.getByText('4 KB/s')).toBeInTheDocument()
  try {
    act(() => result.current.setHover(0))
    expect(screen.getByText('1 KB/s')).toBeInTheDocument()
    fireEvent.click(screen.getByText('Write throughput'))
    expect(screen.getByText('3 KB/s')).toBeInTheDocument()
  } finally {
    act(() => result.current.clearHover())
  }
  expect(screen.getByText('8 KB/s')).toBeInTheDocument()
})

it('keeps a hidden single series unavailable during synced hover', () => {
  const { result } = renderHook(() => useChartHoverState('source'))
  renderThroughput([reads])

  fireEvent.click(screen.getByText('Read throughput'))
  try {
    act(() => result.current.setHover(0))
    expect(screen.getByText('Unavailable')).toBeInTheDocument()
    fireEvent.click(screen.getByText('Read throughput'))
    expect(screen.getByText('1 KB/s')).toBeInTheDocument()
  } finally {
    act(() => result.current.clearHover())
  }
  expect(screen.getByText('4 KB/s')).toBeInTheDocument()
})
