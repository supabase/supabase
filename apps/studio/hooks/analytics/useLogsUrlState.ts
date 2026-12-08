import { useSearch } from '@tanstack/react-router'
import { useCallback, useMemo } from 'react'
import { z } from 'zod'

import type { Filters } from '@/components/interfaces/Settings/Logs/Logs.types'
import { useUpdateSearch } from '@/hooks/misc/useUpdateSearch'
import { searchJsonObject, searchString } from '@/lib/search-params'

const legacyLogsFiltersField = searchJsonObject(z.record(z.unknown()))

export const legacyLogsSearchShape = {
  s: searchString(),
  its: searchString(),
  ite: searchString(),
  log: searchString(),
  f: legacyLogsFiltersField,
  iso_timestamp_start: searchString(),
  iso_timestamp_end: searchString(),
}

export const legacyLogsSearchSchema = z.object(legacyLogsSearchShape)

export const legacyLogsReplicaSearchSchema = z.object({
  ...legacyLogsSearchShape,
  db: searchString(),
})

const EMPTY_FILTERS: Filters = {}

function readFilters(value: unknown): Filters {
  if (!value) return EMPTY_FILTERS
  if (typeof value === 'object' && !Array.isArray(value)) return value as Filters
  return (legacyLogsFiltersField.parse(value) as Filters | undefined) ?? EMPTY_FILTERS
}

function normalizeFilters(value: Filters | undefined): Filters | undefined {
  if (!value) return undefined
  const entries = Object.entries(value).filter(([, v]) => v !== undefined)
  return entries.length > 0 ? (Object.fromEntries(entries) as Filters) : undefined
}

export function useLogsUrlState() {
  const { search, timestampStart, timestampEnd, selectedLogId, filters } = useSearch({
    strict: false,
    structuralSharing: true,
    select: (s) => ({
      search: s.s ?? '',
      timestampStart: s.its ?? '',
      timestampEnd: s.ite ?? '',
      selectedLogId: s.log || null,
      filters: readFilters(s.f),
    }),
  })
  const updateSearch = useUpdateSearch()

  const setSearch = useCallback(
    (value: string) => {
      void updateSearch({ s: value || undefined })
    },
    [updateSearch]
  )

  const setTimeRange = useCallback(
    (start: string, end: string) => {
      void updateSearch({
        its: start || undefined,
        ite: end || undefined,
      })
    },
    [updateSearch]
  )

  const setSelectedLogId = useCallback(
    (value: string | null) => {
      void updateSearch({ log: value || undefined })
    },
    [updateSearch]
  )

  const setFilters = useCallback(
    (value: Filters) => {
      void updateSearch({ f: normalizeFilters(value) })
    },
    [updateSearch]
  )

  const updateFilter = useCallback(
    (key: string, value: Filters[string]) => {
      void updateSearch((prev) => ({
        ...prev,
        f: normalizeFilters({ ...readFilters(prev.f), [key]: value }),
      }))
    },
    [updateSearch]
  )

  const reset = useCallback(() => {
    void updateSearch({
      s: undefined,
      its: undefined,
      ite: undefined,
      log: undefined,
      f: undefined,
    })
  }, [updateSearch])

  return useMemo(
    () => ({
      search,
      timestampStart,
      timestampEnd,
      selectedLogId,
      filters,
      setSearch,
      setTimeRange,
      setSelectedLogId,
      setFilters,
      updateFilter,
      reset,
    }),
    [
      search,
      timestampStart,
      timestampEnd,
      selectedLogId,
      filters,
      setSearch,
      setTimeRange,
      setSelectedLogId,
      setFilters,
      updateFilter,
      reset,
    ]
  )
}
