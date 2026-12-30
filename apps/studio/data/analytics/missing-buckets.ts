import dayjs from 'dayjs'

import type { AnalyticsInterval } from './constants'

const MINUTE_MS = 60 * 1000

const INTERVAL_MS: Record<AnalyticsInterval, number> = {
  '1m': MINUTE_MS,
  '2m': 2 * MINUTE_MS,
  '5m': 5 * MINUTE_MS,
  '10m': 10 * MINUTE_MS,
  '30m': 30 * MINUTE_MS,
  '1h': 60 * MINUTE_MS,
  '1d': 24 * 60 * MINUTE_MS,
}

/** Returns the timestamps between `startDate` and `endDate` for which no bucket was reported. */
export function getMissingBuckets(
  reported: readonly string[],
  {
    startDate,
    endDate,
    interval,
  }: { startDate: string; endDate: string; interval: AnalyticsInterval }
): string[] {
  if (reported.length === 0) return []

  const step = INTERVAL_MS[interval]
  // Align to the reported buckets, as the selected range rarely starts on a bucket boundary.
  const anchor = dayjs.utc(reported[0]).valueOf()
  const reportedBuckets = new Set(
    reported.map((timestamp) => Math.round((dayjs.utc(timestamp).valueOf() - anchor) / step))
  )

  const firstBucket = Math.ceil((dayjs.utc(startDate).valueOf() - anchor) / step)
  const lastBucket = Math.floor((dayjs.utc(endDate).valueOf() - anchor) / step)

  const missing: string[] = []
  for (let bucket = firstBucket; bucket <= lastBucket; bucket++) {
    if (!reportedBuckets.has(bucket)) missing.push(new Date(anchor + bucket * step).toISOString())
  }
  return missing
}
