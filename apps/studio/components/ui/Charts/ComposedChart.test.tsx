import { act, fireEvent, render, renderHook, screen } from '@testing-library/react'
import { TooltipProvider } from 'ui'
import { expect, it, vi } from 'vitest'

import { ComposedChart } from './ComposedChart'
import { useChartHoverState } from './useChartHoverState'

it('keeps throughput units and excludes hidden series when another chart is hovered', () => {
  const { result } = renderHook(() => useChartHoverState('source'))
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
        attributes={[
          { attribute: 'disk_bytes_read', label: 'Read throughput' },
          { attribute: 'disk_bytes_written', label: 'Write throughput' },
        ]}
        data={[
          { timestamp: '2026-07-28T09:00:00Z', disk_bytes_read: 1024, disk_bytes_written: 2048 },
          { timestamp: '2026-07-28T09:01:00Z', disk_bytes_read: 4096, disk_bytes_written: 4096 },
        ]}
      />
    </TooltipProvider>
  )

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
