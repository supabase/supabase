import { debounce, memoize } from 'lodash'

import { statusOnSaveError, statusOnSaveStart, statusOnSaveSuccess } from './sql-editor-lifecycle'
import { buildUpsertPayload, isLoadedSnippet, type LoadedSnippet } from './sql-editor-rules'
import type { StateSnippet, StateSnippetFolder } from './types'
import type { UpsertContentPayload } from '@/data/content/content-upsert-mutation'
import type { SnippetFolder } from '@/data/content/sql-folders-query'
import { isStudioError } from '@/lib/errors/studio-errors'
import { getErrorMessage } from '@/lib/get-error-message'
import type { Notifier } from '@/lib/notifier'
import type { LogSqlSnippets, SqlSnippets } from '@/types'

const GENERIC_ERROR_MESSAGE = 'an unexpected error occurred'
const PAYLOAD_TOO_LARGE_STATUS = 413

function getSnippetSaveErrorMessage(error: unknown): string {
  // Retrying can't fix an oversized snippet, so tell the user what will
  if (isStudioError(error) && error.code === PAYLOAD_TOO_LARGE_STATUS) {
    return 'This snippet is too large to save. Shorten it or split it into smaller snippets.'
  }
  return `Failed to save snippet: ${getErrorMessage(error) ?? GENERIC_ERROR_MESSAGE}`
}

type CapturedSnippetContent =
  | { type: 'sql'; content: SqlSnippets.Content }
  | { type: 'log_sql'; content: LogSqlSnippets.Content }

function captureSnippetContent(snippet: LoadedSnippet): CapturedSnippetContent {
  if (snippet.type === 'sql') {
    return {
      type: 'sql',
      content:
        snippet.content.chart !== undefined
          ? { ...snippet.content, chart: { ...snippet.content.chart } }
          : { ...snippet.content },
    }
  }
  return {
    type: 'log_sql',
    content: { ...snippet.content },
  }
}

function mergeSnippetWithCapturedContent(
  currentSnippet: LoadedSnippet,
  captured: CapturedSnippetContent,
  favoriteOverride?: boolean
): LoadedSnippet {
  const favorite = favoriteOverride ?? currentSnippet.favorite
  if (currentSnippet.type === 'sql' && captured.type === 'sql') {
    return { ...currentSnippet, favorite, content: captured.content }
  }
  if (currentSnippet.type === 'log_sql' && captured.type === 'log_sql') {
    return { ...currentSnippet, favorite, content: captured.content }
  }
  return { ...currentSnippet, favorite }
}

function areChartsEqual(
  a: SqlSnippets.Content['chart'] | undefined,
  b: SqlSnippets.Content['chart'] | undefined
): boolean {
  if (a === b) return true
  if (!a || !b) return false
  return (
    a.type === b.type &&
    a.cumulative === b.cumulative &&
    a.xKey === b.xKey &&
    a.yKey === b.yKey &&
    a.showLabels === b.showLabels &&
    a.showGrid === b.showGrid
  )
}

/**
 * The slice of the SQL editor store the save mechanism reads from and writes to.
 * Declared structurally (rather than depending on the concrete store) so the
 * mechanism can be exercised in isolation with a plain fake.
 */
export interface SaveMechanismStore {
  snippets: { [id: string]: StateSnippet | undefined }
  folders: { [id: string]: StateSnippetFolder | undefined }
  removeFolder: (id: string) => void
}

export interface SaveMechanismDeps {
  state: SaveMechanismStore
  upsertContent: (vars: { projectRef: string; payload: UpsertContentPayload }) => Promise<unknown>
  createSQLSnippetFolder: (vars: { projectRef: string; name: string }) => Promise<SnippetFolder>
  updateSQLSnippetFolder: (vars: {
    projectRef: string
    id: string
    name: string
  }) => Promise<unknown>
  /** Invalidate the snippet/folder/count lists for a project. */
  invalidate: (projectRef: string) => Promise<void>
  /** Surface success/error toasts. */
  notify: Notifier
  /** Build the upsert payload. Injectable for testing; defaults to buildUpsertPayload. */
  buildPayload?: typeof buildUpsertPayload
  /** Snippet save debounce in ms. Defaults to 1000. */
  debounceMs?: number
}

export interface SaveSnippetArgs {
  id: string
  projectRef: string
  shouldInvalidate: boolean
}

export interface CreateFolderArgs {
  projectRef: string
  name: string
  /** Id of the local placeholder folder to swap for the persisted one. */
  placeholderId: string
}

