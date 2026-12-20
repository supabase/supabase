import { untrustedSql } from '@supabase/pg-meta'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { useEffect } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { ShareSnippetModal } from './ShareSnippetModal'
import { UnshareSnippetModal } from './UnshareSnippetModal'
import type { UpsertContentPayload } from '@/data/content/content-upsert-mutation'
import type { Snippet } from '@/data/content/sql-folders-query'
import {
  SqlEditorSaveCoordinatorProvider,
  useSqlEditorSaveCoordinator,
} from '@/state/sql-editor/sql-editor-save-coordinator'
import { sqlEditorState } from '@/state/sql-editor/sql-editor-state'
import { createTabsState, TabsStateContext } from '@/state/tabs'

const { upsertContentMock, getContentByIdMock, toastErrorMock, toastSuccessMock } = vi.hoisted(
  () => ({
    upsertContentMock: vi.fn<
      (vars: { projectRef: string; payload: UpsertContentPayload }) => Promise<null>
    >(async () => null),
    getContentByIdMock: vi.fn(),
    toastErrorMock: vi.fn(),
    toastSuccessMock: vi.fn(),
  })
)

vi.mock('common', async (importOriginal) => {
  const actual = await importOriginal<typeof import('common')>()
  return {
    ...actual,
    useParams: () => ({ ref: 'default' }),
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
    getContentById: getContentByIdMock,
  }
})

vi.mock('@/components/interfaces/App/FeaturePreview/FeaturePreviewContext', () => ({
  useIsSqlEditorManualSaveEnabled: () => true,
}))

vi.mock('@/lib/telemetry/track', () => ({
  useTrack: () => vi.fn(),
}))

function createDeferred<T = null>() {
  let resolve!: (value: T | PromiseLike<T>) => void
  let reject!: (reason?: unknown) => void
  const promise = new Promise<T>((res, rej) => {
    resolve = res
    reject = rej
  })
  return { promise, resolve, reject }
}

const SNIPPET_ID = 'share-snippet-1'

function makeSnippet(overrides: Partial<Snippet> = {}): Snippet {
  return {
    id: SNIPPET_ID,
    type: 'sql',
    name: 'Shared query',
    description: '',
    visibility: 'user',
    project_id: 1,
    owner_id: 1,
    folder_id: null,
    favorite: false,
    inserted_at: '2026-01-01T00:00:00.000Z',
    updated_at: '2026-01-01T00:00:00.000Z',
    ...overrides,
  }
}

function seedStoreSnippet(
  sql: string | undefined,
  overrides: { visibility?: 'user' | 'project'; status?: 'saved' | 'unsaved' } = {}
) {
  sqlEditorState.snippets = {
    [SNIPPET_ID]: {
      projectRef: 'default',
      splitSizes: [50, 50],
      snippet: {
        ...makeSnippet({ visibility: overrides.visibility ?? 'user' }),
        type: 'sql',
        status: overrides.status ?? 'saved',
        content:
          sql === undefined
            ? undefined
            : {
                content_id: SNIPPET_ID,
                schema_version: '1',
                unchecked_sql: untrustedSql(sql),
              },
      },
    },
  }
}

function renderWithCoordinator(ui: React.ReactNode) {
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
  const rendered = render(
    <QueryClientProvider client={queryClient}>
      <TabsStateContext.Provider value={tabsStore}>
        <SqlEditorSaveCoordinatorProvider>
          <CaptureCoordinator />
          {ui}
        </SqlEditorSaveCoordinatorProvider>
      </TabsStateContext.Provider>
    </QueryClientProvider>
  )
  return { ...rendered, getCoordinator: () => coordinatorRef }
}

