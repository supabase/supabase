import { untrustedSql } from '@supabase/pg-meta'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { useEffect } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { MoveQueryModal } from './MoveQueryModal'
import type { UpsertContentPayload } from '@/data/content/content-upsert-mutation'
import type { SnippetWithContent } from '@/data/content/sql-folders-query'
import {
  SqlEditorSaveCoordinatorProvider,
  useSqlEditorSaveCoordinator,
} from '@/state/sql-editor/sql-editor-save-coordinator'
import { sqlEditorState } from '@/state/sql-editor/sql-editor-state'
import { createTabsState, TabsStateContext } from '@/state/tabs'

const { upsertContentMock, getSqlSnippetByIdMock, toastErrorMock, toastSuccessMock } = vi.hoisted(
  () => ({
    upsertContentMock: vi.fn<
      (vars: { projectRef: string; payload: UpsertContentPayload }) => Promise<null>
    >(async () => null),
    getSqlSnippetByIdMock: vi.fn(),
    toastErrorMock: vi.fn(),
    toastSuccessMock: vi.fn(),
  })
)

vi.mock('common', async (importOriginal) => {
  const actual = await importOriginal<typeof import('common')>()
  return {
    ...actual,
    IS_PLATFORM: true,
    useParams: () => ({ ref: 'default' }),
  }
})

vi.mock('@tanstack/react-router', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@tanstack/react-router')>()
  return {
    ...actual,
    useNavigate: () => vi.fn(),
  }
})

vi.mock('sonner', () => ({
  toast: {
    error: toastErrorMock,
    success: toastSuccessMock,
  },
}))

vi.mock('@/data/content/content-upsert-mutation', async () => {
  const { useMutation } = await import('@tanstack/react-query')
  return {
    upsertContent: upsertContentMock,
    useContentUpsertMutation: (options?: {
      onError?: (err: unknown, vars: unknown, ctx: unknown) => void
      onSuccess?: (data: unknown, vars: unknown, ctx: unknown) => void
    }) =>
      useMutation({
        mutationFn: (vars: { projectRef: string; payload: UpsertContentPayload }) =>
          upsertContentMock(vars),
        onError: options?.onError,
        onSuccess: options?.onSuccess,
      }),
  }
})

vi.mock('@/data/content/content-id-query', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/data/content/content-id-query')>()
  return {
    ...actual,
    getSqlSnippetById: getSqlSnippetByIdMock,
  }
})

vi.mock('@/components/interfaces/App/FeaturePreview/FeaturePreviewContext', () => ({
  useIsSqlEditorManualSaveEnabled: () => true,
}))

vi.mock('@/lib/telemetry/track', () => ({
  useTrack: () => vi.fn(),
}))

function createDeferred<T = void>() {
  let resolve!: (value: T | PromiseLike<T>) => void
  let reject!: (reason?: unknown) => void
  const promise = new Promise<T>((res, rej) => {
    resolve = res
    reject = rej
  })
  return { promise, resolve, reject }
}

const SNIPPET_ID = 'move-snippet-1'

function makeSnippet(sql: string, folder_id: string | null = 'folder-1'): SnippetWithContent {
  return {
    id: SNIPPET_ID,
    type: 'sql',
    name: 'Move me',
    description: '',
    visibility: 'user',
    project_id: 1,
    owner_id: 1,
    folder_id,
    favorite: false,
    inserted_at: '2026-01-01T00:00:00.000Z',
    updated_at: '2026-01-01T00:00:00.000Z',
    status: 'saved',
    content: {
      content_id: SNIPPET_ID,
      schema_version: '1',
      unchecked_sql: untrustedSql(sql),
    },
  }
}

function renderMoveModal(snippetProp: SnippetWithContent, onClose = vi.fn()) {
  let coordinatorRef!: ReturnType<typeof useSqlEditorSaveCoordinator>
  function CaptureCoordinator() {
    const coordinator = useSqlEditorSaveCoordinator()
    useEffect(() => {
      coordinatorRef = coordinator
    }, [coordinator])
    return null
  }
  const queryClient = new QueryClient({ defaultOptions: { mutations: { retry: false } } })
  const tabsStore = createTabsState('default')
  render(
    <QueryClientProvider client={queryClient}>
      <TabsStateContext.Provider value={tabsStore}>
        <SqlEditorSaveCoordinatorProvider>
          <CaptureCoordinator />
          <MoveQueryModal visible snippets={[snippetProp]} onClose={onClose} />
        </SqlEditorSaveCoordinatorProvider>
      </TabsStateContext.Provider>
    </QueryClientProvider>
  )
  return { getCoordinator: () => coordinatorRef, onClose }
}

