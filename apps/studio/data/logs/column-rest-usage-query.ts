import { queryOptions } from '@tanstack/react-query'
import dayjs from 'dayjs'
import { z } from 'zod'

import { executeAnalyticsSql } from './execute-analytics-sql'
import { logsKeys } from './keys'
import { logsAllEndpointUrl } from './logs-endpoint'
import { analyticsLiteral, safeSql } from './safe-analytics-sql'

interface ColumnRestUsageVariables {
  projectRef: string
  table: string
  column: string
}

// ClickHouse can serialize UInt64 counts as strings.
const positiveInteger = z
  .union([z.string().regex(/^\d+$/), z.number()])
  .pipe(z.coerce.number().int().positive())
const usageResponse = z.object({
  error: z.null().optional(),
  result: z.array(
    z.object({
      usage_kind: z.enum(['select', 'order', 'both']),
      requests_seen: positiveInteger,
      last_seen: positiveInteger.pipe(z.number().max(4294967295)),
    })
  ),
})

async function getColumnRestUsage(
  { projectRef, table, column }: ColumnRestUsageVariables,
  signal: AbortSignal
) {
  // Extract before decoding so encoded filter values cannot introduce another parameter.
  // Skip complex projections rather than counting a column on an embedded relation.
  const sql = safeSql`-- Table Editor: recent REST usage before a column rename
    WITH
      ${analyticsLiteral(column)} AS old_name,
      log_attributes['request.search'] AS search,
      if(startsWith(search, '?'), search, concat('?', search)) AS query_string,
      decodeURLComponent(extractURLParameter(query_string, 'select')) AS fields,
      decodeURLComponent(extractURLParameter(query_string, 'order')) AS sorting,
      match(fields, '^[a-zA-Z_][a-zA-Z_0-9]*(,[a-zA-Z_][a-zA-Z_0-9]*)*$')
        AND has(splitByChar(',', fields), old_name) AS selected,
      match(sorting, '^[a-zA-Z_0-9.,]+$')
        AND arrayExists(item ->
          splitByChar('.', item)[1] = old_name
          AND match(item, '^[a-zA-Z_][a-zA-Z_0-9]*([.](asc|desc))?([.]nulls(first|last))?$'),
          splitByChar(',', sorting)) AS ordered
    SELECT
      multiIf(selected AND ordered, 'both', selected, 'select', 'order') AS usage_kind,
      count() AS requests_seen,
      toUnixTimestamp(max(timestamp)) AS last_seen
    FROM logs
    WHERE source = 'edge_logs'
      AND log_attributes['request.path'] = ${analyticsLiteral('/rest/v1/' + table)}
      AND log_attributes['request.method'] = 'GET'
      AND toUInt16OrZero(log_attributes['response.status_code']) BETWEEN 200 AND 299
      AND (selected OR ordered)
    GROUP BY usage_kind
    ORDER BY usage_kind
    LIMIT 3`

  const end = dayjs()
  const data = await executeAnalyticsSql({
    projectRef,
    endpoint: logsAllEndpointUrl(true),
    sql,
    iso_timestamp_start: end.subtract(24, 'hour').toISOString(),
    iso_timestamp_end: end.toISOString(),
    signal,
  })

  // A query failure can arrive as a 200 response with an error and an empty result.
  return usageResponse.parse(data).result
}

export const columnRestUsageQueryOptions = ({
  projectRef,
  table,
  column,
}: ColumnRestUsageVariables) =>
  queryOptions({
    queryKey: logsKeys.columnRestUsage(projectRef, table, column),
    queryFn: ({ signal }) => getColumnRestUsage({ projectRef, table, column }, signal),
    // Only scan logs on request, and discard the snapshot when the editor closes.
    enabled: false,
    retry: false,
    gcTime: 0,
  })
