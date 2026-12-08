import { useRouter, useSearch } from '@tanstack/react-router'
import type { ColumnFiltersState, VisibilityState } from '@tanstack/react-table'
import { useDebounce } from 'common'
import { useCallback, useEffect, useMemo, useRef } from 'react'

import {
  decodeUnifiedLogsSearch,
  encodeUnifiedLogsSearchUpdate,
  UNIFIED_LOGS_BOOLEAN_OPTION_DEFAULTS,
  UNIFIED_LOGS_SEARCH_DEFAULTS,
  unifiedLogsSearchShape,
  type UnifiedLogsBooleanOptionKey,
  type UnifiedLogsRouteSearch,
  type UnifiedLogsSearchPatch,
} from './UnifiedLogs.constants'
import type { SearchParamsType } from './UnifiedLogs.types'
import { useLocalStorageQuery } from '@/hooks/misc/useLocalStorage'
import { useUpdateSearch } from '@/hooks/misc/useUpdateSearch'
import { SHORTCUT_IDS } from '@/state/shortcuts/registry'
import { useShortcut } from '@/state/shortcuts/useShortcut'

const UNIFIED_LOGS_SEARCH_KEYS = Object.keys(
  unifiedLogsSearchShape
) as (keyof UnifiedLogsRouteSearch)[]

function pickUnifiedLogsSearch(search: Record<string, unknown>): Partial<UnifiedLogsRouteSearch> {
  const picked: Record<string, unknown> = {}
  for (const key of UNIFIED_LOGS_SEARCH_KEYS) {
    if (key in search) picked[key] = search[key]
  }
  return picked as Partial<UnifiedLogsRouteSearch>
}

function isWireValueAlreadyApplied(
  key: string,
  nextValue: string | number | boolean | undefined,
  currentSearch: Record<string, unknown>,
  currentSearchParams: URLSearchParams
): boolean {
  const current = currentSearch[key]

  if (nextValue === undefined) {
    if (currentSearchParams.has(key)) return false
    if (current === undefined || current === null) return true
    if (key in UNIFIED_LOGS_SEARCH_DEFAULTS) {
      return Object.is(
        current,
        UNIFIED_LOGS_SEARCH_DEFAULTS[key as keyof typeof UNIFIED_LOGS_SEARCH_DEFAULTS]
      )
    }
    return false
  }

  return (
    Object.is(current, nextValue) || (typeof current === 'string' && current === String(nextValue))
  )
}

export function useUnifiedLogsSearchParams() {
  const router = useRouter()
  const rawSearch = useSearch({
    strict: false,
    structuralSharing: true,
    select: (s) => pickUnifiedLogsSearch(s as Record<string, unknown>),
  })
  const updateSearch = useUpdateSearch('/project/$ref/logs/')

  const search = useMemo(() => decodeUnifiedLogsSearch(rawSearch), [rawSearch])

  const setSearch = useCallback(
    (
      updater: UnifiedLogsSearchPatch | ((prev: SearchParamsType) => UnifiedLogsSearchPatch)
    ): Promise<void> => {
      if (typeof updater === 'function') {
        return updateSearch((prev) => ({
          ...prev,
          ...encodeUnifiedLogsSearchUpdate(updater(decodeUnifiedLogsSearch(prev))),
        }))
      }

      const wirePatch = encodeUnifiedLogsSearchUpdate(updater)
      const currentLocation = router.state.location
      const resolvedLocation = router.state.resolvedLocation ?? currentLocation
      const currentSearch = currentLocation.search as Record<string, unknown>
      const resolvedSearch = resolvedLocation.search as Record<string, unknown>
      const currentParams = new URLSearchParams(currentLocation.searchStr)
      const resolvedParams = new URLSearchParams(resolvedLocation.searchStr)

      const isNoOp = Object.entries(wirePatch).every(
        ([key, value]) =>
          isWireValueAlreadyApplied(key, value, currentSearch, currentParams) &&
          isWireValueAlreadyApplied(key, value, resolvedSearch, resolvedParams)
      )
      if (isNoOp) return Promise.resolve()

      return updateSearch(wirePatch)
    },
    [router, updateSearch]
  )

  return useMemo(() => ({ search, setSearch }), [search, setSearch])
}

