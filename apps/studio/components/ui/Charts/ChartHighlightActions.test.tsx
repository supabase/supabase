import { fireEvent, render, screen } from '@testing-library/react'
import { expect, test, vi } from 'vitest'

import { ChartHighlightActions } from './ChartHighlightActions'
import { useChartHighlight } from './useChartHighlight'

test.each([4, 5, 1440])(
  'zooms only when the epoch-millisecond selection is at least 5 minutes (%sm)',
  (minutes) => {
    const updateDateRange = vi.fn()

    function ChartSelection() {
      // The first ten-minute bucket can begin before the seven-day retention boundary.
      const chartHighlight = useChartHighlight({
        startDate: minutes === 1440 ? '2026-12-08T09:19:00.000Z' : undefined,
      })
      return (
        <>
          <button
            tabIndex={0}
            onMouseDown={() =>
              chartHighlight.handleMouseDown({ activeLabel: String(Date.UTC(2026, 11, 8, 9, 10)) })
            }
            onMouseMove={() =>
              chartHighlight.handleMouseMove({
                activeLabel: String(Date.UTC(2026, 11, 8, 9, 10 + minutes)),
              })
            }
            onMouseUp={() => chartHighlight.handleMouseUp({ chartX: 10, chartY: 20 })}
          >
            Chart
          </button>
          <ChartHighlightActions
            chartHighlight={chartHighlight}
            updateDateRange={updateDateRange}
          />
        </>
      )
    }

    render(<ChartSelection />)
    const chart = screen.getByRole('button', { name: 'Chart' })
    fireEvent.mouseDown(chart)
    fireEvent.mouseMove(chart)
    fireEvent.mouseUp(chart)
    const zoom = screen.getByRole('menuitem', { name: /Zoom in/ })
    if (minutes < 5) {
      expect(zoom).toBeDisabled()
      fireEvent.click(zoom)
      expect(updateDateRange).not.toHaveBeenCalled()
      return
    }
    fireEvent.click(zoom)

    expect(updateDateRange).toHaveBeenCalledWith(
      minutes === 1440 ? '2026-12-08T09:19:00.000Z' : '2026-12-08T09:10:00.000Z',
      minutes === 1440 ? '2026-12-09T09:10:00.000Z' : '2026-12-08T09:15:00.000Z'
    )
  }
)
