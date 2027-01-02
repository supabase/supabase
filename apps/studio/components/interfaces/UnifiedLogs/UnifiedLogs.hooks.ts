import { useRouter, useSearch } from '@tanstack/react-router'
import type { ColumnFiltersState, VisibilityState } from '@tanstack/react-table'
import { useDebounce } from 'common'
import { useCallback, useEffect, useMemo, useRef } from 'react'

import {
  decodeUnifiedLogsSearch,
  encodeUnifiedLogsSearchUpdate,
  UNIFIED_LOGS_BOOLEAN_OPTION_DEFAULTS,
  UNIFIED_LOGS_SEARCH_DEFAULTS,
  unifiedLogsSearchSchema,
  type UnifiedLogsBooleanOptionKey,
  type UnifiedLogsRouteSearch,
  type UnifiedLogsSearchPatch,
} from './UnifiedLogs.constants'
import type { SearchParamsType } from './UnifiedLogs.types'
import { createQueryHooks } from '@/hooks/misc/createQueryHooks'
import { useLocalStorageQuery } from '@/hooks/misc/useLocalStorage'
import { SHORTCUT_IDS } from '@/state/shortcuts/registry'
import { useShortcut } from '@/state/shortcuts/useShortcut'

// Project logs and function logs both declare this schema on separate routes.
const { useQueryState, useQueryStates } = createQueryHooks()
const UNIFIED_LOGS_SEARCH_KEYS = unifiedLogsSearchSchema.keyof().options

function isBooleanOption(key: string): key is UnifiedLogsBooleanOptionKey {
  return Object.hasOwn(UNIFIED_LOGS_BOOLEAN_OPTION_DEFAULTS, key)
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
  const [rawSearch, setParams] = useQueryStates(UNIFIED_LOGS_SEARCH_KEYS)
  const search = useMemo(
    () => decodeUnifiedLogsSearch(rawSearch as Partial<UnifiedLogsRouteSearch>),
    [rawSearch]
  )

  const setSearch = useCallback(
    (
      updater: UnifiedLogsSearchPatch | ((prev: SearchParamsType) => UnifiedLogsSearchPatch)
    ): Promise<void> => {
      if (typeof updater === 'function') {
        return setParams((prev) =>
          encodeUnifiedLogsSearchUpdate(
            updater(decodeUnifiedLogsSearch(prev as Partial<UnifiedLogsRouteSearch>))
          )
        )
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

      return setParams(wirePatch)
    },
    [router, setParams]
  )

  return useMemo(() => ({ search, setSearch }), [search, setSearch])
}

export function useUnifiedLogsUserFilter() {
  const [userId, setUserId] = useQueryState('user')
  const user = userId || null
  const setUser = useCallback(
    (value: string | null) => {
      void setUserId(value || null)
    },
    [setUserId]
  )

  return useMemo(() => ({ user, setUser }), [user, setUser])
}

export function useUnifiedLogsViewOptionBooleans() {
  const [options, setOptions] = useQueryStates([
    'show_connection_logs',
    'edge_auth',
    'edge_storage',
    'edge_postgrest',
  ])

  const getBooleanParam = useCallback(
    (key: string) =>
      isBooleanOption(key) ? (options[key] ?? UNIFIED_LOGS_BOOLEAN_OPTION_DEFAULTS[key]) : false,
    [options]
  )

  const setBooleanParam = useCallback(
    (key: string, val: boolean) => {
      if (isBooleanOption(key)) void setOptions({ [key]: val })
    },
    [setOptions]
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
