import type { inferParserType } from 'nuqs'
import type { z } from 'zod'

import { SEARCH_PARAMS_PARSER } from './UnifiedLogs.constants'
import { querySearchParamsSchema, unifiedLogsScopeSchema } from './UnifiedLogs.schema'

export type PageParam = { cursor: number; direction: 'next' | 'prev' } | undefined

export type SearchParamsType = inferParserType<typeof SEARCH_PARAMS_PARSER>
export type UnifiedLogsScope = z.infer<typeof unifiedLogsScopeSchema>
export type QuerySearchParamsType = z.infer<typeof querySearchParamsSchema>
