import { type TimeRange } from '@/data/content/notebooks/notebook-schema'
import { DEFAULT_LOG_TIME_RANGE } from '@/data/query-sources/query-source-registry'
import { isoDateTimeString } from '@/lib/iso-datetime'

const toIsoDateTimeString = (value: Date | string | undefined) => {
  if (value === undefined || value === '') return null
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return null
  return isoDateTimeString(date.toISOString())
}

export const toLogsTimeRange = (from?: Date | string, to?: Date | string): TimeRange => {
  const start = toIsoDateTimeString(from)
  const end = toIsoDateTimeString(to)
  if (start === null || end === null || start >= end) return DEFAULT_LOG_TIME_RANGE

  return { _tag: 'absolute_time_range', start, end }
}
