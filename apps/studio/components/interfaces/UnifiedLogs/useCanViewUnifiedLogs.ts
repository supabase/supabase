import { useCallback } from 'react'

import { BIGQUERY_LOG_TYPES } from './UnifiedLogs.constants'
import type { UnifiedLogType } from './UnifiedLogs.utils'
import { useUnifiedLogsBackend } from '@/data/logs/unified-logs-infinite-query'
import { IS_PLATFORM } from '@/lib/constants'

export function useCanViewUnifiedLogs() {
  const useOtel = useUnifiedLogsBackend()
  return useCallback(
    (type: UnifiedLogType) => IS_PLATFORM && (useOtel || BIGQUERY_LOG_TYPES.includes(type)),
    [useOtel]
  )
}