describe('MoveQueryModal queue locking and content freshness', () => {
  beforeEach(() => {
    upsertContentMock.mockReset()
    upsertContentMock.mockResolvedValue(null)
    getSqlSnippetByIdMock.mockReset()
    toastErrorMock.mockReset()
    toastSuccessMock.mockReset()
    sqlEditorState.folders = {
      'folder-1': {
        projectRef: 'default',
        status: 'idle',
        folder: { id: 'folder-1', name: 'Folder 1', owner_id: 1, project_id: 1, parent_id: null },
      },
      'folder-2': {
        projectRef: 'default',
        status: 'idle',
        folder: { id: 'folder-2', name: 'Folder 2', owner_id: 1, project_id: 1, parent_id: null },
      },
    }
    sqlEditorState.snippets = {
      [SNIPPET_ID]: {
        projectRef: 'default',
        splitSizes: [50, 50],
        snippet: makeSnippet('v1', 'folder-1'),
      },
    }
  })

  it('locks Move, Cancel, and folder selector while waiting in the queue and ignores duplicate submissions', async () => {
    const slowWrite = createDeferred<void>()
    const onClose = vi.fn()
    const { getCoordinator } = renderMoveModal(makeSnippet('v1', 'folder-1'), onClose)
    await waitFor(() => expect(getCoordinator()).toBeDefined())

    const slowTask = getCoordinator().runSnippetWrite({
      id: SNIPPET_ID,
      persistsCurrentContent: false,
      write: () => slowWrite.promise,
    })

    // Select Folder 2 so Move button is enabled.
    fireEvent.click(screen.getByRole('button', { name: /Folder 1/ }))
    fireEvent.click(await screen.findByText('Folder 2'))

    const moveButton = screen.getByRole('button', { name: 'Move file' })
    const cancelButton = screen.getByRole('button', { name: 'Cancel' })
    const folderPicker = screen.getByRole('button', { name: 'Folder 2' })

    fireEvent.click(moveButton)
    // Attempt duplicate submission immediately while queued.
    fireEvent.submit(moveButton.closest('form')!)

    await waitFor(() => {
      expect(moveButton).toBeDisabled()
      expect(cancelButton).toBeDisabled()
      expect(folderPicker).toBeDisabled()
    })
    expect(upsertContentMock).not.toHaveBeenCalled()

    await act(async () => {
      slowWrite.resolve()
      await slowTask
    })

    await waitFor(() => expect(onClose).toHaveBeenCalledTimes(1))
    expect(upsertContentMock).toHaveBeenCalledTimes(1)
    expect(upsertContentMock.mock.calls[0]?.[0].payload).toMatchObject({
      folder_id: 'folder-2',
      content: { unchecked_sql: 'v1' },
    })
  })

  it('restores Move and Cancel buttons if the move request fails', async () => {
    upsertContentMock.mockRejectedValueOnce(new Error('move failed'))
    const onClose = vi.fn()
    renderMoveModal(makeSnippet('v1', 'folder-1'), onClose)

    fireEvent.click(screen.getByRole('button', { name: /Folder 1/ }))
    fireEvent.click(await screen.findByText('Folder 2'))
    fireEvent.click(screen.getByRole('button', { name: 'Move file' }))

    await waitFor(() =>
      expect(toastErrorMock).toHaveBeenCalledWith('Failed to move query: move failed')
    )
    expect(onClose).not.toHaveBeenCalled()
    expect(screen.getByRole('button', { name: 'Move file' })).not.toBeDisabled()
    expect(screen.getByRole('button', { name: 'Cancel' })).not.toBeDisabled()
  })

  it('uses clean store content instead of a stale content-bearing snippet prop', async () => {
    sqlEditorState.snippets[SNIPPET_ID].snippet = makeSnippet('latest-saved-sql', 'folder-1')
    const staleProp = makeSnippet('stale-prop-sql', 'folder-1')
    const onClose = vi.fn()
    renderMoveModal(staleProp, onClose)

    fireEvent.click(screen.getByRole('button', { name: /Folder 1/ }))
    fireEvent.click(await screen.findByText('Folder 2'))
    fireEvent.click(screen.getByRole('button', { name: 'Move file' }))

    await waitFor(() => expect(onClose).toHaveBeenCalledTimes(1))
    expect(upsertContentMock.mock.calls[0]?.[0].payload.content).toMatchObject({
      unchecked_sql: 'latest-saved-sql',
    })
  })

  it('fetches persisted server content instead of leaking unsaved local edits in manual mode', async () => {
    sqlEditorState.snippets[SNIPPET_ID].snippet = {
      ...makeSnippet('unsaved-local-sql', 'folder-1'),
      status: 'unsaved',
    }
    getSqlSnippetByIdMock.mockResolvedValueOnce(makeSnippet('server-saved-sql', 'folder-1'))
    const onClose = vi.fn()
    renderMoveModal(makeSnippet('stale-prop-sql', 'folder-1'), onClose)

    fireEvent.click(screen.getByRole('button', { name: /Folder 1/ }))
    fireEvent.click(await screen.findByText('Folder 2'))
    fireEvent.click(screen.getByRole('button', { name: 'Move file' }))

    await waitFor(() => expect(onClose).toHaveBeenCalledTimes(1))
    expect(getSqlSnippetByIdMock).toHaveBeenCalledWith({ projectRef: 'default', id: SNIPPET_ID })
    expect(upsertContentMock.mock.calls[0]?.[0].payload.content).toMatchObject({
      unchecked_sql: 'server-saved-sql',
    })
  })
})
