import { ExternalLinkIcon, Loader2Icon } from 'lucide-react'
import { forwardRef } from 'react'
import { Button, cn, Tooltip, TooltipContent, TooltipTrigger } from 'ui'

import { useOpenConnectSheet } from '@/components/interfaces/ConnectSheet/useOpenConnectSheet'
import { AiAssistantDropdown } from '@/components/ui/AiAssistantDropdown'
import CopyButton from '@/components/ui/CopyButton'
import { DataGridResults } from '@/components/ui/DataGridResults'
import { InlineLink, InlineLinkClassName } from '@/components/ui/InlineLink'
import { getSqlErrorLines, isNonReturningDml } from '@/data/sql/utils'
import { useProjectRef } from '@/hooks/misc/routeParams'
import { DOCS_URL } from '@/lib/constants'
import { useDatabaseSelectorStateSnapshot } from '@/state/database-selector'
import { useSqlEditorSessionSnapshot } from '@/state/sql-editor/sql-editor-session-state'
import { useSqlEditorV2StateSnapshot } from '@/state/sql-editor/sql-editor-state'

export type UtilityTabResultsProps = {
  id: string
  isExecuting?: boolean
  isDisabled?: boolean
  onDebug: () => void
  buildDebugPrompt: () => string
  isDebugging?: boolean
}

