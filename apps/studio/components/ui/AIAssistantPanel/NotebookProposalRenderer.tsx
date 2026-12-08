import { Link, useParams } from '@tanstack/react-router'
import { Loader2Icon } from 'lucide-react'
import { useEffect, useEffectEvent, type PropsWithChildren, type ReactNode } from 'react'
import { Button } from 'ui'
import { Admonition } from 'ui-patterns/Admonition'
import { CodeBlock } from 'ui-patterns/CodeBlock'

import { AssistantNotebookPreview } from './AssistantNotebookPreview'
import { Confirm } from './Confirm'
import { type ConfirmFooterApprovalState } from './Confirm.utils'
import { AlertError } from '@/components/ui/AlertError'
import { hasDiscardableChanges } from '@/data/content/notebooks/notebook-cache'
import {
  deriveNotebookDiff,
  describeNotebookOperationError,
  type NotebookCellDiffEntry,
} from '@/data/content/notebooks/notebook-operations'
import { useNotebookQuery } from '@/data/content/notebooks/notebook-query'
import { toWireNotebook } from '@/data/content/notebooks/notebook-schema'
import { contract as createNotebookContract } from '@/lib/ai/tools/create-notebook'
import { contract as deleteNotebookContract } from '@/lib/ai/tools/delete-notebook'
import { contract as updateNotebookContract } from '@/lib/ai/tools/update-notebook'
import { useNotebooksStateSnapshot } from '@/state/notebooks/notebooks-state'

export type NotebookProposalMode = 'create' | 'update' | 'delete'

export type NotebookProposalState =
  | 'input-available'
  | 'approval-requested'
  | 'approval-responded'
  | 'output-denied'
  | 'output-available'
  | 'output-error'

export interface NotebookProposalRendererProps {
  mode: NotebookProposalMode
  state: NotebookProposalState
  input: unknown
  output: unknown
  /** Result of `getManualToolApprovalConfirmState`. Drives the Confirm footer. */
  confirmState?: ConfirmFooterApprovalState
  onApprove?: () => void
  onDeny?: () => void
  /** Denies with a specific reason instead of a generic "user skipped" — used to auto-deny
   *  an update that can't be applied as written so the model sees why and can retry. */
  denyWithReason?: (reason: string) => void
}

type NotebookProposalStepProps = Omit<
  NotebookProposalRendererProps,
  'mode' | 'output' | 'state'
> & {
  footerAction?: ReactNode
}

/** For steps (update, delete) that branch on the tool's live state/output, unlike create. */
type NotebookProposalStepPropsWithOutput = NotebookProposalStepProps & {
  state: NotebookProposalState
  output: unknown
}

const MODE_COPY = {
  create: {
    confirmMessage: 'Assistant wants to create this notebook',
    confirmLabel: 'Create',
    confirmLabelLoading: 'Creating...',
    outputLabel: 'Notebook created',
  },
  update: {
    confirmMessage: 'Assistant wants to update this notebook',
    confirmLabel: 'Apply changes',
    confirmLabelLoading: 'Applying changes...',
    outputLabel: 'Notebook updated',
  },
  delete: {
    confirmMessage: 'Assistant wants to delete this notebook',
    confirmLabel: 'Delete',
    confirmLabelLoading: 'Deleting...',
    outputLabel: 'Notebook deleted',
  },
} as const

const NOTEBOOK_ACTION_NOUN: Record<NotebookProposalMode, string> = {
  create: 'creation',
  update: 'update',
  delete: 'deletion',
}

/**
 * Renders the create/update notebook tool across all approval states. Owns input parsing
 * (via the shared `agentNotebookSchema` / `notebookOperationsSchema`), the update-mode diff
 * fetch, and the `expected_updated_at` version check. Wraps the preview in `Confirm` the
 * same way `AssistantQueryCell` wraps `QueryEditor`.
 */
const MODE_CONTRACTS = {
  create: createNotebookContract,
  update: updateNotebookContract,
  delete: deleteNotebookContract,
} as const satisfies Record<NotebookProposalMode, unknown>