export function useUnifiedLogsUserFilter() {
  const user = useSearch({
    strict: false,
    select: (s) => s.user || null,
  })
  const updateSearch = useUpdateSearch('/project/$ref/logs/')

  const setUser = useCallback(
    (value: string | null) => {
      void updateSearch({ user: value || undefined })
    },
    [updateSearch]
  )

  return useMemo(() => ({ user, setUser }), [user, setUser])
}

export function useUnifiedLogsViewOptionBooleans() {
  const options = useSearch({
    strict: false,
    structuralSharing: true,
    select: (s) => ({
      show_connection_logs:
        s.show_connection_logs ?? UNIFIED_LOGS_BOOLEAN_OPTION_DEFAULTS.show_connection_logs,
      edge_auth: s.edge_auth ?? UNIFIED_LOGS_BOOLEAN_OPTION_DEFAULTS.edge_auth,
      edge_storage: s.edge_storage ?? UNIFIED_LOGS_BOOLEAN_OPTION_DEFAULTS.edge_storage,
      edge_postgrest: s.edge_postgrest ?? UNIFIED_LOGS_BOOLEAN_OPTION_DEFAULTS.edge_postgrest,
    }),
  })
  const updateSearch = useUpdateSearch('/project/$ref/logs/')

  const getBooleanParam = useCallback(
    (key: string) => (key in options ? options[key as UnifiedLogsBooleanOptionKey] : false),
    [options]
  )

  const setBooleanParam = useCallback(
    (key: string, val: boolean) => {
      if (key in UNIFIED_LOGS_BOOLEAN_OPTION_DEFAULTS) {
        void updateSearch({ [key as UnifiedLogsBooleanOptionKey]: val })
      }
    },
    [updateSearch]
  )

  return useMemo(() => ({ getBooleanParam, setBooleanParam }), [getBooleanParam, setBooleanParam])
}

export const useFilterSearchSync = ({
  applyFilterSearch,
  columnFilters,
  enabled,
}: {
  applyFilterSearch: () => void
  columnFilters: ColumnFiltersState
  enabled: boolean
}) => {
  const debouncedApplyFilterSearch = useDebounce(applyFilterSearch, 250)

  useEffect(() => {
    if (!enabled) return

    debouncedApplyFilterSearch()
    return () => debouncedApplyFilterSearch.cancel()
  }, [columnFilters, debouncedApplyFilterSearch, enabled])
}

const DEFAULT_COLUMN_VISIBILITY: VisibilityState = { uuid: false }

export const useLogsTableColumns = (viewKey?: string) => {
  const keyPrefix = viewKey ? `${viewKey}-` : ''
  const [columnVisibility, setColumnVisibility] = useLocalStorageQuery<VisibilityState>(
    `${keyPrefix}data-table-visibility`,
    DEFAULT_COLUMN_VISIBILITY
  )
  const [columnOrder, setColumnOrder] = useLocalStorageQuery<string[]>(
    `${keyPrefix}data-table-column-order`,
    []
  )

  return { columnVisibility, setColumnVisibility, columnOrder, setColumnOrder }
}

export const useResetFocus = () => {
  useShortcut(SHORTCUT_IDS.UNIFIED_LOGS_RESET_FOCUS, () => {
    // FIXME: some dedicated div[tabindex="0"] do not auto-unblur (e.g. the DataTableFilterResetButton)
    // REMINDER: we cannot just document.activeElement?.blur(); as the next tab will focus the next element in line,
    // which is not what we want. We want to reset entirely.
    document.body.setAttribute('tabindex', '0')
    document.body.focus()
    document.body.removeAttribute('tabindex')
  })
}

export const useLiveMode = <TData extends { date: Date }>(data: TData[]) => {
  const live = useSearch({
    strict: false,
    select: (s) => Boolean(s.live),
  })
  // REMINDER: used to capture the live mode on timestamp
  const liveTimestamp = useRef<number | undefined>(live ? new Date().getTime() : undefined)

  useEffect(() => {
    if (live) liveTimestamp.current = new Date().getTime()
    else liveTimestamp.current = undefined
  }, [live])

  const anchorRow = useMemo(() => {
    if (!live) return undefined

    const item = data.find((item) => {
      // return first item that is there if not liveTimestamp
      if (!liveTimestamp.current) return true
      // return first item that is after the liveTimestamp
      if (item.date.getTime() > liveTimestamp.current) return false
      return true
      // return first item if no liveTimestamp
    })

    return item
  }, [live, data])

  return { row: anchorRow, timestamp: liveTimestamp.current }
}
