import { useEffect, useEffectEvent, useRef } from 'react'

import { filtersToUrlParams, formatFilterURLParams } from '../SupabaseGrid.utils'
import type { Filter } from '../types'
import { useTableEditorFiltersSort } from '@/hooks/misc/useTableEditorFiltersSort'
import { parseSearch } from '@/lib/router-search-params'
import { useTableEditorTableStateSnapshot } from '@/state/table-editor-table'

const getUrlTableId = (path: string) => path.match(/\/editor\/(\d+)\/?$/)?.[1]

const toUrlFilters = (filters: readonly Filter[]) =>
  filtersToUrlParams(
    filters.filter(({ value }) => value !== '' && value !== null && value !== undefined)
  )

/**
 * Hook to initialize filters from URL on mount.
 * This runs once when the component mounts to handle bookmarked/filtered URLs.
 * After initialization, snap.filters is the source of truth.
 */
export function useInitializeFiltersFromUrl() {
  const snap = useTableEditorTableStateSnapshot()
  const { filters: urlFilters } = useTableEditorFiltersSort()

  const initializeFilters = useEffectEvent(() => {
    const parsedFilters = formatFilterURLParams(urlFilters)
    if (parsedFilters.length > 0) {
      snap.setFilters(parsedFilters)
    }
  })

  useEffect(() => {
    initializeFilters()
  }, [])
}

/**
 * Hook to keep filters in snap state and URL params in sync.
 * snap state → URL is debounced by 500ms to avoid excessive URL updates.
 * URL → snap state covers URL changes that don't remount the grid (e.g. Back/Forward within the
 * same table). The URL wins over a pending state → URL update since it reflects the user's latest
 * navigation: a filter applied less than 500ms before Back/Forward is intentionally discarded rather
 * than pushed over the entry the user navigated to.
 */
export function useSyncFiltersToUrl() {
  const snap = useTableEditorTableStateSnapshot()
  const { path, filters: urlFilters, setParams } = useTableEditorFiltersSort()
  const timeoutRef = useRef<NodeJS.Timeout | null>(null)
  const previousFiltersRef = useRef<string>('')

  const urlFiltersKey = JSON.stringify(urlFilters)
  // Under TanStack the URL moves to the next table before this grid unmounts.
  const isOwnTableUrl = getUrlTableId(path) === String(snap.originalTable.id)
  const lastUrlFiltersKeyRef = useRef(urlFiltersKey)
  const pushedUrlFiltersKeyRef = useRef<string | null>(null)

  // Back/Forward cancels a pending push outright and re-adopts the destination's filters, even if
  // its `filter` param matches the previous entry (e.g. only the sort differs). Other URL changes
  // (e.g. a sort) must not drop an in-flight filter edit. The browser URL is already updated when
  // `popstate` fires, so this doesn't depend on whether the router's own listener runs first.
  const handleHistoryNavigation = useEffectEvent(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current)
      timeoutRef.current = null
    }
    pushedUrlFiltersKeyRef.current = null
    if (getUrlTableId(window.location.pathname) !== String(snap.originalTable.id)) return

    const rawFilter = parseSearch(window.location.search).filter
    const filters =
      rawFilter === undefined ? [] : Array.isArray(rawFilter) ? rawFilter : [rawFilter]
    const filtersKey = JSON.stringify(filters)
    lastUrlFiltersKeyRef.current = filtersKey
    if (filtersKey !== JSON.stringify(toUrlFilters(snap.filters))) {
      snap.setFilters(formatFilterURLParams(filters))
    }
  })

  useEffect(() => {
    const handlePopState = () => handleHistoryNavigation()
    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  const syncFiltersFromUrl = useEffectEvent(() => {
    if (!isOwnTableUrl || urlFiltersKey === lastUrlFiltersKeyRef.current) return
    lastUrlFiltersKeyRef.current = urlFiltersKey

    // Our own debounced push arriving, or a URL that already matches state
    const isOwnPush = urlFiltersKey === pushedUrlFiltersKeyRef.current
    pushedUrlFiltersKeyRef.current = null
    if (isOwnPush || urlFiltersKey === JSON.stringify(toUrlFilters(snap.filters))) return

    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current)
      timeoutRef.current = null
    }
    snap.setFilters(formatFilterURLParams(urlFilters))
  })

  useEffect(() => {
    syncFiltersFromUrl()
  }, [urlFiltersKey, isOwnTableUrl])

  // An Effect Event so URL changes (new `setParams`) don't cancel a pending push.
  const pushFiltersToUrl = useEffectEvent((filter: string[]) => {
    setParams((prev) => ({ ...prev, filter }))
  })

  useEffect(() => {
    // Serialize filters for comparison
    const currentFiltersStr = JSON.stringify(snap.filters)

    // Only proceed if filters have actually changed
    if (currentFiltersStr === previousFiltersRef.current) {
      return
    }

    previousFiltersRef.current = currentFiltersStr

    // Clear any existing timeout
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current)
    }

    // The URL already reflects these filters (e.g. they were just read from it)
    const nextUrlFilters = toUrlFilters(snap.filters)
    const nextUrlFiltersKey = JSON.stringify(nextUrlFilters)
    if (nextUrlFiltersKey === lastUrlFiltersKeyRef.current) return

    // Debounce URL updates by 500ms
    timeoutRef.current = setTimeout(() => {
      pushedUrlFiltersKeyRef.current = nextUrlFiltersKey
      pushFiltersToUrl(nextUrlFilters)
    }, 500)
    // No cleanup here: a re-run with identical filters (e.g. the filter bar re-applying them on
    // blur) must not cancel the pending push. Real changes clear it above.
  }, [snap.filters])

  // Cancel on unmount so a previous table's pending push can't land on the next table's URL.
  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current)
    }
  }, [])
}