export const UtilityTabResults = forwardRef<HTMLDivElement, UtilityTabResultsProps>(
  ({ id, isExecuting, isDisabled, isDebugging, onDebug, buildDebugPrompt }) => {
    const ref = useProjectRef()
    const state = useDatabaseSelectorStateSnapshot()
    const sessionSnap = useSqlEditorSessionSnapshot()
    const openConnectSheet = useOpenConnectSheet()

    const snapV2 = useSqlEditorV2StateSnapshot()

    const result = sessionSnap.results[id]?.[0]
    const sql = result?.sql ?? snapV2.snippets[id]?.snippet.content?.unchecked_sql ?? ''

    const isTimeout =
      result?.error?.message?.includes('canceling statement due to statement timeout') ||
      result?.error?.message?.includes('upstream request timeout') ||
      result?.error?.message?.includes('Query read timeout')

    const isNetWorkError = result?.error?.message?.includes('EHOSTUNREACH')

    const successMessage = isNonReturningDml(sql)
      ? 'Success. Query ran successfully.'
      : 'Success. No rows returned'

    const statusMessage = isExecuting
      ? 'Running query...'
      : result?.error
        ? `Error: ${result.error.message}`
        : result && result.rows.length <= 0
          ? successMessage
          : result
            ? `Success. ${result.rows.length} row${result.rows.length === 1 ? '' : 's'} returned`
            : ''

    const renderContent = () => {
      // Each state gets its own `key` so that switching states (e.g. moving between snippets)
      // replaces the whole subtree instead of diffing text nodes in reused elements. Browser
      // translation swaps those text nodes out, and removing them would crash React.
      if (isExecuting) {
        return (
          <div
            key="executing"
            className="flex items-center gap-x-4 px-6 py-4 bg-table-header-light in-data-[theme*=dark]:bg-table-header-dark"
          >
            <Loader2Icon size={14} className="animate-spin" />
            <p className="m-0 border-0 font-mono text-sm">Running...</p>
          </div>
        )
      } else if (result?.error) {
        const errorLines = getSqlErrorLines(result.error)
        const readReplicaError =
          state.selectedDatabaseId !== ref &&
          result.error.message.includes('in a read-only transaction')
        const payloadTooLargeError = result.error.message.includes(
          'Query is too large to be run via the SQL Editor'
        )

        return (
          <div
            key="error"
            className="bg-table-header-light in-data-[theme*=dark]:bg-table-header-dark overflow-y-auto"
          >
            <div className="flex flex-row justify-between items-start py-4 px-6 gap-x-4">
              {isTimeout ? (
                <div key="timeout" className="flex flex-col gap-y-1">
                  <p className="font-mono text-sm tracking-tight">
                    Error: SQL query ran into an upstream timeout
                  </p>
                  <p className="text-sm text-foreground-light">
                    You can either{' '}
                    <InlineLink
                      href={`${DOCS_URL}/guides/platform/performance#examining-query-performance`}
                    >
                      optimize your query
                    </InlineLink>
                    , or{' '}
                    <InlineLink href={`${DOCS_URL}/guides/database/timeouts`}>
                      increase the statement timeout
                    </InlineLink>
                    {' or '}
                    <button
                      type="button"
                      tabIndex={0}
                      className={cn(
                        InlineLinkClassName,
                        'cursor-pointer rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground-lighter'
                      )}
                      onClick={() => openConnectSheet()}
                    >
                      connect to your database directly
                    </button>
                    .
                  </p>
                </div>
              ) : (
                <div key="error-details" className="flex flex-col gap-y-1">
                  {errorLines.length > 0 ? (
                    errorLines.map((x: string, i: number) => (
                      <pre key={`error-${i}`} className="font-mono text-sm text-wrap">
                        {x}
                      </pre>
                    ))
                  ) : (
                    <p className="font-mono text-sm tracking-tight">
                      Error: {result.error?.message}
                    </p>
                  )}
                  {!isTimeout && !isNetWorkError && result.autoLimit && (
                    <p className="text-sm text-foreground-light">
                      Note: A limit of {result.autoLimit} was applied to your query. If this was the
                      cause of a syntax error, try selecting "No limit" instead and re-run the
                      query.
                    </p>
                  )}
                  {readReplicaError && (
                    <p className="text-sm text-foreground-light">
                      Note: Read replicas are for read only queries. Run write queries on the
                      primary database instead.
                    </p>
                  )}
                  {payloadTooLargeError && (
                    <p className="text-sm text-foreground-light flex items-center gap-x-1">
                      Run this query by{' '}
                      <button
                        type="button"
                        tabIndex={0}
                        onClick={() => openConnectSheet()}
                        className={cn(
                          InlineLinkClassName,
                          'inline-flex cursor-pointer items-center gap-x-1 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground-lighter'
                        )}
                      >
                        connecting to your database directly
                        <ExternalLinkIcon size={12} />
                      </button>
                      .
                    </p>
                  )}
                </div>
              )}

              <div className="flex items-center gap-x-2">
                {readReplicaError && (
                  <Button
                    className="py-2"
                    onClick={() => {
                      state.setSelectedDatabaseId(ref)
                      sessionSnap.resetResult(id)
                    }}
                  >
                    Switch to primary database
                  </Button>
                )}
                {errorLines.length > 0 && (
                  <Tooltip>
                    <TooltipTrigger>
                      <CopyButton iconOnly variant="default" text={errorLines.join('\n')} />
                    </TooltipTrigger>
                    <TooltipContent side="bottom" align="center">
                      <span>Copy error</span>
                    </TooltipContent>
                  </Tooltip>
                )}
                <AiAssistantDropdown
                  label="Debug with Assistant"
                  buildPrompt={buildDebugPrompt}
                  onOpenAssistant={onDebug}
                  telemetrySource="sql_debug"
                  disabled={!!isDisabled || isDebugging}
                  loading={isDebugging}
                />
              </div>
            </div>
          </div>
        )
      } else if (!result) {
        return (
          <div
            key="empty-state"
            className="bg-table-header-light in-data-[theme*=dark]:bg-table-header-dark overflow-y-auto"
          >
            <p className="m-0 border-0 px-4 py-4 text-sm text-foreground-light">
              Click <code>Run</code> to execute your query
            </p>
          </div>
        )
      } else if (result.rows.length <= 0) {
        return (
          <div
            key="no-rows"
            className="bg-table-header-light in-data-[theme*=dark]:bg-table-header-dark overflow-y-auto"
          >
            <p className="m-0 border-0 px-6 py-4 font-mono text-sm">{successMessage}</p>
          </div>
        )
      }

      return <DataGridResults rows={result.rows} />
    }

    return (
      <div className="h-full flex flex-col">
        <span role="status" aria-live="polite" className="sr-only">
          {statusMessage}
        </span>
        {renderContent()}
      </div>
    )
  }
)

UtilityTabResults.displayName = 'UtilityTabResults'