export const NotebookProposalRenderer = (props: NotebookProposalRendererProps) => {
  const ref = useParams({ strict: false, shouldThrow: false, select: (p) => p?.ref })
  const { mode, state, input, output, confirmState, onApprove, onDeny, denyWithReason } = props

  if (
    mode === 'update' &&
    (state === 'output-available' || state === 'output-error' || state === 'output-denied')
  ) {
    return <UpdateNotebookTerminalSummary state={state} output={output} />
  }

  const parsedOutput = MODE_CONTRACTS[mode].outputSchema.safeParse(output)
  // A deleted notebook no longer exists to open, so this action only applies to create/update.
  const canOpenNotebook = mode !== 'delete' && state === 'output-available'
  const footerAction =
    canOpenNotebook && parsedOutput.success && ref ? (
      <Button asChild size="tiny">
        <Link to="/project/$ref/explorer/notebook/$id" params={{ ref, id: parsedOutput.data.id }}>
          Open notebook
        </Link>
      </Button>
    ) : undefined

  const proposal = (mode === 'create' && (
    <CreateNotebookProposal
      input={input}
      confirmState={confirmState}
      footerAction={confirmState === undefined ? undefined : footerAction}
      onApprove={onApprove}
      onDeny={onDeny}
    />
  )) ||
    (mode === 'update' && (
      <UpdateNotebookProposal
        input={input}
        state={state}
        output={output}
        confirmState={confirmState}
        footerAction={confirmState === undefined ? undefined : footerAction}
        onApprove={onApprove}
        onDeny={onDeny}
        denyWithReason={denyWithReason}
      />
    )) || (
      <DeleteNotebookProposal
        input={input}
        state={state}
        output={output}
        confirmState={confirmState}
        onApprove={onApprove}
        onDeny={onDeny}
      />
    )

  return (
    <>
      {proposal}
      {confirmState === undefined && footerAction}
    </>
  )
}

function UpdateNotebookTerminalSummary({
  state,
  output,
}: Pick<NotebookProposalRendererProps, 'state' | 'output'>) {
  const ref = useParams({ strict: false, shouldThrow: false, select: (p) => p?.ref })
  const parsedOutput = updateNotebookContract.outputSchema.safeParse(output)
  const label =
    state === 'output-available'
      ? parsedOutput.success
        ? `Notebook updated: ${parsedOutput.data.name}`
        : 'Notebook updated'
      : state === 'output-error'
        ? 'Failed to update notebook'
        : 'Skipped notebook update'

  return (
    <div className="flex items-center justify-between gap-2 my-2 px-3 py-1.5 text-sm border rounded-md bg-surface-75">
      <span className="text-foreground-light truncate">{label}</span>
      {state === 'output-available' && parsedOutput.success && ref && (
        <Button asChild size="tiny">
          <Link to="/project/$ref/explorer/notebook/$id" params={{ ref, id: parsedOutput.data.id }}>
            Open notebook
          </Link>
        </Button>
      )}
    </div>
  )
}

interface NotebookConfirmProps {
  mode: NotebookProposalMode
  confirmState?: ConfirmFooterApprovalState
  message?: string
  confirmLabel?: string
  confirmLabelLoading?: string
  extraLoading?: boolean
  denyOnly?: boolean
  footerAction?: ReactNode
  onApprove?: () => void
  onDeny?: () => void
}

/** Confirm card around a notebook preview, matching AssistantQueryCell / EdgeFunctionRenderer. */
function NotebookConfirm({
  mode,
  confirmState,
  message,
  confirmLabel,
  confirmLabelLoading,
  extraLoading,
  denyOnly,
  footerAction,
  onApprove,
  onDeny,
  children,
}: PropsWithChildren<NotebookConfirmProps>) {
  const copy = MODE_COPY[mode]

  return (
    <Confirm
      className="my-4"
      state={confirmState}
      message={message ?? copy.confirmMessage}
      cancelLabel="Skip"
      confirmLabel={confirmLabel ?? copy.confirmLabel}
      confirmLabelLoading={confirmLabelLoading ?? copy.confirmLabelLoading}
      successMessage={copy.outputLabel}
      errorMessage={`Failed to ${mode} notebook`}
      deniedMessage={`Skipped notebook ${NOTEBOOK_ACTION_NOUN[mode]}`}
      footerAction={footerAction}
      extraLoading={extraLoading}
      denyOnly={denyOnly}
      onCancel={onDeny}
      onConfirm={denyOnly ? undefined : onApprove}
    >
      {children}
    </Confirm>
  )
}

