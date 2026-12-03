import { useNavigate } from '@tanstack/react-router'
import { useParams } from 'common'
import {
  ChevronRightIcon,
  LayoutDashboardIcon,
  Maximize2Icon,
  RotateCwIcon,
  SquareIcon,
} from 'lucide-react'
import { useState } from 'react'
import { Button, cn, Collapsible, CollapsibleContent, CollapsibleTrigger } from 'ui'
import { Admonition } from 'ui-patterns/Admonition'
import { CodeBlock } from 'ui-patterns/CodeBlock'

import { Confirm } from './Confirm'
import type { ConfirmFooterApprovalState } from './Confirm.utils'
import {
  ExplorerToolbar,
  ExplorerToolbarActions,
  ExplorerToolbarIcon,
  ExplorerToolbarTitle,
} from '@/components/interfaces/Explorer/ExplorerToolbar'
import {
  buildGeneratedPageErrorReport,
  summarizeGeneratedPageCapabilities,
} from '@/components/interfaces/Explorer/GeneratedPage/generated-page.utils'
import { GeneratedPageFrame } from '@/components/interfaces/Explorer/GeneratedPage/GeneratedPageFrame'
import { useGeneratedPageRuntime } from '@/components/interfaces/Explorer/GeneratedPage/useGeneratedPageRuntime'
import { renderPageInputSchema } from '@/lib/ai/tools/generated-page-schema'
import { generateUuid } from '@/lib/api/snippets.browser'
import { addExplorerGeneratedPage } from '@/state/explorer-generated-page'

export type GeneratedPageState =
  | 'input-available'
  | 'approval-requested'
  | 'approval-responded'
  | 'output-denied'
  | 'output-available'
  | 'output-error'

export interface GeneratedPageRendererProps {
  state: GeneratedPageState
  input: unknown
  confirmState?: ConfirmFooterApprovalState
  onApprove?: () => void
  onDeny?: () => void
  /** Sends a message to the chat this page belongs to. Omitted where there is no chat. */
  onSendMessage?: (text: string) => void
  /** True while the assistant is responding, when a new message can't be sent. */
  isChatBusy?: boolean
}

/**
 * Lists what went wrong in the current run and offers to send it to the assistant. Sending
 * is always the user's click: the report is page output, which the assistant never
 * receives otherwise.
 */
function GeneratedPageErrors({
  title,
  errors,
  isChatBusy,
  onSendMessage,
}: {
  title: string
  errors: readonly string[]
  isChatBusy: boolean
  onSendMessage?: (text: string) => void
}) {
  const [sentReport, setSentReport] = useState<string | null>(null)

  if (errors.length === 0) return null

  const report = buildGeneratedPageErrorReport(title, errors)
  const hasSentReport = sentReport === report

  return (
    <div className="border-t p-3">
      <Admonition
        type="destructive"
        title={
          errors.length === 1 ? 'This page hit an error' : `This page hit ${errors.length} errors`
        }
        description={
          <ul className="flex flex-col gap-1 font-mono text-xs break-words">
            {errors.map((error) => (
              <li key={error}>{error}</li>
            ))}
          </ul>
        }
        actions={
          onSendMessage !== undefined && (
            <Button
              size="tiny"
              variant="default"
              disabled={isChatBusy || hasSentReport}
              onClick={() => {
                setSentReport(report)
                onSendMessage(report)
              }}
            >
              {hasSentReport ? 'Sent to Assistant' : 'Fix with Assistant'}
            </Button>
          )
        }
      />
    </div>
  )
}

function QueryPreviewList({
  label,
  queries,
}: {
  label: string
  queries: ReadonlyArray<{ id: string; title: string; sql: string; detail: string }>
}) {
  const [isOpen, setIsOpen] = useState(false)

  if (queries.length === 0) return null

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen}>
      <CollapsibleTrigger className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs text-foreground-light hover:text-foreground">
        <ChevronRightIcon
          size={14}
          strokeWidth={1.5}
          className={cn('transition-transform', isOpen && 'rotate-90')}
        />
        {label} ({queries.length})
      </CollapsibleTrigger>
      <CollapsibleContent className="flex flex-col gap-3 px-3 pb-3">
        {queries.map((query) => (
          <div key={query.id} className="flex flex-col gap-1">
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-xs text-foreground">{query.title}</span>
              <span className="font-mono text-xs text-foreground-muted">{query.detail}</span>
            </div>
            <CodeBlock
              language="sql"
              value={query.sql}
              hideLineNumbers
              className="text-xs"
              wrapperClassName="max-h-48"
            />
          </div>
        ))}
      </CollapsibleContent>
    </Collapsible>
  )
}

/**
 * Approval card for a generated page in Assistant chat.
 *
 * This component owns the review UI — title, capability summary, expandable SQL previews,
 * and the approve/deny controls. Everything about actually running the page, including the
 * one place SQL is promoted, lives in `useGeneratedPageRuntime`, which the Explorer tab
 * shares.
 */
