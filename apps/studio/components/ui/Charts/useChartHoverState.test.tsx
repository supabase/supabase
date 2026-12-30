import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

describe('useChartHoverState', () => {
  let useChartHoverState: typeof import('./useChartHoverState').useChartHoverState

  beforeEach(async () => {
    localStorage.clear()
    vi.spyOn(console, 'warn').mockImplementation(() => {})

    vi.resetModules()
    const { useChartHoverState: importedHook } = await import('./useChartHoverState')
    useChartHoverState = importedHook
  })

  afterEach(() => {
    localStorage.clear()
    vi.restoreAllMocks()
  })

  describe('initialization', () => {
    it('should initialize with default state', () => {
      const { result } = renderHook(() => useChartHoverState('chart1'))

      expect(result.current.hoveredIndex).toBe(null)
      expect(result.current.syncHover).toBe(true)
      expect(result.current.syncTooltip).toBe(true)
      expect(result.current.hoveredChart).toBe(null)
      expect(result.current.isHovered).toBe(false)
      expect(result.current.isCurrentChart).toBe(false)
    })

    it('should load sync settings from localStorage on initialization', async () => {
      // Defaults are true, so persist false to prove the stored values are read
      localStorage.setItem('supabase-chart-hover-sync-enabled', 'false')
      localStorage.setItem('supabase-chart-tooltip-sync-enabled', 'false')

      vi.resetModules()
      const { useChartHoverState: useChartHoverStateWithStorage } =
        await import('./useChartHoverState')

      const { result } = renderHook(() => useChartHoverStateWithStorage('chart1'))

      expect(result.current.syncHover).toBe(false)
      expect(result.current.syncTooltip).toBe(false)
    })

    it('should handle corrupted localStorage data gracefully', async () => {
      localStorage.setItem('supabase-chart-hover-sync-enabled', 'invalid-json')
      localStorage.setItem('supabase-chart-tooltip-sync-enabled', 'invalid-json')

      vi.resetModules()
      const { useChartHoverState: useChartHoverStateWithCorrupted } =
        await import('./useChartHoverState')

      const { result } = renderHook(() => useChartHoverStateWithCorrupted('chart1'))

      expect(result.current.syncHover).toBe(true)
      expect(result.current.syncTooltip).toBe(true)
      expect(console.warn).toHaveBeenCalled()
    })
  })

  it.each([true, false])('shares and clears hover only when sync is enabled (sync=%s)', (sync) => {
    const { result: first } = renderHook(() => useChartHoverState('first'))
    const { result: second } = renderHook(() => useChartHoverState('second'))
    act(() => first.current.setSyncHover(sync))
    act(() => first.current.setHover(0))
    expect(first.current).toMatchObject({ hoveredIndex: 0, isCurrentChart: true, isHovered: true })
    expect(second.current).toMatchObject({
      hoveredIndex: sync ? 0 : null,
      hoveredChart: sync ? 'first' : null,
      isCurrentChart: false,
      isHovered: sync,
    })

    act(() => second.current.clearHover())
    expect(first.current.isHovered).toBe(!sync)
    if (!sync) act(() => first.current.clearHover())
    for (const chart of [first, second]) {
      expect(chart.current).toMatchObject({
        hoveredIndex: null,
        hoveredChart: null,
        isHovered: false,
        isCurrentChart: false,
      })
    }
  })

  describe('sync settings', () => {
    it('clears active shared hover when header sync is disabled', () => {
      const { result: first } = renderHook(() => useChartHoverState('first'))
      const { result: second } = renderHook(() => useChartHoverState('second'))
      act(() => first.current.setHover(3))
      expect(second.current.hoveredIndex).toBe(3)

      act(() => first.current.setSyncHover(false))
      expect(first.current.hoveredIndex).toBeNull()
      expect(second.current.hoveredIndex).toBeNull()
      expect(first.current.isHovered).toBe(false)
      expect(second.current.isHovered).toBe(false)
    })

    it.each([
      ['setSyncHover', true, true, false],
      ['setSyncHover', false, false, false],
      ['setSyncTooltip', true, true, true],
      ['setSyncTooltip', false, true, false],
    ] as const)(
      '%s(%s) updates and persists both preferences',
      (action, enabled, hover, tooltip) => {
        const { result } = renderHook(() => useChartHoverState('chart1'))
        act(() => result.current.setSyncHover(!enabled))
        if (!enabled) act(() => result.current.setSyncTooltip(true))
        act(() => result.current[action](enabled))

        expect(result.current.syncHover).toBe(hover)
        expect(result.current.syncTooltip).toBe(tooltip)
        expect(localStorage.getItem('supabase-chart-hover-sync-enabled')).toBe(String(hover))
        expect(localStorage.getItem('supabase-chart-tooltip-sync-enabled')).toBe(String(tooltip))
      }
    )

    it('should handle localStorage errors gracefully when saving sync settings', () => {
      const { result } = renderHook(() => useChartHoverState('chart1'))

      vi.spyOn(Storage.prototype, 'setItem').mockImplementationOnce(() => {
        throw new Error('Storage quota exceeded')
      })

      act(() => {
        result.current.setSyncHover(false)
      })

      // State still updates even though persistence failed. The storage error is
      // swallowed and warned about by safeLocalStorage (covered by its own tests).
      expect(result.current.syncHover).toBe(false)
      expect(console.warn).toHaveBeenCalled()
    })
  })

  it('should handle setting hover to null', () => {
    const { result } = renderHook(() => useChartHoverState('chart1'))

    act(() => {
      result.current.setHover(5)
    })

    act(() => {
      result.current.setHover(null)
    })

    expect(result.current.hoveredIndex).toBe(null)
    expect(result.current.hoveredChart).toBe(null)
  })
})