function NotebookParseFailure({
  mode,
  confirmState,
  input,
  onDeny,
}: Pick<NotebookProposalRendererProps, 'mode' | 'confirmState' | 'input' | 'onDeny'>) {
  return (
    <NotebookConfirm mode={mode} confirmState={confirmState} denyOnly onDeny={onDeny}>
      <div className="flex flex-col gap-2 p-3">
        <Admonition
          type="warning"
          title="Couldn't render a preview for this notebook"
          description="The assistant's proposed input didn't match the expected shape. You can still review the raw input below."
        />
        <CodeBlock
          language="json"
          value={JSON.stringify(input, null, 2)}
          hideLineNumbers
          className="text-xs"
          wrapperClassName="max-h-56"
        />
      </div>
    </NotebookConfirm>
  )
}

function CreateNotebookProposal({
  input,
  confirmState,
  footerAction,
  onApprove,
  onDeny,
}: NotebookProposalStepProps) {
  const parsedInput = createNotebookContract.inputSchema.safeParse(input)

  if (!parsedInput.success) {
    return (
      <NotebookParseFailure
        mode="create"
        confirmState={confirmState}
        input={input}
        onDeny={onDeny}
      />
    )
  }

  const entries: NotebookCellDiffEntry[] = parsedInput.data.content.cells.map(
    (cell, operationIndex) => ({
      _tag: 'added',
      cell,
      operationIndex,
    })
  )

  return (
    <NotebookConfirm
      mode="create"
      confirmState={confirmState}
      footerAction={footerAction}
      onApprove={onApprove}
      onDeny={onDeny}
    >
      <AssistantNotebookPreview entries={entries} mode="create" title={parsedInput.data.name} />
    </NotebookConfirm>
  )
}

const TERMINAL_CONFIRM_STATES: ConfirmFooterApprovalState[] = ['success', 'error', 'denied']

/**
 * An update whose operations don't apply to the notebook as currently loaded
 * (e.g. an operation targets a cell id that no longer exists). There's nothing
 * for the user to decide here, so instead of asking them to Skip, deny
 * automatically with the specific reason — same text `update_notebook`'s
 * server-side execute() would throw for the same failure — so the model sees
 * why and can retry (e.g. re-fetch and reissue) without the user's involvement.
 *
 * For a terminal `confirmState` (the decision already happened), re-deriving
 * against live content is just for display, and "can't be applied as written"
 * is inaccurate — nothing is being applied anymore. Instead, state that the
 * notebook has changed since, so the preview can't be reconstructed.
 */
function UnapplyableNotebookUpdateNotice({
  notebookName,
  reason,
  confirmState,
  footerAction,
  onDeny,
  denyWithReason,
}: {
  notebookName: string
  reason: string
  confirmState?: ConfirmFooterApprovalState
  footerAction?: ReactNode
  onDeny?: () => void
  denyWithReason?: (reason: string) => void
}) {
  const onUnapplyable = useEffectEvent(() => {
    denyWithReason?.(reason)
  })

  useEffect(() => {
    if (confirmState === 'approval-requested') onUnapplyable()
  }, [confirmState])

  const isTerminal = confirmState !== undefined && TERMINAL_CONFIRM_STATES.includes(confirmState)

  return (
    <NotebookConfirm
      mode="update"
      confirmState={confirmState}
      footerAction={footerAction}
      message={`Assistant wants to update "${notebookName}"`}
      denyOnly
      onDeny={() => (denyWithReason ? denyWithReason(reason) : onDeny?.())}
    >
      <div className="p-3">
        {isTerminal ? (
          <Admonition
            type="warning"
            title="Preview unavailable"
            description="This notebook has changed since, so the preview can't be reconstructed."
          />
        ) : (
          <Admonition
            type="warning"
            title="This update can't be applied as written"
            description={reason}
          />
        )}
      </div>
    </NotebookConfirm>
  )
}

