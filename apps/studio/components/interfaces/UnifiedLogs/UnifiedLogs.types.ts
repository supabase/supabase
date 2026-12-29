import type { z } from 'zod'

import type { UnifiedLogsDecodedSearch, UnifiedLogsSearchPatch } from './UnifiedLogs.constants'
import { querySearchParamsSchema, unifiedLogsScopeSchema } from './UnifiedLogs.schema'

export type PageParam = { cursor: number; direction: 'next' | 'prev' } | undefined

export type SearchParamsType = UnifiedLogsDecodedSearch
export type UnifiedLogsSearchUpdate = UnifiedLogsSearchPatch
export type UnifiedLogsScope = z.infer<typeof unifiedLogsScopeSchema>
export type QuerySearchParamsType = z.infer<typeof querySearchParamsSchema>
