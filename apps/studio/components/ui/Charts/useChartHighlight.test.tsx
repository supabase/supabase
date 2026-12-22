import { act, renderHook } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { useChartHighlight } from './useChartHighlight'

const BAR = '1784211420000'
const NEXT_BAR = '1784211480000'
const LATER_BAR = '1784211540000'

describe('useChartHighlight', () => {
  it('does not reopen the zoom menu after a selection is canceled', () => {
    const { result } = renderHook(() => useChartHighlight())
    act(() => result.current.handleMouseDown({ activeLabel: BAR, coordinates: Number(BAR) }))
    act(() => result.current.clearHighlight())
    act(() =>
      result.current.handleMouseMove({ activeLabel: LATER_BAR, coordinates: Number(LATER_BAR) })
    )
    act(() => result.current.handleMouseUp({ chartX: 10, chartY: 20 }))

    expect(result.current.popoverPosition).toBeNull()
    expect(result.current.left).toBeUndefined()
    expect(result.current.right).toBeUndefined()
  })

  it('expands a single click to cover the clicked bucket', () => {
    const { result } = renderHook(() => useChartHighlight())

    act(() => {
      result.current.handleMouseDown({
        activeLabel: BAR,
        coordinates: Number(BAR),
        nextLabel: NEXT_BAR,
        nextCoordinate: Number(NEXT_BAR),
      })
    })
    act(() => {
      result.current.handleMouseUp({ chartX: 10, chartY: 20 })
    })

    expect(result.current.left).toBe(BAR)
    expect(result.current.right).toBe(NEXT_BAR)
    expect(result.current.coordinates.left).not.toBe(result.current.coordinates.right)
  })

  it('expands the original bucket after dragging left and returning', () => {
    const { result } = renderHook(() => useChartHighlight())
    act(() =>
      result.current.handleMouseDown({
        activeLabel: NEXT_BAR,
        coordinates: Number(NEXT_BAR),
        nextLabel: LATER_BAR,
        nextCoordinate: Number(LATER_BAR),
      })
    )
    act(() => result.current.handleMouseMove({ activeLabel: BAR, coordinates: Number(BAR) }))
    act(() =>
      result.current.handleMouseMove({ activeLabel: NEXT_BAR, coordinates: Number(NEXT_BAR) })
    )
    act(() => result.current.handleMouseUp({ chartX: 10, chartY: 20 }))
    expect(result.current.left).toBe(NEXT_BAR)
    expect(result.current.right).toBe(LATER_BAR)
    expect(result.current.coordinates).toEqual({ left: Number(NEXT_BAR), right: Number(LATER_BAR) })
  })

  it('keeps the dragged range without expanding it', () => {
    const { result } = renderHook(() => useChartHighlight())

    act(() => {
      result.current.handleMouseDown({
        activeLabel: BAR,
        coordinates: Number(BAR),
        nextLabel: NEXT_BAR,
        nextCoordinate: Number(NEXT_BAR),
      })
    })
    act(() => {
      result.current.handleMouseMove({ activeLabel: LATER_BAR, coordinates: Number(LATER_BAR) })
    })
    act(() => {
      result.current.handleMouseUp({ chartX: 10, chartY: 20 })
    })

    expect(result.current.left).toBe(BAR)
    expect(result.current.right).toBe(LATER_BAR)
  })

  it('keeps left earlier than right when dragging leftward across epoch-ms labels', () => {
    const { result } = renderHook(() => useChartHighlight())

    act(() => {
      result.current.handleMouseDown({ activeLabel: LATER_BAR, coordinates: Number(LATER_BAR) })
    })
    act(() => {
      result.current.handleMouseMove({ activeLabel: BAR, coordinates: Number(BAR) })
    })
    act(() => {
      result.current.handleMouseUp({ chartX: 10, chartY: 20 })
    })

    expect(Number(result.current.left)).toBeLessThan(Number(result.current.right))
    expect(result.current.left).toBe(BAR)
    expect(result.current.right).toBe(LATER_BAR)
  })
})

it('clips a lone hourly bucket to both report bounds', () => {
  const startDate = '2026-12-15T10:15:00Z'
  const endDate = '2026-12-15T10:45:00Z'
  const { result } = renderHook(() => useChartHighlight({ startDate, endDate }))
  act(() => result.current.handleMouseDown({ activeLabel: '2026-12-15T10:00:00Z', atEnd: true }))
  act(() => result.current.handleMouseUp({ chartX: 20, chartY: 20 }))
  expect([result.current.left, result.current.right]).toEqual([startDate, endDate])
})

it('dismisses an expired selection when a rolling report advances', () => {
  const { result, rerender } = renderHook((startDate: string) => useChartHighlight({ startDate }), {
    initialProps: BAR,
  })
  act(() => result.current.handleMouseDown({ activeLabel: BAR, nextLabel: NEXT_BAR }))
  act(() => result.current.handleMouseUp({ chartX: 20, chartY: 20 }))
  expect(result.current.popoverPosition).not.toBeNull()
  rerender(LATER_BAR)
  expect(result.current.popoverPosition).toBeNull()
  expect(result.current.left).toBeUndefined()
})