function UpdateNotebookProposal({
  input,
  state,
  output,
  confirmState,
  footerAction,
  onApprove,
  onDeny,
  denyWithReason,
}: NotebookProposalStepPropsWithOutput) {
  const ref = useParams({ strict: false, shouldThrow: false, select: (p) => p?.ref })
  const notebooksSnap = useNotebooksStateSnapshot()
  const parsedInput = updateNotebookContract.inputSchema.safeParse(input)
  const isCompleted = state === 'output-available'
  const hasUnsavedLocalChanges =
    confirmState === 'approval-requested' &&
    parsedInput.success &&
    hasDiscardableChanges(notebooksSnap.notebooks[parsedInput.data.id])

  const {
    data: notebook,
    isLoading,
    isError,
    error,
  } = useNotebookQuery(
    { projectRef: ref, id: parsedInput.success ? parsedInput.data.id : undefined },
    { enabled: parsedInput.success && !isCompleted }
  )

  if (!parsedInput.success) {
    return (
      <NotebookParseFailure
        mode="update"
        confirmState={confirmState}
        input={input}
        onDeny={onDeny}
      />
    )
  }

  if (isCompleted) {
    const parsedOutput = updateNotebookContract.outputSchema.safeParse(output)
    const notebookName = parsedOutput.success ? parsedOutput.data.name : undefined
    const isOutputForRequestedNotebook =
      parsedOutput.success && parsedOutput.data.id === parsedInput.data.id
    const previousContent = isOutputForRequestedNotebook
      ? parsedOutput.data.previous_content
      : undefined
    const diff = previousContent
      ? deriveNotebookDiff(previousContent, parsedInput.data.operations)
      : undefined

    if (diff?.success) {
      return (
        <NotebookConfirm
          mode="update"
          confirmState={confirmState}
          footerAction={footerAction}
          message={`Assistant wants to update "${notebookName}"`}
          onApprove={onApprove}
          onDeny={onDeny}
        >
          <AssistantNotebookPreview entries={diff.entries} mode="update" title={notebookName} />
        </NotebookConfirm>
      )
    }

    return (
      <NotebookConfirm
        mode="update"
        confirmState={confirmState}
        footerAction={footerAction}
        onApprove={onApprove}
        onDeny={onDeny}
      >
        <div className="p-3 text-sm text-foreground-light truncate">
          {notebookName ? `Notebook updated: ${notebookName}` : MODE_COPY.update.outputLabel}
        </div>
      </NotebookConfirm>
    )
  }

  if (isLoading) {
    return (
      <div className="my-4 rounded-lg border bg-surface-75 heading-meta h-9 px-3 text-foreground-light flex items-center gap-2">
        <Loader2Icon className="w-4 h-4 animate-spin" />
        Loading notebook...
      </div>
    )
  }

  if (isError || !notebook) {
    return (
      <div className="w-auto overflow-x-hidden my-4 flex flex-col gap-2">
        <AlertError error={error} subject="Failed to load notebook" />
        {confirmState !== undefined && (
          <Button
            variant="outline"
            size="tiny"
            className="w-fit"
            disabled={confirmState !== 'approval-requested'}
            onClick={onDeny}
          >
            Skip
          </Button>
        )}
      </div>
    )
  }

  const diff = deriveNotebookDiff(toWireNotebook(notebook.content), parsedInput.data.operations)

  if (!diff.success) {
    return (
      <UnapplyableNotebookUpdateNotice
        notebookName={notebook.name}
        reason={describeNotebookOperationError(diff.error)}
        confirmState={confirmState}
        footerAction={footerAction}
        onDeny={onDeny}
        denyWithReason={denyWithReason}
      />
    )
  }

  return (
    <NotebookConfirm
      mode="update"
      confirmState={confirmState}
      footerAction={footerAction}
      message={`Assistant wants to update "${notebook.name}"`}
      onApprove={onApprove}
      onDeny={onDeny}
    >
      {hasUnsavedLocalChanges && <UnsavedLocalChangesWarning mode="update" />}
      <AssistantNotebookPreview entries={diff.entries} mode="update" title={notebook.name} />
    </NotebookConfirm>
  )
}

