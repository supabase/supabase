import { type TimeRange } from '@/data/content/notebooks/notebook-schema'
import { DEFAULT_LOG_TIME_RANGE } from '@/data/query-sources/query-source-registry'
import { isoDateTimeString } from '@/lib/iso-datetime'

const toIsoDateTimeString = (value: Date | string | undefined) => {
  if (value === undefined || value === '') return null
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return null
  return isoDateTimeString(date.toISOString())
}

/**
 * A logs window from the start/end values a page already has (dates, or ISO strings from the
 * URL). Callers often hold empty strings for "no range", which fall back to the editors'
 * default window instead of failing.
 */
export const toLogsTimeRange = (from?: Date | string, to?: Date | string): TimeRange => {
  const start = toIsoDateTimeString(from)
  const end = toIsoDateTimeString(to)
  if (start === null || end === null) return DEFAULT_LOG_TIME_RANGE

  return { _tag: 'absolute_time_range', start, end }
}
