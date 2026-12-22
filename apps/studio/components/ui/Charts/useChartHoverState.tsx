import { safeLocalStorage } from 'common'
import { useCallback, useEffect, useState } from 'react'

interface ChartHoverState {
  hoveredIndex: number | null
  hoveredChart: string | null
  hoveredValue: string | number | null
  syncHover: boolean
  syncTooltip: boolean
}

const CHART_HOVER_SYNC_STORAGE_KEY = 'supabase-chart-hover-sync-enabled'
const CHART_TOOLTIP_SYNC_STORAGE_KEY = 'supabase-chart-tooltip-sync-enabled'

// Global state shared across all hook instances
let globalState: ChartHoverState = {
  hoveredIndex: null,
  hoveredChart: null,
  hoveredValue: null,
  syncHover: true,
  syncTooltip: true,
}

// Subscribers for state changes
const subscribers = new Set<(state: ChartHoverState) => void>()

// Load initial sync settings from localStorage. safeLocalStorage handles SSR and
// unavailable storage; the try/catch only guards JSON.parse against bad values.
try {
  const hoverSyncStored = safeLocalStorage.getItem(CHART_HOVER_SYNC_STORAGE_KEY)
  const tooltipSyncStored = safeLocalStorage.getItem(CHART_TOOLTIP_SYNC_STORAGE_KEY)

  if (hoverSyncStored !== null) {
    globalState.syncHover = JSON.parse(hoverSyncStored)
  }
  if (tooltipSyncStored !== null) {
    globalState.syncTooltip = JSON.parse(tooltipSyncStored)
  }
} catch (error) {
  console.warn('Failed to parse chart sync settings from localStorage:', error)
}

function notifySubscribers() {
  subscribers.forEach((callback) => callback(globalState))
}

function updateGlobalState(updates: Partial<ChartHoverState>) {
  const prevState = globalState
  globalState = { ...globalState, ...updates }

  // Save sync settings to localStorage when they change
  if (updates.syncHover !== undefined) {
    safeLocalStorage.setItem(CHART_HOVER_SYNC_STORAGE_KEY, JSON.stringify(globalState.syncHover))
  }
  if (updates.syncTooltip !== undefined) {
    safeLocalStorage.setItem(
      CHART_TOOLTIP_SYNC_STORAGE_KEY,
      JSON.stringify(globalState.syncTooltip)
    )
  }

  // Only notify if state actually changed
  if (JSON.stringify(prevState) !== JSON.stringify(globalState)) {
    notifySubscribers()
  }
}

export function setChartHover(
  chartId: string,
  index: number | null,
  value: string | number | null = null
) {
  if (!globalState.syncHover) return
  if (
    globalState.hoveredChart === chartId &&
    globalState.hoveredIndex === index &&
    globalState.hoveredValue === value
  )
    return
  updateGlobalState({
    hoveredIndex: index,
    hoveredChart: index !== null ? chartId : null,
    hoveredValue: index !== null ? value : null,
  })
}

export function clearChartHover() {
  if (!globalState.syncHover) return
  updateGlobalState({ hoveredIndex: null, hoveredChart: null, hoveredValue: null })
}

export function useChartHoverState(chartId: string) {
  const [state, setState] = useState<ChartHoverState>(globalState)

  // Subscribe to global state changes
  useEffect(() => {
    const callback = (newState: ChartHoverState) => {
      setState(newState)
    }

    subscribers.add(callback)

    return () => {
      subscribers.delete(callback)
    }
  }, [])

  // Set hover state for this chart
  const setHover = useCallback(
    (index: number | null) => {
      if (globalState.syncHover) {
        // If sync is enabled, update global state
        setChartHover(chartId, index)
      } else {
        // If sync is disabled, only update local state
        setState((prev) => ({
          ...prev,
          hoveredIndex: index,
          hoveredChart: index !== null ? chartId : null,
        }))
      }
    },
    [chartId]
  )

  // Clear hover state
  const clearHover = useCallback(() => {
    if (globalState.syncHover) {
      clearChartHover()
    } else {
      setState((prev) => ({
        ...prev,
        hoveredIndex: null,
        hoveredChart: null,
      }))
    }
  }, [])

  // Set sync settings (for settings component)
  const setSyncHover = useCallback((enabled: boolean) => {
    updateGlobalState({
      syncHover: enabled,
      // If turning off hover sync, also turn off tooltip sync
      ...(enabled === false && {
        syncTooltip: false,
        hoveredIndex: null,
        hoveredChart: null,
        hoveredValue: null,
      }),
    })
  }, [])

  const setSyncTooltip = useCallback((enabled: boolean) => {
    updateGlobalState({
      syncTooltip: enabled,
      // If turning on tooltip sync, also turn on hover sync
      ...(enabled === true && { syncHover: true }),
    })
  }, [])

  // Determine if this chart should show synced state
  const isCurrentChart = state.hoveredChart === chartId
  const shouldShowSyncedState = state.syncHover && state.hoveredChart !== null && !isCurrentChart

  return {
    // Current state
    hoveredIndex: shouldShowSyncedState
      ? state.hoveredIndex
      : isCurrentChart
        ? state.hoveredIndex
        : null,
    syncHover: state.syncHover,
    syncTooltip: state.syncTooltip,
    hoveredChart: state.hoveredChart,
    hoveredValue: state.hoveredValue,

    // Actions
    setHover,
    clearHover,
    setSyncHover,
    setSyncTooltip,

    // Helpers
    isHovered: state.hoveredIndex !== null && (isCurrentChart || shouldShowSyncedState),
    isCurrentChart,
  }
}