export interface UpdateFolderArgs {
  id: string
  projectRef: string
  name: string
}

export interface RunSnippetWriteArgs<T> {
  id: string
  /**
   * Set to true when this write persists the snippet's current loaded store
   * content (e.g. Share, Unshare, Chart, EditorPanel). When true and `write`
   * succeeds, older captured content saves are superseded so they cannot
   * overwrite the newer persisted SQL.
   */
  persistsCurrentContent?: boolean
  /** SQL snapshot written when `persistsCurrentContent` is true. */
  submittedSql?: string
  /** Chart snapshot written when `persistsCurrentContent` is true. */
  submittedChart?: SqlSnippets.Content['chart']
  /** Dynamic chart snapshot reader evaluated after `write` resolves (when merged inside the queue). */
  getSubmittedChart?: () => SqlSnippets.Content['chart'] | undefined
  /** Executes the write inside the per-snippet FIFO queue. */
  write: () => Promise<T>
}

/**
 * The save *mechanism*: it knows how to persist a snippet or folder and how to
 * reflect that in the store (status transitions, list invalidation, folder
 * placeholder swap / rollback). It does NOT decide *when* to save — that policy
 * lives in the store's subscribe today, and moves to a scheduler in a later PR.
 *
 * Dependencies (data-layer calls, query invalidation, notifications, the store,
 * the debounce window) are injected, and the per-snippet debounce cache lives in
 * this factory closure so each instance — and each test — starts clean.
 */
