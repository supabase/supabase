import { useQuery } from '@tanstack/react-query'
import { useFlag } from 'common'
import dayjs from 'dayjs'
import { Button, Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from 'ui'
import { Admonition } from 'ui-patterns/Admonition'

import { columnRestUsageQueryOptions } from '@/data/logs/column-rest-usage-query'
import { FGA_PERMISSIONS, useAsyncCheckPermissionsV2 } from '@/hooks/misc/useCheckPermissionsV2'
import { useIsFeatureEnabled } from '@/hooks/misc/useIsFeatureEnabled'

interface ColumnRenameUsageProps {
  projectRef: string
  table: string
  column: string
}

const simpleName = /^[a-zA-Z_][a-zA-Z_0-9]*$/
const usageLabels = { select: 'Selected', order: 'Sorted', both: 'Selected and sorted' }

export function ColumnRenameUsage(props: ColumnRenameUsageProps) {
  const logsEnabled = useIsFeatureEnabled('logs:all')
  const useOtel = useFlag('otelLegacyLogs')
  const { can: canReadLogs } = useAsyncCheckPermissionsV2(
    FGA_PERMISSIONS.PROJECT.ANALYTICS_LOGS_READ
  )

  if (!logsEnabled || !useOtel || !canReadLogs) return null
  if (!simpleName.test(props.table) || !simpleName.test(props.column)) return null

  return <UsageCheck {...props} />
}

function UsageCheck({ projectRef, table, column }: ColumnRenameUsageProps) {
  const { data, isError, isFetching, isPaused, refetch } = useQuery(
    columnRestUsageQueryOptions({ projectRef, table, column })
  )
  const isBusy = isFetching || isPaused
  const results = isError || isBusy ? undefined : data
  const total = results?.reduce((sum, row) => sum + row.requests_seen, 0) ?? 0
  const title =
    total > 0
      ? `${total.toLocaleString()} REST ${total === 1 ? 'request' : 'requests'} used this column`
      : 'Renaming this column can break REST requests'

  return (
    <Admonition
      role="status"
      type={total > 0 ? 'warning' : 'note'}
      title={title}
      actions={
        <Button type="button" disabled={isBusy} loading={isFetching} onClick={() => refetch()}>
          {data || isError ? 'Check again' : 'Check recent requests'}
        </Button>
      }
    >
      <p className="break-words">
        {total > 0 ? (
          <>
            Review clients that selected or sorted by <code>{column}</code> before you rename it.
          </>
        ) : (
          <>
            Check for successful requests that selected or sorted by <code>{column}</code>.
          </>
        )}
      </p>
      <p className="break-words text-xs text-foreground-light">
        <code>GET /rest/v1/{table}</code> · Last 24 hours
      </p>
      {isPaused && <p>Waiting for a connection…</p>}
      {isError && !isBusy && <p>Request history is unavailable. Try again later.</p>}
      {results && (
        <>
          {results.length === 0 && <p>No matching requests found.</p>}
          {total > 0 && (
            <Table aria-label="Matching REST requests" className="my-2 text-xs">
              <TableHeader>
                <TableRow>
                  <TableHead>Usage</TableHead>
                  <TableHead className="text-right">Requests</TableHead>
                  <TableHead className="text-right">Last seen</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {results.map(({ usage_kind, requests_seen, last_seen }) => (
                  <TableRow key={usage_kind}>
                    <TableCell>{usageLabels[usage_kind]}</TableCell>
                    <TableCell className="text-right tabular-nums">
                      {requests_seen.toLocaleString()}
                    </TableCell>
                    <TableCell className="text-right">
                      <time dateTime={dayjs.unix(last_seen).toISOString()}>
                        {dayjs.unix(last_seen).format('MMM D, HH:mm')}
                      </time>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
          <p className="text-xs text-foreground-light">
            Only simple selects and sorts are included. Check clients using <code>select=*</code>{' '}
            separately. Other schemas can share this path.
          </p>
        </>
      )}
    </Admonition>
  )
}