function DeleteNotebookProposal({
  input,
  state,
  output,
  confirmState,
  onApprove,
  onDeny,
}: NotebookProposalStepPropsWithOutput) {
  const ref = useParams({ strict: false, shouldThrow: false, select: (p) => p?.ref })
  const notebooksSnap = useNotebooksStateSnapshot()
  const parsedInput = deleteNotebookContract.inputSchema.safeParse(input)
  const isCompleted = state === 'output-available'
  const hasUnsavedLocalChanges =
    confirmState === 'approval-requested' &&
    parsedInput.success &&
    hasDiscardableChanges(notebooksSnap.notebooks[parsedInput.data.id])

  const {
    data: notebook,
    isLoading,
    isError,
    error,
  } = useNotebookQuery(
    { projectRef: ref, id: parsedInput.success ? parsedInput.data.id : undefined },
    { enabled: parsedInput.success && !isCompleted }
  )

  if (!parsedInput.success) {
    return (
      <NotebookParseFailure
        mode="delete"
        confirmState={confirmState}
        input={input}
        onDeny={onDeny}
      />
    )
  }

  if (isCompleted) {
    const parsedOutput = deleteNotebookContract.outputSchema.safeParse(output)
    const notebookName = parsedOutput.success ? parsedOutput.data.name : undefined

    return (
      <NotebookConfirm
        mode="delete"
        confirmState={confirmState}
        onApprove={onApprove}
        onDeny={onDeny}
      >
        <div className="p-3 text-sm text-foreground-light truncate">
          {notebookName ? `Notebook deleted: ${notebookName}` : MODE_COPY.delete.outputLabel}
        </div>
      </NotebookConfirm>
    )
  }

  if (isLoading) {
    return (
      <div className="my-4 rounded-lg border bg-surface-75 heading-meta h-9 px-3 text-foreground-light flex items-center gap-2">
        <Loader2Icon className="w-4 h-4 animate-spin" />
        Loading notebook...
      </div>
    )
  }

  if (isError || !notebook) {
    return (
      <div className="w-auto overflow-x-hidden my-4 flex flex-col gap-2">
        <AlertError error={error} subject="Failed to load notebook" />
        {confirmState !== undefined && (
          <Button
            variant="outline"
            size="tiny"
            className="w-fit"
            disabled={confirmState !== 'approval-requested'}
            onClick={onDeny}
          >
            Skip
          </Button>
        )}
      </div>
    )
  }

  return (
    <NotebookConfirm
      mode="delete"
      confirmState={confirmState}
      message={`Assistant wants to delete "${notebook.name}"`}
      onApprove={onApprove}
      onDeny={onDeny}
    >
      {hasUnsavedLocalChanges && <UnsavedLocalChangesWarning mode="delete" />}
      <div className="p-3">
        <Admonition
          type="destructive"
          title={`Delete "${notebook.name}"?`}
          description="This notebook and all of its cells will be permanently deleted. This cannot be undone."
        />
      </div>
    </NotebookConfirm>
  )
}

function UnsavedLocalChangesWarning({ mode }: { mode: 'update' | 'delete' }) {
  return (
    <div className="px-2 pt-2">
      <Admonition
        type="warning"
        title="Unsaved local changes"
        description={
          mode === 'update'
            ? "This notebook has unsaved local changes that aren't reflected in this preview. Approving will overwrite them on save."
            : "This notebook has unsaved local changes that aren't reflected in this preview. Approving will permanently delete them."
        }
      />
    </div>
  )
}
