import { untrustedSql } from '@supabase/pg-meta'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { useEffect } from 'react'
import { TooltipProvider } from 'ui'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { EditorPanel } from './EditorPanel'
import type { UpsertContentPayload } from '@/data/content/content-upsert-mutation'
import { editorPanelState } from '@/state/editor-panel-state'
import {
  SqlEditorSaveCoordinatorProvider,
  useSqlEditorSaveCoordinator,
} from '@/state/sql-editor/sql-editor-save-coordinator'
import { createTabsState, TabsStateContext } from '@/state/tabs'

const { upsertContentMock } = vi.hoisted(() => ({
  upsertContentMock: vi.fn<
    (vars: { projectRef: string; payload: UpsertContentPayload }) => Promise<null>
  >(async () => null),
}))

vi.mock('common', async (importOriginal) => {
  const actual = await importOriginal<typeof import('common')>()
  return {
    ...actual,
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

vi.mock('@/data/content/content-query', () => ({
  useContentQuery: () => ({
    data: {
      content: [
        {
          id: 'ep-snippet-1',
          type: 'sql',
          name: 'Panel snippet',
          description: '',
          visibility: 'user',
          project_id: 1,
          owner_id: 1,
          content: {
            content_id: 'ep-snippet-1',
            schema_version: '1',
            unchecked_sql: untrustedSql('select 1'),
          },
        },
      ],
    },
    isPending: false,
  }),
}))

vi.mock('@/data/content/content-id-query', () => ({
  useContentIdQuery: () => ({
    data: {
      id: 'ep-snippet-1',
      type: 'sql',
      name: 'Panel snippet',
      description: '',
      visibility: 'user',
      project_id: 1,
      owner_id: 1,
      content: {
        content_id: 'ep-snippet-1',
        schema_version: '1',
        unchecked_sql: untrustedSql('select 1'),
      },
    },
    isPending: false,
  }),
}))

vi.mock('@/data/sql/execute-sql-mutation', () => ({
  useExecuteSqlMutation: () => ({ mutate: vi.fn(), isPending: false }),
}))

vi.mock('@/hooks/misc/useSelectedOrganization', () => ({
  useSelectedOrganizationQuery: () => ({ data: { slug: 'org' } }),
}))

vi.mock('@/hooks/misc/useSelectedProject', () => ({
  useSelectedProjectQuery: () => ({ data: { id: 1, ref: 'default' } }),
}))

vi.mock('@/lib/profile', () => ({
  useProfile: () => ({ profile: { id: 1 } }),
}))

vi.mock('@/components/interfaces/App/FeaturePreview/FeaturePreviewContext', () => ({
  useIsExplorerEnabled: () => false,
  useIsSqlEditorManualSaveEnabled: () => true,
}))

vi.mock('@/components/interfaces/SQLEditor/useAddDefinitions', () => ({
  useAddDefinitions: vi.fn(),
}))

vi.mock('@/state/shortcuts/useIsShortcutEnabled', () => ({
  useIsShortcutEnabled: () => false,
}))

vi.mock('../AIEditor', () => ({
  AIEditor: ({ value, onChange }: { value: string; onChange: (next: string) => void }) => (
    <textarea aria-label="SQL editor" value={value} onChange={(e) => onChange(e.target.value)} />
  ),
}))

vi.mock('../DataGridResults', () => ({
  DataGridResults: () => null,
}))

vi.mock('./SaveSnippetDialog', () => ({
  SaveSnippetDialog: () => null,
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

describe('EditorPanel Update snippet queue pending state', () => {
  beforeEach(() => {
    upsertContentMock.mockReset()
    upsertContentMock.mockResolvedValue(null)
    editorPanelState.setValue(untrustedSql('select 1'))
    editorPanelState.activeSnippetId = 'ep-snippet-1'
    editorPanelState.results = undefined
    editorPanelState.error = undefined
  })

  it('disables and marks Update snippet loading while waiting in the queue and prevents duplicate clicks', async () => {
    const slowWrite = createDeferred<void>()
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
        <TooltipProvider>
          <TabsStateContext.Provider value={tabsStore}>
            <SqlEditorSaveCoordinatorProvider>
              <CaptureCoordinator />
              <EditorPanel />
            </SqlEditorSaveCoordinatorProvider>
          </TabsStateContext.Provider>
        </TooltipProvider>
      </QueryClientProvider>
    )

    await waitFor(() => expect(coordinatorRef).toBeDefined())
    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'Update snippet' })).toBeInTheDocument()
    )

    // Edit SQL so Update snippet becomes enabled.
    fireEvent.change(screen.getByLabelText('SQL editor'), { target: { value: 'select 2' } })
    const updateButton = screen.getByRole('button', { name: 'Update snippet' })
    await waitFor(() => expect(updateButton).not.toBeDisabled())

    // Occupy the snippet queue with a slow write.
    const slowTask = coordinatorRef.runSnippetWrite({
      id: 'ep-snippet-1',
      persistsCurrentContent: false,
      write: () => slowWrite.promise,
    })

    fireEvent.click(updateButton)
    // Duplicate click while queued must be ignored.
    fireEvent.click(updateButton)

    expect(updateButton).toBeDisabled()
    expect(upsertContentMock).not.toHaveBeenCalled()

    await act(async () => {
      slowWrite.resolve()
      await slowTask
    })

    await waitFor(() => expect(upsertContentMock).toHaveBeenCalledTimes(1))
    expect(upsertContentMock.mock.calls[0]?.[0].payload.content).toMatchObject({
      unchecked_sql: 'select 2',
    })
  })

  it('re-enables Update snippet after a failed queued save', async () => {
    upsertContentMock.mockRejectedValueOnce(new Error('update failed'))
    const queryClient = new QueryClient({ defaultOptions: { mutations: { retry: false } } })
    const tabsStore = createTabsState('default')
    render(
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <TabsStateContext.Provider value={tabsStore}>
            <SqlEditorSaveCoordinatorProvider>
              <EditorPanel />
            </SqlEditorSaveCoordinatorProvider>
          </TabsStateContext.Provider>
        </TooltipProvider>
      </QueryClientProvider>
    )

    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'Update snippet' })).toBeInTheDocument()
    )
    fireEvent.change(screen.getByLabelText('SQL editor'), { target: { value: 'select 3' } })
    const updateButton = screen.getByRole('button', { name: 'Update snippet' })
    await waitFor(() => expect(updateButton).not.toBeDisabled())

    fireEvent.click(updateButton)
    await waitFor(() => expect(upsertContentMock).toHaveBeenCalledTimes(1))
    await waitFor(() => expect(updateButton).not.toBeDisabled())
  })
})
