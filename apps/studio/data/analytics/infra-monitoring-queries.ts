import type { UseQueryResult } from '@tanstack/react-query'
import dayjs from 'dayjs'
import { useMemo } from 'react'

import type { AnalyticsData, AnalyticsInterval, DataPoint } from './constants'
import type {
  InfraMonitoringAttribute,
  InfraMonitoringMultiResponse,
} from './infra-monitoring-query'
import {
  InfraMonitoringError,
  InfraMonitoringMultiData,
  useInfraMonitoringAttributesQuery,
} from './infra-monitoring-query'

// TODO(raulb): Remove isMultiResponse type guard once API always returns multi-attribute format.
/**
 * Type guard to check if response is the multi-attribute format.
 * Multi-format has `series` property, single-format has metadata directly on response.
 */
function isMultiResponse(
  response: InfraMonitoringMultiData
): response is InfraMonitoringMultiResponse {
  return 'series' in response
}

const DEFAULT_DATE_FORMAT = 'HH:mm DD MMM'

type InfraQueryResult = Pick<
  UseQueryResult<AnalyticsData, InfraMonitoringError>,
  'data' | 'error' | 'isError' | 'isFetching' | 'isLoading' | 'status'
>

export function useInfraMonitoringQueries(
  attributes: InfraMonitoringAttribute[],
  ref: string | string[] | undefined,
  startDate: string,
  endDate: string,
  interval: AnalyticsInterval,
  databaseIdentifier: string | undefined,
  data: unknown,
  isVisible: boolean,
  preserveMissingAttribute?: string
) {
  const shouldFetch = data === undefined && isVisible
  const hasAttributes = attributes.length > 0

  const query = useInfraMonitoringAttributesQuery(
    {
      projectRef: ref as string,
      attributes,
      startDate,
      endDate,
      interval,
      databaseIdentifier,
    },
    {
      enabled: shouldFetch && hasAttributes,
    }
  )

  // Chart configs rebuild the attribute array on each render.
  const attributeKey = attributes.join(',')
  const seriesByAttribute = useMemo(() => {
    if (!query.data || !attributeKey) return undefined
    return mapResponseToAnalyticsData(
      query.data,
      attributeKey.split(',') as InfraMonitoringAttribute[],
      null,
      preserveMissingAttribute,
      { shareRows: true }
    )
  }, [query.data, attributeKey, preserveMissingAttribute])

  if (!hasAttributes) {
    return []
  }

  return attributes.map<InfraQueryResult>((attribute) => {
    const metricError =
      query.data && 'errors' in query.data ? query.data.errors?.[attribute] : undefined
    return {
      data: seriesByAttribute?.[attribute],
      error: query.error ?? metricError ?? null,
      isError: query.isError || !!metricError,
      isFetching: query.isFetching,
      isLoading: query.isLoading,
      status: metricError ? 'error' : query.status,
    }
  })
}

function shouldPreserveMissingAttribute(attribute: string, preserveMissingAttribute?: string) {
  return attribute === 'ram_commit_limit' || attribute === preserveMissingAttribute
}

export const aggregate1MinTo2Min = (
  dataPoints: DataPoint[],
  preserveMissingAttribute?: string,
  dateFormat: string | null = DEFAULT_DATE_FORMAT
): DataPoint[] => {
  const buckets = new Map<number, DataPoint[]>()
  const valueKeys = new Set<string>()
  for (const point of dataPoints) {
    const start = Math.floor(dayjs(point.period_start).valueOf() / 120_000) * 120_000
    const bucket = buckets.get(start)
    if (bucket) bucket.push(point)
    else buckets.set(start, [point])

    for (const key of Object.keys(point)) {
      if (
        key !== 'period_start' &&
        key !== 'periodStartFormatted' &&
        typeof point[key] === 'number'
      ) {
        valueKeys.add(key)
      }
    }
  }

  return Array.from(buckets)
    .sort(([a], [b]) => a - b)
    .map(([start, points]) => {
      const row: DataPoint = { period_start: new Date(start).toISOString() }
      if (dateFormat !== null) row.periodStartFormatted = dayjs(start).format(dateFormat)
      for (const key of valueKeys) {
        let sum = 0
        let count = 0
        for (const point of points) {
          const value = point[key]
          if (typeof value !== 'number') continue
          sum += value
          count++
        }
        if (count < points.length && shouldPreserveMissingAttribute(key, preserveMissingAttribute))
          continue
        row[key] = count ? sum / count : sum
      }
      return row
    })
}

export function mapResponseToAnalyticsData(
  response: InfraMonitoringMultiData,
  attributes: InfraMonitoringAttribute[],
  dateFormat: string | null = DEFAULT_DATE_FORMAT,
  preserveMissingAttribute?: string,
  { shareRows = false } = {}
): Record<string, AnalyticsData> {
  const needs2MinAggregation = (response as { _originalInterval?: '2m' })._originalInterval === '2m'

  const multi = isMultiResponse(response)
  const metrics = multi
    ? attributes.filter((key) => response.series?.[key])
    : attributes.slice(0, 1)
  if (!metrics.length) return {}

  // All metrics share timestamps. Bucket and format each row once before splitting series.
  const rows = response.data.map(({ period_start }, index) => {
    const row: DataPoint = { period_start }
    if (!needs2MinAggregation && dateFormat !== null) {
      row.periodStartFormatted = dayjs(period_start).format(dateFormat)
    }
    const values = multi ? response.data[index].values : response.data[index]
    for (const key of metrics) {
      const value = values?.[key]
      const numeric = Number(value ?? 0)
      if (
        shouldPreserveMissingAttribute(key, preserveMissingAttribute) &&
        (value == null || !Number.isFinite(numeric))
      )
        continue
      row[key] = numeric
    }
    return row
  })
  const points = needs2MinAggregation
    ? aggregate1MinTo2Min(rows, preserveMissingAttribute, dateFormat)
    : rows

  return metrics.reduce<Record<string, AnalyticsData>>((acc, key) => {
    const { format, total, yAxisLimit } = multi ? response.series[key] : response
    const data =
      shareRows || metrics.length === 1
        ? points
        : points.map((row) => {
            const point: DataPoint = { period_start: row.period_start }
            if (row.periodStartFormatted !== undefined)
              point.periodStartFormatted = row.periodStartFormatted
            if (key in row) point[key] = row[key]
            return point
          })
    acc[key] = { data, format, total, yAxisLimit }
    return acc
  }, {})
}
