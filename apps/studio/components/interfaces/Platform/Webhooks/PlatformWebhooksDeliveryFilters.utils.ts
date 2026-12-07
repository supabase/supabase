import { PLATFORM_WEBHOOK_EVENT_TYPES } from './PlatformWebhooks.constants'

// The allowed values are lists, not just types, so the URL parsers can reject anything else.
export const DELIVERY_STATUS_FILTER_VALUES = ['success', 'failure', 'pending', 'skipped'] as const
// `no-response` is a delivery that never got an HTTP answer, which the API reports as code 0.
export const DELIVERY_RESPONSE_FILTER_VALUES = ['all', '2xx', '4xx', '5xx', 'no-response'] as const
export const DELIVERY_TIME_RANGE_FILTER_VALUES = ['all', '1h', '24h', '7d'] as const
export const DELIVERY_EVENT_TYPE_FILTER_VALUES = PLATFORM_WEBHOOK_EVENT_TYPES

export type DeliveryStatusFilter = (typeof DELIVERY_STATUS_FILTER_VALUES)[number]
export type DeliveryResponseFilter = (typeof DELIVERY_RESPONSE_FILTER_VALUES)[number]
export type DeliveryTimeRangeFilter = (typeof DELIVERY_TIME_RANGE_FILTER_VALUES)[number]
export type DeliveryEventTypeFilter = (typeof DELIVERY_EVENT_TYPE_FILTER_VALUES)[number]

// Status and event type can hold several values, so an empty list means "no filter". Response and
// time range hold a single choice, with `all` meaning "no filter".
export interface DeliveryFilters {
  status: DeliveryStatusFilter[]
  response: DeliveryResponseFilter
  timeRange: DeliveryTimeRangeFilter
  eventType: DeliveryEventTypeFilter[]
}

export const DEFAULT_DELIVERY_FILTERS: DeliveryFilters = {
  status: [],
  response: 'all',
  timeRange: 'all',
  eventType: [],
}

export const DELIVERY_STATUS_OPTIONS: { value: DeliveryStatusFilter; label: string }[] = [
  { value: 'success', label: 'Success' },
  { value: 'failure', label: 'Failure' },
  { value: 'pending', label: 'Pending' },
  { value: 'skipped', label: 'Skipped' },
]

export const DELIVERY_RESPONSE_OPTIONS: { value: DeliveryResponseFilter; label: string }[] = [
  { value: 'all', label: 'All responses' },
  { value: '2xx', label: '2xx success' },
  { value: '4xx', label: '4xx client error' },
  { value: '5xx', label: '5xx server error' },
  { value: 'no-response', label: 'No response' },
]

export const DELIVERY_TIME_RANGE_OPTIONS: { value: DeliveryTimeRangeFilter; label: string }[] = [
  { value: 'all', label: 'All time' },
  { value: '1h', label: 'Last hour' },
  { value: '24h', label: 'Last 24 hours' },
  { value: '7d', label: 'Last 7 days' },
]

const TIME_RANGE_MS: Record<Exclude<DeliveryTimeRangeFilter, 'all'>, number> = {
  '1h': 60 * 60 * 1000,
  '24h': 24 * 60 * 60 * 1000,
  '7d': 7 * 24 * 60 * 60 * 1000,
}

export const hasActiveDeliveryFilters = (filters: DeliveryFilters) =>
  filters.status.length > 0 ||
  filters.response !== 'all' ||
  filters.timeRange !== 'all' ||
  filters.eventType.length > 0

/**
 * Turns the response dropdown into the operand of the API's `filter[response_code]`. The API accepts
 * `eq(n)`, `neq(n)`, `in(a,b)`, `lt/lte/gt/gte(n)`, and `and(...)` / `or(...)` of those.
 */
const toResponseCodeFilter = (response: DeliveryResponseFilter): string | undefined => {
  switch (response) {
    case 'all':
      return undefined
    case '2xx':
      return 'and(gte(200),lt(300))'
    case '4xx':
      return 'and(gte(400),lt(500))'
    case '5xx':
      return 'and(gte(500),lt(600))'
    case 'no-response':
      return 'eq(0)'
  }
}

/**
 * The time range is stored as a label like `1h` and only turned into a timestamp here, when the
 * request is built. Otherwise "last hour" would stay fixed to the moment the user picked it while
 * Live keeps refreshing.
 */
const toAttemptTimestampFilter = (timeRange: DeliveryTimeRangeFilter, now: Date) => {
  if (timeRange === 'all') return undefined
  const since = new Date(now.getTime() - TIME_RANGE_MS[timeRange])
  return `gte(${since.toISOString()})`
}

/**
 * One picked value is sent as `eq(a)` and several as `in(a,b)`. Nothing picked sends no filter.
 */
const toInFilter = (values: readonly string[]) => {
  if (values.length === 0) return undefined
  if (values.length === 1) return `eq(${values[0]})`
  return `in(${values.join(',')})`
}

/**
 * The `filter[...]` values sent to the deliveries endpoint. A filter left on "all", or with nothing
 * picked, is omitted instead of sent, so an unfiltered table makes the same request as before.
 */
export const buildDeliveryFilterParams = (filters: DeliveryFilters, now = new Date()) => ({
  status: toInFilter(filters.status),
  response_code: toResponseCodeFilter(filters.response),
  attempt_timestamp: toAttemptTimestampFilter(filters.timeRange, now),
  'event.type': toInFilter(filters.eventType),
})
