import { useQuery } from '@tanstack/react-query'
import { useParams } from '@tanstack/react-router'
import { LockIcon, WaypointsIcon } from 'lucide-react'
import { Badge, Skeleton, Tooltip, TooltipContent, TooltipTrigger } from 'ui'
import { Trace } from 'ui-patterns/Trace'

import { getRequestCorrelationIds } from '../UnifiedLogs.queries'
import { ColumnSchema } from '../UnifiedLogs.schema'
import { getLogTypeSource, getRowTimestampMs } from '../UnifiedLogs.utils'
import { LogPanelEmptyState } from './LogPanelEmptyState'
import { getTraceStartMs, getTraceServices, toTraceData } from './RequestTrace.utils'
import { AlertError } from '@/components/ui/AlertError'
import { unifiedLogRequestTimelineQueryOptions } from '@/data/logs/unified-log-request-timeline-query'
import { unifiedLogTraceSpansQueryOptions } from '@/data/logs/unified-log-trace-spans-query'
import { useFormatDateTime } from '@/lib/datetime'
import { getWriteGrantTooltip, useGrant } from '@/lib/grants'

/**
 * The trace id comes from the request's correlated logs, which the Timeline tab already fetches,
 * so this shares its cache entry rather than making a request of its own.
 */
function useRequestTraceId(row: ColumnSchema, projectRef: string | undefined) {
  const { data, isLoading, isError, error } = useQuery(
    unifiedLogRequestTimelineQueryOptions({
      projectRef,
      logId: row.id,
      source: getLogTypeSource(row.log_type),
      logTimestampMs: getRowTimestampMs(row),
    })
  )

  // Known synchronously from the row's own metadata, independent of the timeline query above.
  const metadataTraceId = getRequestCorrelationIds([
    { source: getLogTypeSource(row.log_type) ?? '', attributes: row.metadata },
  ]).traceIds[0]

  const relatedTraceIds = data
    ? getRequestCorrelationIds(
        data.logs.map((log) => ({
          source: getLogTypeSource(log.log_type) ?? '',
          attributes: log.metadata,
        }))
      ).traceIds
    : []

  // The selected log's own trace ID wins; a related log's trace ID is only used as a fallback,
  // and only when there's exactly one candidate — picking among several would be a guess. The
  // list query's metadata omits correlation keys for some sources (gateway, auth), so fall back
  // to the full attributes lookup the timeline query already performs for this log.
  const traceId =
    metadataTraceId ??
    data?.ownTraceId ??
    (relatedTraceIds.length === 1 ? relatedTraceIds[0] : undefined)

  // The timeline query is only a source of truth when the row's own metadata doesn't already
  // settle the trace ID; don't let its loading or error state block a trace ID we already know.
  const needsTimelineData = metadataTraceId === undefined

  return {
    traceId,
    isResolving: needsTimelineData && isLoading,
    isResolvingError: needsTimelineData && isError,
    resolvingError: error,
  }
}

// Stays mounted across states so screen readers hear the result when loading ends
const LiveStatus = ({ message }: { message: string }) => (
  <span aria-live="polite" className="sr-only">
    {message}
  </span>
)