export function createSaveMechanism(deps: SaveMechanismDeps) {
  const {
    state,
    upsertContent,
    createSQLSnippetFolder,
    updateSQLSnippetFolder,
    invalidate,
    notify,
    buildPayload = buildUpsertPayload,
    debounceMs = 1000,
  } = deps

  // Autosave re-attempts on every edit, so a snippet that keeps failing would
  // otherwise toast on each keystroke burst. Notify once per failure streak. Any
  // successful persist (content or favorite) ends the streak.
  const snippetsWithFailureNotified = new Set<string>()

  const saveQueueTails = new Map<string, Promise<void>>()
  const snippetDiscardEpochs = new Map<string, number>()
  const latestFavoriteSeq = new Map<string, number>()
  const nextCaptureSeqById = new Map<string, number>()
  const pendingCaptures = new Map<string, Set<number>>()
  const debouncedCaptureSeq = new Map<string, number>()
  const persistedContentSeq = new Map<string, number>()

  interface PersistCapture {
    captureSeq: number
    captured: CapturedSnippetContent
    discardEpoch: number
    favoriteOverride?: boolean
    favoriteSeq?: number
  }

  type PersistResult = { status: 'skipped' | 'success' } | { status: 'error'; error: unknown }

  function allocateCaptureSeq(id: string): number {
    const next = (nextCaptureSeqById.get(id) ?? 0) + 1
    nextCaptureSeqById.set(id, next)
    return next
  }

  function addPendingCapture(id: string, seq: number) {
    let set = pendingCaptures.get(id)
    if (!set) {
      set = new Set()
      pendingCaptures.set(id, set)
    }
    set.add(seq)
  }

  function removePendingCapture(id: string, seq: number) {
    const set = pendingCaptures.get(id)
    if (!set) return
    set.delete(seq)
    if (set.size === 0) {
      pendingCaptures.delete(id)
    }
  }

  function clearDebouncedCapture(id: string) {
    const seq = debouncedCaptureSeq.get(id)
    if (seq === undefined) return
    debouncedCaptureSeq.delete(id)
    removePendingCapture(id, seq)
  }

  function hasNewerPendingCapture(id: string, seq: number): boolean {
    const set = pendingCaptures.get(id)
    if (!set) return false
    for (const pendingSeq of set) {
      if (pendingSeq > seq) return true
    }
    return false
  }

  /**
   * Serialize async work per snippet id in strict FIFO order. Each caller
   * reserves its queue slot synchronously before awaiting its predecessor so
   * concurrent callers can never overtake each other or corrupt cleanup.
   */
  async function enqueueSave<T>(id: string, task: () => Promise<T>): Promise<T> {
    const previous = saveQueueTails.get(id) ?? Promise.resolve()
    let release!: () => void
    const current = new Promise<void>((resolve) => {
      release = resolve
    })
    saveQueueTails.set(id, current)
    try {
      await previous
      return await task()
    } finally {
      if (saveQueueTails.get(id) === current) {
        saveQueueTails.delete(id)
      }
      release()
    }
  }

  /**
   * Upsert a snippet using the content captured when the save was requested
   * merged with live metadata, and reflect the outcome in its `status`. Shared
   * by the debounced content save and the immediate favorite save — the
   * endpoint has no partial update, so both send the whole snippet.
   */
  function persistSnippet(
    id: string,
    projectRef: string,
    capture: PersistCapture
  ): Promise<PersistResult> {
    return enqueueSave(id, async () => {
      try {
        const currentSnippet = state.snippets[id]?.snippet
        // Re-validate after waiting: discard increments the epoch and clears
        // content, while metadata replacements (share/unshare/move) keep loaded
        // content (including loaded empty SQL '') and must NOT drop this save.
        if (
          (snippetDiscardEpochs.get(id) ?? 0) !== capture.discardEpoch ||
          currentSnippet === undefined ||
          !isLoadedSnippet(currentSnippet)
        ) {
          return { status: 'skipped' }
        }

        // A newer full-content write (e.g. Share/Unshare) already persisted
        // fresher content; skip this stale content-only capture so it cannot
        // overwrite it.
        if (
          capture.favoriteOverride === undefined &&
          capture.captureSeq <= (persistedContentSeq.get(id) ?? 0)
        ) {
          return { status: 'skipped' }
        }

        const snippetToPersist = mergeSnippetWithCapturedContent(
          currentSnippet,
          capture.captured,
          capture.favoriteOverride
        )
        const payload = buildPayload(snippetToPersist, id)
        const submittedSql = snippetToPersist.content.unchecked_sql
        const submittedChart =
          snippetToPersist.type === 'sql' ? snippetToPersist.content.chart : undefined
        const submittedName = snippetToPersist.name
        const submittedFavorite = snippetToPersist.favorite
        const submittedVisibility = snippetToPersist.visibility
        const submittedDescription = snippetToPersist.description
        const submittedFolder = snippetToPersist.folder_id

        try {
          currentSnippet.status = statusOnSaveStart(currentSnippet.status)
          await upsertContent({ projectRef, payload })
          if (capture.captureSeq > (persistedContentSeq.get(id) ?? 0)) {
            persistedContentSeq.set(id, capture.captureSeq)
          }
          // Any successful persist ends the failure-notification streak, even if
          // newer local edits are pending.
          snippetsWithFailureNotified.delete(id)

          // Re-read live snippet in case share/unshare/move replaced the object
          // or discard cleared content while the request was in flight.
          const latestSnippet = state.snippets[id]?.snippet
          const wasDiscarded = (snippetDiscardEpochs.get(id) ?? 0) !== capture.discardEpoch
          if (latestSnippet !== undefined && isLoadedSnippet(latestSnippet) && !wasDiscarded) {
            // If this was the latest favorite toggle, preserve the persisted flag
            // even if a skipSave move replaced the snippet object in flight.
            if (
              capture.favoriteOverride !== undefined &&
              capture.favoriteSeq === latestFavoriteSeq.get(id)
            ) {
              latestSnippet.favorite = capture.favoriteOverride
            }

            const latestChart =
              latestSnippet.type === 'sql' ? latestSnippet.content.chart : undefined
            const unchanged =
              latestSnippet.content.unchecked_sql === submittedSql &&
              areChartsEqual(latestChart, submittedChart) &&
              latestSnippet.name === submittedName &&
              latestSnippet.favorite === submittedFavorite &&
              latestSnippet.visibility === submittedVisibility &&
              latestSnippet.description === submittedDescription &&
              latestSnippet.folder_id === submittedFolder

            // The write succeeded, so the snippet now exists remotely even if it
            // started as 'new'. Newer unpersisted edits or pending captures stay
            // 'unsaved' rather than reverting to 'new' or marking clean.
            latestSnippet.status =
              unchanged && !hasNewerPendingCapture(id, capture.captureSeq)
                ? statusOnSaveSuccess()
                : 'unsaved'
          }
          return { status: 'success' }
        } catch (error) {
          const latestSnippet = state.snippets[id]?.snippet
          const wasDiscarded = (snippetDiscardEpochs.get(id) ?? 0) !== capture.discardEpoch
          if (latestSnippet !== undefined && isLoadedSnippet(latestSnippet) && !wasDiscarded) {
            latestSnippet.status = statusOnSaveError(latestSnippet.status)
          }
          return { status: 'error', error }
        }
      } finally {
        removePendingCapture(id, capture.captureSeq)
      }
    })
  }

  /**
   * Run an external full-snippet write (Share, Unshare, Move, Rename, Chart,
   * EditorPanel) on the same per-snippet FIFO queue as autosave/manual saves.
   * When `persistsCurrentContent` is true, advancing `persistedContentSeq` on
   * success ensures older captured content saves cannot overwrite the newer
   * persisted SQL, and tracks the write in `pendingCaptures` so older saves
   * cannot mark the snippet clean prematurely.
   */
  function runSnippetWrite<T>({
    id,
    persistsCurrentContent = false,
    submittedSql,
    submittedChart,
    getSubmittedChart,
    write,
  }: RunSnippetWriteArgs<T>): Promise<T> {
    if (!persistsCurrentContent) {
      return enqueueSave(id, write)
    }

    const writeSeq = allocateCaptureSeq(id)
    const discardEpoch = snippetDiscardEpochs.get(id) ?? 0
    addPendingCapture(id, writeSeq)

    return enqueueSave(id, async () => {
      try {
        const result = await write()
        if (writeSeq > (persistedContentSeq.get(id) ?? 0)) {
          persistedContentSeq.set(id, writeSeq)
        }
        snippetsWithFailureNotified.delete(id)

        const latestSnippet = state.snippets[id]?.snippet
        const wasDiscarded = (snippetDiscardEpochs.get(id) ?? 0) !== discardEpoch
        if (latestSnippet !== undefined && isLoadedSnippet(latestSnippet) && !wasDiscarded) {
          const effectiveSubmittedChart = getSubmittedChart ? getSubmittedChart() : submittedChart
          const sqlMatches =
            submittedSql === undefined || latestSnippet.content.unchecked_sql === submittedSql
          const chartMatches =
            effectiveSubmittedChart === undefined ||
            areChartsEqual(
              latestSnippet.type === 'sql' ? latestSnippet.content.chart : undefined,
              effectiveSubmittedChart
            )
          latestSnippet.status =
            sqlMatches && chartMatches && !hasNewerPendingCapture(id, writeSeq)
              ? statusOnSaveSuccess()
              : 'unsaved'
        }
        return result
      } finally {
        removePendingCapture(id, writeSeq)
      }
    })
  }

  async function saveSnippet(
    { id, projectRef, shouldInvalidate }: SaveSnippetArgs,
    capture: PersistCapture
  ) {
    if (debouncedCaptureSeq.get(id) === capture.captureSeq) {
      debouncedCaptureSeq.delete(id)
    }
    const result = await persistSnippet(id, projectRef, capture)
    if (result.status === 'success') {
      if (shouldInvalidate) await invalidate(projectRef)
    } else if (result.status === 'error' && !snippetsWithFailureNotified.has(id)) {
      snippetsWithFailureNotified.add(id)
      notify.error(getSnippetSaveErrorMessage(result.error))
    }
  }

  const memoizedSaveSnippet = memoize((_id: string) =>
    debounce(
      (args: SaveSnippetArgs, capture: PersistCapture) => saveSnippet(args, capture),
      debounceMs
    )
  )

  /** Debounced per snippet id; rapid edits to one snippet coalesce to one save. */
  function scheduleSaveSnippet(args: SaveSnippetArgs) {
    const snippet = state.snippets[args.id]?.snippet
    if (snippet === undefined || !isLoadedSnippet(snippet)) {
      if (memoizedSaveSnippet.cache.has(args.id)) {
        memoizedSaveSnippet(args.id).cancel()
      }
      clearDebouncedCapture(args.id)
      return
    }
    clearDebouncedCapture(args.id)
    const captureSeq = allocateCaptureSeq(args.id)
    debouncedCaptureSeq.set(args.id, captureSeq)
    addPendingCapture(args.id, captureSeq)
    const capture: PersistCapture = {
      captureSeq,
      captured: captureSnippetContent(snippet),
      discardEpoch: snippetDiscardEpochs.get(args.id) ?? 0,
    }
    memoizedSaveSnippet(args.id)(args, capture)
  }

  /**
   * Cancel any pending debounced save for `id` and advance its discard epoch so
   * queued saves are skipped and already-issued saves cannot overwrite a
   * discarded or reopened snippet.
   */
  function cancelPendingSave(id: string) {
    if (memoizedSaveSnippet.cache.has(id)) {
      memoizedSaveSnippet(id).cancel()
    }
    clearDebouncedCapture(id)
    snippetDiscardEpochs.set(id, (snippetDiscardEpochs.get(id) ?? 0) + 1)
  }

  /**
   * Persist a snippet's favorite flag immediately, bypassing the debounce and
   * save-mode policy that content edits go through. Any pending debounced
   * content save for this id is cancelled since it would otherwise duplicate
   * this request. `previousFavorite` is the value the caller applied the
   * optimistic change over, so a failed save can roll back to exactly that —
   * rather than inverting whatever the field happens to hold once the request
   * settles, which could be wrong if the flag was toggled again in the meantime.
   * Always invalidates on success — the Favorites nav section is backed by its
   * own `favorite: true` query, not a live filter over this store, so it won't
   * otherwise notice the flag changed.
   */
  async function saveFavorite({
    id,
    projectRef,
    previousFavorite,
  }: {
    id: string
    projectRef: string
    previousFavorite: boolean
  }) {
    if (memoizedSaveSnippet.cache.has(id)) {
      memoizedSaveSnippet(id).cancel()
    }
    clearDebouncedCapture(id)

    const snippet = state.snippets[id]?.snippet
    const favoriteSeq = (latestFavoriteSeq.get(id) ?? 0) + 1
    latestFavoriteSeq.set(id, favoriteSeq)

    if (snippet === undefined || !isLoadedSnippet(snippet)) {
      if (snippet !== undefined) snippet.favorite = previousFavorite
      return
    }

    const captureSeq = allocateCaptureSeq(id)
    addPendingCapture(id, captureSeq)
    const capture: PersistCapture = {
      captureSeq,
      captured: captureSnippetContent(snippet),
      discardEpoch: snippetDiscardEpochs.get(id) ?? 0,
      favoriteOverride: snippet.favorite,
      favoriteSeq,
    }

    const result = await persistSnippet(id, projectRef, capture)
    if (result.status === 'success') {
      await invalidate(projectRef)
    } else if (result.status === 'error') {
      notify.error(
        `Failed to update favorite: ${getErrorMessage(result.error) ?? GENERIC_ERROR_MESSAGE}`
      )
      if (latestFavoriteSeq.get(id) === favoriteSeq) {
        const current = state.snippets[id]?.snippet
        if (current) current.favorite = previousFavorite
      }
    } else if (latestFavoriteSeq.get(id) === favoriteSeq) {
      const current = state.snippets[id]?.snippet
      if (current) current.favorite = previousFavorite
    }
  }

  async function createFolder({ projectRef, name, placeholderId }: CreateFolderArgs) {
    try {
      const folder = await createSQLSnippetFolder({ projectRef, name })
      notify.success('Successfully created folder')
      // Swap the local placeholder for the persisted folder.
      state.removeFolder(placeholderId)
      state.folders[folder.id] = { projectRef, status: 'idle', folder }
    } catch (error: unknown) {
      notify.error(`Failed to save folder: ${getErrorMessage(error) ?? GENERIC_ERROR_MESSAGE}`)
      // Roll back the placeholder — there is no persisted folder to keep.
      state.removeFolder(placeholderId)
    }
  }

  async function updateFolder({ id, projectRef, name }: UpdateFolderArgs) {
    const storeFolder = state.folders[id]
    if (!storeFolder) return

    try {
      await updateSQLSnippetFolder({ projectRef, id, name })
      notify.success('Successfully updated folder')
    } catch (error: unknown) {
      notify.error(`Failed to save folder: ${getErrorMessage(error) ?? GENERIC_ERROR_MESSAGE}`)
      // Roll back the optimistic rename to this folder's own previous name.
      if (storeFolder.previousName !== undefined) {
        storeFolder.folder.name = storeFolder.previousName
      }
    } finally {
      storeFolder.status = 'idle'
      storeFolder.previousName = undefined
    }
  }

  return {
    /** Schedule a debounced save of the snippet with the given id. */
    saveSnippet: scheduleSaveSnippet,
    /** Persist a snippet's favorite flag immediately. */
    saveFavorite,
    /** Cancel any pending or queued save for the given snippet id. */
    cancelPendingSave,
    /** Run an external snippet write coordinated with the per-snippet save queue. */
    runSnippetWrite,
    /** Persist a new folder, swapping out its local placeholder. */
    createFolder,
    /** Persist a folder rename. */
    updateFolder,
  }
}

export type SaveMechanism = ReturnType<typeof createSaveMechanism>
