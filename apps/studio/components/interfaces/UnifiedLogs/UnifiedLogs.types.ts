import type { ReactNode } from 'react'
import type { z } from 'zod'

import type { UnifiedLogsDecodedSearch, UnifiedLogsSearchPatch } from './UnifiedLogs.constants'
import { querySearchParamsSchema, unifiedLogsScopeSchema } from './UnifiedLogs.schema'

type Percentile = 50 | 75 | 90 | 95 | 99

export type LogsMeta = {
  currentPercentiles: Record<Percentile, number>
}

export type PageParam = { cursor: number; direction: 'next' | 'prev' } | undefined

export type SearchParamsType = UnifiedLogsDecodedSearch
export type UnifiedLogsSearchUpdate = UnifiedLogsSearchPatch
export type UnifiedLogsScope = z.infer<typeof unifiedLogsScopeSchema>
export type QuerySearchParamsType = z.infer<typeof querySearchParamsSchema>

/** ----------------------------------------- */

export type SheetField<TData, TMeta = Record<string, unknown>> = {
  id: keyof TData
  label: string
  // FIXME: rethink that! I dont think we need this as there is no input type
  // REMINDER: readonly if we only want to copy the value (e.g. uuid)
  // TODO: we might have some values that are not in the data but can be computed
  type: 'readonly' | 'input' | 'checkbox' | 'slider' | 'timerange'
  component?: (
    // REMINDER: this is used to pass additional data like the `InfiniteQueryMeta`
    props: TData & {
      metadata?: {
        totalRows: number
        filterRows: number
        totalRowsFetched: number
      } & TMeta
    }
  ) => ReactNode
  condition?: (props: TData) => boolean
  className?: string
  skeletonClassName?: string
}
