import { useMemo } from 'react'

import { fillTimeseries } from '@/components/interfaces/Settings/Logs/Logs.utils'
import type { Datum } from '@/components/ui/Charts/Charts.types'

export type FillTimeseriesOptions<T extends Datum = Datum> = {
  /** The timeseries data to fill gaps in */
  data: T[]
  /** The key in each data object that contains the timestamp */
  timestampKey: string
  /** The key(s) to fill with default values when gaps exist */
  valueKey: string | string[]
  /** Default value for gaps. Null leaves measurements absent. */
  defaultValue: number | null
  /** Start of the time range (ISO string) */
  startDate?: string
  /** End of the time range (ISO string) */
  endDate?: string
  /** Maximum input points to fill; bounded intervals have no threshold by default. */
  minPointsToFill?: number
  /** Optional interval specification (e.g., '5m', '1h') */
  interval?: string
}

export type FillTimeseriesResult<T extends Datum = Datum> = {
  data: T[]
  error: Error | null
  isError: boolean
}

/**
 * Sorts timeseries data by timestamp in ascending order
 * Returns a new sorted array without mutating the input
 */
export function sortByTimestamp<T extends Datum>(data: T[], timestampKey: string): T[] {
  return [...data].sort((a, b) => {
    return (
      new Date(a[timestampKey] as string).getTime() - new Date(b[timestampKey] as string).getTime()
    )
  })
}

/**
 * Validates that the data has a valid timestamp key
 */
export function hasValidTimestamp<T extends Datum>(data: T[], timestampKey: string): boolean {
  return Boolean(data[0]?.[timestampKey])
}

/**
 * Convenience hook for memoized filling of timeseries data.
 *
 * Fills gaps in timeseries data and sorts results by timestamp.
 *
 * @example
 * ```ts
 * const { data, error, isError } = useFillTimeseriesSorted({
 *   data: chartData,
 *   timestampKey: 'timestamp',
 *   valueKey: 'count',
 *   defaultValue: 0,
 *   startDate: startIso,
 *   endDate: endIso
 * })
 * ```
 */
export const useFillTimeseriesSorted = <T extends Datum = Datum>(
  options: FillTimeseriesOptions<T>
): FillTimeseriesResult<T> => {
  return useMemo(() => {
    return fillTimeseriesSorted(options)
  }, [
    JSON.stringify(options.data),
    options.timestampKey,
    JSON.stringify(options.valueKey),
    options.defaultValue,
    options.startDate,
    options.endDate,
    options.minPointsToFill,
    options.interval,
  ])
}

export const fillTimeseriesSorted = <T extends Datum = Datum>(
  options: FillTimeseriesOptions<T>
): FillTimeseriesResult<T> => {
  const {
    data,
    timestampKey,
    valueKey,
    defaultValue,
    startDate,
    endDate,
    minPointsToFill,
    interval,
  } = options
  const hasBoundedInterval = Boolean(
    startDate && endDate && /^[1-9]\d*(m|h|d|s)$/.test(interval ?? '')
  )

  if (!hasValidTimestamp(data, timestampKey) && !(data.length === 0 && hasBoundedInterval)) {
    return {
      data,
      error: null,
      isError: false,
    }
  }

  try {
    const filled = fillTimeseries(
      data,
      timestampKey,
      valueKey,
      defaultValue,
      startDate,
      endDate,
      minPointsToFill ?? (hasBoundedInterval ? Infinity : 20),
      interval
    ) as T[]

    const sorted = sortByTimestamp(filled, timestampKey)

    return {
      data: sorted,
      error: null,
      isError: false,
    }
  } catch (error: unknown) {
    return {
      data: [],
      error: error instanceof Error ? error : new Error(String(error)),
      isError: true,
    }
  }
}