export const GeneratedPageRenderer = ({
  state,
  input,
  confirmState,
  onApprove,
  onDeny,
  onSendMessage,
  isChatBusy = false,
}: GeneratedPageRendererProps) => {
  const navigate = useNavigate()
  const { ref: projectRef } = useParams()

  const parsed = renderPageInputSchema.safeParse(input)
  const page = parsed.success ? parsed.data : undefined
  const runtime = useGeneratedPageRuntime({ page })

  const handleApprove = () => {
    runtime.start()
    onApprove?.()
  }

  /**
   * Moves the running page into its own Explorer tab. Only offered while the page is
   * already running, so this hands over an approval the user has already given rather than
   * creating a new one — nothing is promoted here.
   */
  const handleExpand = () => {
    const approvedQueries = runtime.getApprovedQueries()
    if (page === undefined || approvedQueries === null || projectRef === undefined) return

    const id = generateUuid()
    addExplorerGeneratedPage({ id, projectRef, page, approvedQueries })
    void navigate({ to: '/project/$ref/explorer/page/$id', params: { ref: projectRef, id } })
  }

  if (!parsed.success || page === undefined) {
    return (
      <Confirm
        className="my-4"
        state={confirmState}
        message="Assistant wants to run a generated page"
        denyOnly
        onCancel={onDeny}
      >
        <div className="flex flex-col gap-2 p-3">
          <Admonition
            type="warning"
            title="Couldn't render this page"
            description="The assistant's input didn't match the expected shape. You can review the raw input below."
          />
          <CodeBlock
            language="json"
            value={JSON.stringify(input, null, 2)}
            hideLineNumbers
            className="text-xs"
            wrapperClassName="max-h-56"
          />
        </div>
      </Confirm>
    )
  }

  const canStartManually =
    !runtime.isRunning && (state === 'output-available' || state === 'output-error')

  return (
    <Confirm
      className="my-4"
      state={confirmState}
      message={`Assistant wants to run "${page.title}"`}
      cancelLabel="Skip"
      confirmLabel="Run page"
      confirmLabelLoading="Starting..."
      successMessage="Page running"
      errorMessage="Failed to start page"
      deniedMessage="Skipped page"
      onCancel={onDeny}
      onConfirm={handleApprove}
    >
      <ExplorerToolbar aria-label="Generated page toolbar">
        <ExplorerToolbarIcon>
          <LayoutDashboardIcon size={16} strokeWidth={1.5} />
        </ExplorerToolbarIcon>
        <ExplorerToolbarTitle>{page.title}</ExplorerToolbarTitle>
        <ExplorerToolbarActions>
          {runtime.isRunning && (
            <>
              <Button
                size="tiny"
                variant="text"
                icon={<RotateCwIcon size={14} strokeWidth={1.5} />}
                onClick={runtime.reload}
              >
                Reload
              </Button>
              <Button
                size="tiny"
                variant="text"
                icon={<SquareIcon size={14} strokeWidth={1.5} />}
                onClick={runtime.stop}
              >
                Stop
              </Button>
              <Button
                size="tiny"
                variant="text"
                icon={<Maximize2Icon size={14} strokeWidth={1.5} />}
                onClick={handleExpand}
              >
                Expand
              </Button>
            </>
          )}
          {canStartManually && (
            <Button size="tiny" variant="default" onClick={runtime.start}>
              Run page
            </Button>
          )}
        </ExplorerToolbarActions>
      </ExplorerToolbar>

      <p className="border-b px-3 py-2 text-xs text-foreground-light">
        {summarizeGeneratedPageCapabilities(page)}
      </p>

      {runtime.clientWarning !== null && (
        <div className="p-3">
          <Admonition
            type="warning"
            title={runtime.clientWarning.title}
            description={runtime.clientWarning.description}
          />
        </div>
      )}

      <QueryPreviewList
        label="Database queries"
        queries={page.database_queries.map((query) => ({
          id: query.id,
          title: query.title,
          sql: query.sql,
          detail: `${query.id} · limit ${query.row_limit}`,
        }))}
      />
      <QueryPreviewList
        label="Logs queries"
        queries={page.log_queries.map((query) => ({
          id: query.id,
          title: query.title,
          sql: query.sql,
          detail: query.id,
        }))}
      />

      {runtime.run !== null && (
        <GeneratedPageFrame
          key={runtime.run.id}
          ref={runtime.iframeRef}
          title={page.title}
          document={runtime.run.document}
          height={runtime.height}
          className="border-t"
          onLoad={runtime.handleIframeLoad}
        />
      )}

      <GeneratedPageErrors
        title={page.title}
        errors={runtime.errors}
        isChatBusy={isChatBusy}
        onSendMessage={onSendMessage}
      />
    </Confirm>
  )
}
