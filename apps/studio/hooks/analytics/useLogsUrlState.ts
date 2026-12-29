import { useCallback, useMemo } from 'react'
import { z } from 'zod'

import type { Filters } from '@/components/interfaces/Settings/Logs/Logs.types'
import { createQueryHooks } from '@/hooks/misc/createQueryHooks'
import { searchJsonObject, searchString } from '@/lib/search-params'

const { useQueryStates } = createQueryHooks()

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
  const [params, setParams] = useQueryStates(['s', 'its', 'ite', 'log', 'f'])
  const { s: search = '', its: timestampStart = '', ite: timestampEnd = '' } = params
  const selectedLogId = params.log || null
  const filters = useMemo(() => readFilters(params.f), [params.f])

  const setSearch = useCallback(
    (value: string) => {
      void setParams({ s: value || undefined })
    },
    [setParams]
  )

  const setTimeRange = useCallback(
    (start: string, end: string) => {
      void setParams({
        its: start || undefined,
        ite: end || undefined,
      })
    },
    [setParams]
  )

  const setSelectedLogId = useCallback(
    (value: string | null) => {
      void setParams({ log: value || undefined })
    },
    [setParams]
  )

  const setFilters = useCallback(
    (value: Filters) => {
      void setParams({ f: normalizeFilters(value) })
    },
    [setParams]
  )

  const updateFilter = useCallback(
    (key: string, value: Filters[string]) => {
      void setParams((prev) => ({
        f: normalizeFilters({ ...readFilters(prev.f), [key]: value }),
      }))
    },
    [setParams]
  )

  const reset = useCallback(() => {
    void setParams(null)
  }, [setParams])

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
