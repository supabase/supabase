import { safeSql, type SafeSqlFragment } from '@supabase/pg-meta'
import { useMemo } from 'react'

import useDbQuery from '@/hooks/analytics/useDbQuery'

export function buildSlowQueriesCountSql(): SafeSqlFragment {
  // A SQL CASE resolves the function even when the extension is missing. PL/pgSQL
  // defers that lookup, and pg-meta runs the block and SELECT in one transaction.
  return safeSql`
    -- observability-slow-queries-count
    SET LOCAL search_path TO extensions, public;

    DO $$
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

    SELECT pg_catalog.current_setting('supabase.studio_slow_queries_count')::int AS slow_queries_count;
  `
}

export const useSlowQueriesCount = (_projectRef?: string, refreshKey: number = 0) => {
  // refreshKey is used in useMemo to force recomputation when refresh is triggered
  const sql = useMemo(
    () => buildSlowQueriesCountSql(),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [refreshKey]
  )

  const { data, isLoading, error } = useDbQuery({
    sql,
    sqlOrigin: 'studio',
    queryName: 'slow-queries-count',
  })

  const slowQueriesCount = useMemo(() => {
    if (!data || !Array.isArray(data) || data.length === 0) {
      return 0
    }
    return data[0]?.slow_queries_count ?? 0
  }, [data])

  return {
    slowQueriesCount,
    isLoading,
    error,
  }
}
