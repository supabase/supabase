import { createLoader } from 'nuqs'
import { describe, expect, it } from 'vitest'

import { getLegacyLogsRedirect } from './LegacyLogsNavigation.utils'
import { SEARCH_PARAMS_PARSER } from './UnifiedLogs.constants'
import { getUnifiedLogsQuery } from './UnifiedLogs.queries'
import { createUnifiedLogsSearch } from './UnifiedLogs.utils'
import { stringifySearch } from '@/lib/router-search-params'

describe('legacy service logs', () => {
  it.each(['cron-logs', 'pgcron-logs'])(
    'keeps the pg_cron OR group through the URL for %s',
    (page) => {
      const search = getLegacyLogsRedirect(page, '', true)
      const params = createLoader(SEARCH_PARAMS_PARSER)(
        new URLSearchParams(stringifySearch(search!))
      )
      const sql = getUnifiedLogsQuery(createUnifiedLogsSearch(params))
      expect(sql).toContain("source = 'postgres_logs'")
      expect(sql).toMatch(/parsed\.application_name.*'pg_cron'.* OR .*cron job/)
    }
  )

  it.each(['?s=timeout', '?db=replica', '?its=start&ite=end', '?log=id', '?f={"pipeline_id":42}'])(
    'keeps bookmarks with %s on the original page',
    (search) => {
      expect(getLegacyLogsRedirect('postgres-logs', search, true)).toBeNull()
    }
  )

  it.each([
    'pg-upgrade-logs',
    'realtime-logs',
    'pooler-logs',
    'dedicated-pooler-logs',
    'multigres-logs',
    'pgcron-logs',
  ])('keeps %s on the original page only on BigQuery', (page) => {
    expect(getLegacyLogsRedirect(page, '', false)).toBeNull()
    expect(getLegacyLogsRedirect(page, '', true)).not.toBeNull()
  })

  it('migrates a supported service on either backend', () => {
    for (const otel of [false, true]) {
      expect(getLegacyLogsRedirect('edge-functions-logs', '', otel)).toEqual({
        filter: 'log_type:eq:edge function',
      })
    }
  })
})
