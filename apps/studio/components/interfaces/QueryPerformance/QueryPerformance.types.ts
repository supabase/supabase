import type { SafeSqlFragment } from '@supabase/pg-meta'

import type { NumericFilter } from '../Reports/v2/ReportsNumericFilter'
import type {
  QUERY_PERFORMANCE_SORT_COLUMNS,
  QUERY_PERFORMANCE_SORT_ORDERS,
  QUERY_SOURCE_VALUES,
} from './QueryPerformance.constants'
import { GetIndexAdvisorResultResponse } from '@/data/database/retrieve-index-advisor-result-query'

export interface QueryPerformanceRow {
  query: SafeSqlFragment
  prop_total_time: number
  total_time: number
  calls: number
  max_time: number
  mean_time: number
  min_time: number
  rows_read: number
  p95_time?: number
  cache_hit_rate: number
  rolname?: string
  application_name?: string
  index_advisor_result?: GetIndexAdvisorResultResponse | null
  _total_cache_hits?: number
  _total_cache_misses?: number
  _count?: number
  first_seen?: string
}

export type QueryPerformancePreset =
  | 'mostFrequentlyInvoked'
  | 'mostTimeConsuming'
  | 'slowestExecutionTime'
  | 'queryHitRate'
  | 'unified'
  | 'slowQueriesCount'
  | 'queryMetrics'

export type QueryPerformanceSortColumn = (typeof QUERY_PERFORMANCE_SORT_COLUMNS)[number]
export type QueryPerformanceSortOrder = (typeof QUERY_PERFORMANCE_SORT_ORDERS)[number]

export type QueryPerformanceSort = {
  column: QueryPerformanceSortColumn
  order: QueryPerformanceSortOrder
}

export type QuerySource = (typeof QUERY_SOURCE_VALUES)[number]

export interface ClassifiedQuery extends QueryPerformanceRow {
  issueType: 'error' | 'index' | 'slow' | null
  hint: string
  queryType: string | null
}

export type QueryPerformanceSQLParams = {
  preset: QueryPerformancePreset
  orderBy?: QueryPerformanceSort
  searchQuery?: string
  roles?: string[]
  sources?: QuerySource[]
  callsFilter?: NumericFilter
  totalTimeFilter?: NumericFilter
  runIndexAdvisor?: boolean
  filterIndexAdvisor?: boolean
  page?: number
  pageSize?: number
}