describe('ShareSnippetModal and UnshareSnippetModal', () => {
  beforeEach(() => {
    upsertContentMock.mockReset()
    upsertContentMock.mockResolvedValue(null)
    getContentByIdMock.mockReset()
    toastErrorMock.mockReset()
    toastSuccessMock.mockReset()
    sqlEditorState.needsSaving.clear()
  })

  it('preserves chart changes committed by a preceding queue entry during Share without persisting later unsaved SQL', async () => {
    seedStoreSnippet('v1', { visibility: 'user' })
    const slowSave = createDeferred<void>()
    const onClose = vi.fn()

    const { getCoordinator } = renderWithCoordinator(
      <ShareSnippetModal snippet={makeSnippet({ visibility: 'user' })} onClose={onClose} />
    )
    await waitFor(() => expect(getCoordinator()).toBeDefined())

    // Preceding slow save occupies the queue, followed by a queued chart update
    // whose store chart update lands while Share waits in the queue.
    const slowTask = getCoordinator().runSnippetWrite({
      id: SNIPPET_ID,
      persistsCurrentContent: false,
      write: () => slowSave.promise,
    })
    const chartTask = getCoordinator().runSnippetWrite({
      id: SNIPPET_ID,
      persistsCurrentContent: true,
      submittedSql: 'v1',
      submittedChart: { type: 'line', cumulative: true, xKey: 'day', yKey: 'total' },
      write: async () => {
        const live = sqlEditorState.snippets[SNIPPET_ID].snippet
        if (live.type === 'sql' && live.content) {
          live.content = {
            ...live.content,
            chart: { type: 'line', cumulative: true, xKey: 'day', yKey: 'total' },
          }
        }
      },
    })

    // User clicks Share while slowTask + chartTask are pending (chart not yet in store).
    fireEvent.click(screen.getByRole('button', { name: 'Share query' }))

    // User edits SQL to v2 AFTER clicking Share (manual mode: must stay local/unsaved).
    sqlEditorState.setSql({ id: SNIPPET_ID, sql: 'v2' })

    await act(async () => {
      slowSave.resolve()
      await slowTask
      await chartTask
    })

    await waitFor(() => expect(onClose).toHaveBeenCalledTimes(1))
    expect(upsertContentMock).toHaveBeenCalledTimes(1)
    expect(upsertContentMock.mock.calls[0]?.[0].payload).toMatchObject({
      visibility: 'project',
      folder_id: null,
      content: {
        unchecked_sql: 'v1',
        chart: { type: 'line', cumulative: true, xKey: 'day', yKey: 'total' },
      },
    })
    expect(sqlEditorState.snippets[SNIPPET_ID].snippet.content?.unchecked_sql).toBe('v2')
    expect(sqlEditorState.snippets[SNIPPET_ID].snippet.status).toBe('unsaved')
  })

  it('preserves chart changes committed by a preceding queue entry during Unshare without persisting later unsaved SQL', async () => {
    seedStoreSnippet('v1', { visibility: 'project' })
    const slowSave = createDeferred<void>()
    const onClose = vi.fn()

    const { getCoordinator } = renderWithCoordinator(
      <UnshareSnippetModal snippet={makeSnippet({ visibility: 'project' })} onClose={onClose} />
    )
    await waitFor(() => expect(getCoordinator()).toBeDefined())

    const slowTask = getCoordinator().runSnippetWrite({
      id: SNIPPET_ID,
      persistsCurrentContent: false,
      write: () => slowSave.promise,
    })
    const chartTask = getCoordinator().runSnippetWrite({
      id: SNIPPET_ID,
      persistsCurrentContent: true,
      submittedSql: 'v1',
      submittedChart: { type: 'bar', cumulative: false, xKey: 'status', yKey: 'cnt' },
      write: async () => {
        const live = sqlEditorState.snippets[SNIPPET_ID].snippet
        if (live.type === 'sql' && live.content) {
          live.content = {
            ...live.content,
            chart: { type: 'bar', cumulative: false, xKey: 'status', yKey: 'cnt' },
          }
        }
      },
    })

    fireEvent.click(screen.getByRole('button', { name: 'Unshare query' }))
    sqlEditorState.setSql({ id: SNIPPET_ID, sql: 'v2' })

    await act(async () => {
      slowSave.resolve()
      await slowTask
      await chartTask
    })

    await waitFor(() => expect(onClose).toHaveBeenCalledTimes(1))
    expect(upsertContentMock).toHaveBeenCalledTimes(1)
    expect(upsertContentMock.mock.calls[0]?.[0].payload).toMatchObject({
      visibility: 'user',
      folder_id: null,
      content: {
        unchecked_sql: 'v1',
        chart: { type: 'bar', cumulative: false, xKey: 'status', yKey: 'cnt' },
      },
    })
    expect(sqlEditorState.snippets[SNIPPET_ID].snippet.content?.unchecked_sql).toBe('v2')
    expect(sqlEditorState.snippets[SNIPPET_ID].snippet.status).toBe('unsaved')
  })

  it('shows a distinct error toast and re-enables confirmation when Unshare fails to fetch unloaded content', async () => {
    seedStoreSnippet(undefined, { visibility: 'project' })
    getContentByIdMock.mockRejectedValueOnce(new Error('fetch exploded'))

    renderWithCoordinator(
      <UnshareSnippetModal snippet={makeSnippet({ visibility: 'project' })} onClose={vi.fn()} />
    )

    fireEvent.click(screen.getByRole('button', { name: 'Unshare query' }))

    await waitFor(() => expect(toastErrorMock).toHaveBeenCalledTimes(1))
    expect(toastErrorMock).toHaveBeenCalledWith('Failed to load snippet content: fetch exploded')
    expect(upsertContentMock).not.toHaveBeenCalled()
    expect(screen.getByRole('button', { name: 'Unshare query' })).not.toBeDisabled()
  })

  it('shows a distinct error toast and re-enables confirmation when Share fails to fetch unloaded content', async () => {
    seedStoreSnippet(undefined, { visibility: 'user' })
    getContentByIdMock.mockRejectedValueOnce(new Error('share fetch failed'))

    renderWithCoordinator(
      <ShareSnippetModal snippet={makeSnippet({ visibility: 'user' })} onClose={vi.fn()} />
    )

    fireEvent.click(screen.getByRole('button', { name: 'Share query' }))

    await waitFor(() => expect(toastErrorMock).toHaveBeenCalledTimes(1))
    expect(toastErrorMock).toHaveBeenCalledWith(
      'Failed to load snippet content: share fetch failed'
    )
    expect(upsertContentMock).not.toHaveBeenCalled()
    expect(screen.getByRole('button', { name: 'Share query' })).not.toBeDisabled()
  })

  it('shares a loaded snippet with empty SQL without fetching from the server', async () => {
    seedStoreSnippet('', { visibility: 'user' })
    const onClose = vi.fn()

    renderWithCoordinator(
      <ShareSnippetModal snippet={makeSnippet({ visibility: 'user' })} onClose={onClose} />
    )

    fireEvent.click(screen.getByRole('button', { name: 'Share query' }))

    await waitFor(() => expect(onClose).toHaveBeenCalledTimes(1))
    expect(getContentByIdMock).not.toHaveBeenCalled()
    expect(upsertContentMock.mock.calls[0]?.[0].payload.content).toMatchObject({
      unchecked_sql: '',
    })
  })
})
