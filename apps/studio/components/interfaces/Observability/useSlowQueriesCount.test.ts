import { describe, expect, it } from 'vitest'

import { buildSlowQueriesCountSql } from './useSlowQueriesCount'
import { formatSql } from '@/lib/formatSql'

describe('buildSlowQueriesCountSql', () => {
  it('skips statement text when counting slow queries and returns zero without the extension', () => {
    expect(formatSql(buildSlowQueriesCountSql())).toMatchInlineSnapshot(`
      "-- observability-slow-queries-count
      set
        LOCAL search_path to extensions,
        public;

      do $$
          DECLARE
            slow_queries_count int;
          BEGIN
            CASE
              WHEN EXISTS (
                SELECT 1 FROM pg_catalog.pg_extension WHERE extname = 'pg_stat_statements'
              ) THEN
                SELECT count(*)::int INTO slow_queries_count
                FROM pg_stat_statements(false)
                WHERE total_exec_time + total_plan_time > 1000;
              ELSE
                slow_queries_count := 0;
            END CASE;
            PERFORM pg_catalog.set_config('supabase.studio_slow_queries_count', slow_queries_count::text, true);
          END $$;

      select
        pg_catalog.current_setting ('supabase.studio_slow_queries_count')::int as slow_queries_count;"
    `)
  })
})
