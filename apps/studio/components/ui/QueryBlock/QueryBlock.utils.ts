import { getNiceTickValues } from 'recharts-scale'

export const checkHasNonPositiveValues = (
  data: readonly Record<string, unknown>[],
  key: string
): boolean => data.some((row) => (row[key] as number) <= 0)

export const formatYAxisTick = (value: number): string => {
  const magnitude = Math.abs(value)
  if (magnitude >= 1_000_000) {
    const n = value / 1_000_000
    return `${Number.isInteger(n) ? n : n.toFixed(1)}M`
  }
  if (magnitude >= 1_000) {
    const n = value / 1_000
    return `${Number.isInteger(n) ? n : n.toFixed(1)}K`
  }
  if (magnitude > 0 && magnitude < 0.01) {
    // Two fixed decimal places can turn an entire axis into zeroes.
    const rounded = Number(value.toPrecision(2))
    if (Math.abs(rounded) < 0.0001) {
      return rounded.toExponential()
    }
    return rounded.toString()
  }
  if (magnitude < 1) {
    return parseFloat(value.toFixed(2)).toString()
  }
  if (!Number.isInteger(value)) {
    return parseFloat(value.toFixed(1)).toString()
  }
  return String(value)
}

export const computeYAxisWidth = (
  data: readonly Record<string, unknown>[],
  keys: string | readonly string[],
  {
    isLogScale = false,
    isPercentage = false,
  }: { isLogScale?: boolean; isPercentage?: boolean } = {}
): number => {
  if (isLogScale) return 52
  if (isPercentage) return Math.max(36, (3 + 1) * 8) // max tick is "100"

  const seriesKeys = typeof keys === 'string' ? [keys] : keys
  let min = 0
  let max = -Infinity
  let longest = 0
  for (const row of data) {
    for (const key of seriesKeys) {
      const value = Number(row[key])
      if (!Number.isFinite(value)) continue

      min = Math.min(min, value)
      max = Math.max(max, value)
      longest = Math.max(longest, formatYAxisTick(value).length)
    }
  }

  // Match Recharts' default [0, 'auto'] domain and five ticks, including labels between rows.
  const tickCount = 5
  const step = (max - min) / (tickCount - 1)
  // Equal bounds have their own ticks, but an underflowing step would cause division by zero.
  if (min === max || (Number.isFinite(step) && step > 0)) {
    for (const tick of getNiceTickValues([min, max], tickCount)) {
      longest = Math.max(longest, formatYAxisTick(tick).length)
    }
  }

  return Math.max(36, (longest + 1) * 8)
}

export const formatLogTick = (value: number): string => {
  if (value >= 1_000_000)
    return `${(value / 1_000_000).toLocaleString(undefined, { maximumFractionDigits: 1 })}M`
  if (value >= 1_000)
    return `${(value / 1_000).toLocaleString(undefined, { maximumFractionDigits: 1 })}k`
  return value.toLocaleString()
}

export const getCumulativeResults = (
  results: { rows: readonly any[] },
  config: { yKey: string | string[] }
) => {
  if (!results?.rows?.length) {
    return []
  }

  const yKeys = Array.isArray(config.yKey) ? config.yKey : [config.yKey]

  const cumulativeResults = results.rows.reduce((acc, row) => {
    const prev = acc[acc.length - 1] || {}
    const next = { ...row }
    yKeys.forEach((yKey) => {
      // Coerce to Number before adding: Postgres returns `bigint`, `numeric`,
      // `money` and `count(*)` columns as strings, so a bare `+` would
      // concatenate (e.g. "10" + "20" -> "1020") instead of summing.
      next[yKey] = (Number(prev[yKey]) || 0) + (Number(row[yKey]) || 0)
    })
    return [...acc, next]
  }, [])

  return cumulativeResults
}