export function RequestTrace({ row }: { row: ColumnSchema }) {
  const projectRef = useParams({ from: '/project/$ref', select: (p) => p.ref })
  const formatDateTime = useFormatDateTime()
  const { traceId, isResolving, isResolvingError, resolvingError } = useRequestTraceId(
    row,
    projectRef
  )
  const spansGrant = useGrant('GET /v2/projects/{ref}/analytics/traces/{trace_id}', { projectRef })
  const { data, error, isLoading, isError } = useQuery(
    unifiedLogTraceSpansQueryOptions({ projectRef, traceId, grant: spansGrant.grant })
  )

  if (isResolving || spansGrant.status === 'loading' || isLoading) {
    return (
      <>
        <LiveStatus message="" />
        <div className="flex flex-col gap-3 p-4" aria-label="Loading trace">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-9 w-full" />
          ))}
        </div>
      </>
    )
  }

  if (isResolvingError) {
    return (
      <>
        <LiveStatus message="" />
        <AlertError
          error={resolvingError}
          subject="Couldn't load the trace"
          projectRef={projectRef}
          className="m-4"
        />
      </>
    )
  }

  if (spansGrant.status === 'error') {
    return (
      <>
        <LiveStatus message="" />
        <AlertError
          error={spansGrant.error}
          subject="Couldn't load the trace"
          projectRef={projectRef}
          className="m-4"
        />
      </>
    )
  }

  if (spansGrant.status === 'denied') {
    return (
      <>
        <LiveStatus message="" />
        <LogPanelEmptyState
          icon={LockIcon}
          title="No access to traces"
          description={
            getWriteGrantTooltip('denied', 'view', 'traces') ??
            'You need additional permissions to view traces'
          }
        />
      </>
    )
  }

  if (traceId === undefined) {
    return (
      <>
        <LiveStatus message="No trace for this request" />
        <LogPanelEmptyState
          icon={WaypointsIcon}
          title="No trace for this request"
          description="A trace appears here when the request's logs carry a trace ID."
        />
      </>
    )
  }

  if (isError) {
    return (
      <>
        <LiveStatus message="" />
        <AlertError
          error={error}
          subject="Failed to retrieve trace"
          projectRef={projectRef}
          className="m-4"
        />
      </>
    )
  }

  if (data === undefined) return null

  const { trace, unplacedCount } = toTraceData(traceId, data)

  if (trace.spans.length === 0 && unplacedCount > 0) {
    const title =
      unplacedCount === 1 ? "Couldn't display this span" : "Couldn't display these spans"
    return (
      <>
        <LiveStatus message={title} />
        <LogPanelEmptyState
          icon={WaypointsIcon}
          title={title}
          description="Start time is missing or invalid."
        />
      </>
    )
  }

  if (trace.spans.length === 0 && data.meta.partial) {
    return (
      <>
        <LiveStatus message="No spans available for this trace" />
        <LogPanelEmptyState
          icon={WaypointsIcon}
          title="No spans available for this trace"
          description="Spans may have been sampled, untagged, or are still being collected."
        />
      </>
    )
  }

  if (trace.spans.length === 0) {
    return (
      <>
        <LiveStatus message="No spans recorded" />
        <LogPanelEmptyState
          icon={WaypointsIcon}
          title="No spans recorded"
          description="The request carries a trace ID, but nothing was recorded against it."
        />
      </>
    )
  }

  const services = getTraceServices(data.data)
  const startMs = getTraceStartMs(trace)
  const spanCount = trace.spans.length
  const resultMessage = `Trace loaded with ${spanCount} ${spanCount === 1 ? 'span' : 'spans'} across ${services.length} ${services.length === 1 ? 'service' : 'services'}`

  return (
    <>
      <LiveStatus message={resultMessage} />
      <div className="flex h-full min-h-0 flex-col overflow-hidden">
        <Trace.Root trace={trace}>
          <Trace.Header className="px-4 py-2 mt-2.5 gap-y-0.5">
            <WaypointsIcon size={14} className="shrink-0 text-foreground-lighter" />
            <Trace.Title />
            <Trace.Status />
            {unplacedCount > 0 && (
              <span className="text-xs text-foreground-muted">
                {unplacedCount === 1
                  ? '1 span has no start time and is not shown'
                  : `${unplacedCount} spans have no start time and are not shown`}
              </span>
            )}
            <span className="ml-auto flex items-center gap-2 text-xs text-foreground-lighter">
              <span className="font-mono">{traceId}</span>
              {data.meta.partial && (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Badge variant="warning">Partial</Badge>
                  </TooltipTrigger>
                  <TooltipContent side="bottom" className="max-w-64">
                    This trace may be incomplete. Spans are still being collected, or some services
                    did not report them.
                  </TooltipContent>
                </Tooltip>
              )}
            </span>
          </Trace.Header>
          <Trace.Summary>
            {startMs !== null && (
              <Trace.SummaryItem label="Trace Start">{formatDateTime(startMs)}</Trace.SummaryItem>
            )}
            <Trace.SummaryItem label="Duration">
              <Trace.TotalDuration />
            </Trace.SummaryItem>
            <Trace.SummaryItem label="Services">{services.length}</Trace.SummaryItem>
            <Trace.SummaryItem label="Depth">
              <Trace.Depth />
            </Trace.SummaryItem>
            <Trace.SummaryItem label="Total Spans">
              <Trace.SpanCount />
            </Trace.SummaryItem>
          </Trace.Summary>
          <Trace.Waterfall treeWidth={220} className="min-h-0 flex-1" minimap={<Trace.Minimap />}>
            <Trace.Ruler>
              <Trace.CollapseAll />
              <Trace.ResetZoom />
            </Trace.Ruler>
            <Trace.Grid />
            <Trace.Cursor />
            <Trace.Scrubber />
            <Trace.Rows>
              <Trace.Cell />
              <Trace.Lane>
                <Trace.Bar />
                <Trace.Timing />
                <Trace.CollapsedChildren />
                <Trace.Markers />
              </Trace.Lane>
            </Trace.Rows>
          </Trace.Waterfall>
          <Trace.Inspector />
        </Trace.Root>
      </div>
    </>
  )
}
