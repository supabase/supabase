import { untrustedSql } from '@supabase/pg-meta'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, render, waitFor } from '@testing-library/react'
import { LOCAL_STORAGE_KEYS } from 'common'
import { useEffect } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import {
  SqlEditorSaveCoordinatorProvider,
  useSqlEditorSaveCoordinator,
} from './sql-editor-save-coordinator'
import { sqlEditorState } from './sql-editor-state'
import type { SnippetWithContent } from '@/data/content/sql-folders-query'
import { createTabsState, TabsStateContext } from '@/state/tabs'

const { upsertContentMock } = vi.hoisted(() => ({
  upsertContentMock: vi.fn(
    async (_vars: { payload: { content: { unchecked_sql?: string } } }): Promise<null> => null
  ),
}))

vi.mock('@/data/content/content-upsert-mutation', () => ({
  upsertContent: upsertContentMock,
}))

vi.mock('@/components/interfaces/App/FeaturePreview/FeaturePreviewContext', () => ({
  useIsSqlEditorManualSaveEnabled: () => true,
}))

const SNIPPET_ID = 'snippet-a'

const renderCoordinator = () => {
  const tabsStore = createTabsState('default')
  tabsStore.addTab({
    id: `sql-${SNIPPET_ID}`,
    type: 'sql',
    label: 'Snippet A',
    isPreview: false,
    metadata: { sqlId: SNIPPET_ID },
  })

  render(
    <QueryClientProvider client={new QueryClient()}>
      <TabsStateContext.Provider value={tabsStore}>
        <SqlEditorSaveCoordinatorProvider>{null}</SqlEditorSaveCoordinatorProvider>
      </TabsStateContext.Provider>
    </QueryClientProvider>
  )

  return tabsStore
}

describe('SqlEditorSaveCoordinatorProvider close confirmation', () => {
  beforeEach(() => {
    localStorage.clear()
    sqlEditorState.snippets[SNIPPET_ID] = {
      projectRef: 'default',
      snippet: { id: SNIPPET_ID, status: 'unsaved' } as SnippetWithContent,
    } as (typeof sqlEditorState.snippets)[string]
  })

  it('asks to confirm closing a snippet with unsaved edits by default', async () => {
    const tabsStore = renderCoordinator()

    await waitFor(() =>
      expect(tabsStore.getCloseConfirmation([`sql-${SNIPPET_ID}`])).toMatchObject({
        title: 'Unsaved changes',
      })
    )
  })

  it('closes without asking once the user has opted out', async () => {
    localStorage.setItem(LOCAL_STORAGE_KEYS.SQL_EDITOR_CONFIRM_UNSAVED_CHANGES, 'false')
    const tabsStore = renderCoordinator()

    // Passes only once the stored value loads: the default is to confirm.
    await waitFor(() => expect(tabsStore.getCloseConfirmation([`sql-${SNIPPET_ID}`])).toBeNull())
  })

  it('turns the confirmation off when the opt-out is chosen', async () => {
    const tabsStore = renderCoordinator()

    await waitFor(() =>
      expect(tabsStore.getCloseConfirmation([`sql-${SNIPPET_ID}`])?.optOut).toBeDefined()
    )

    act(() => tabsStore.getCloseConfirmation([`sql-${SNIPPET_ID}`])?.optOut?.onOptOut())

    expect(localStorage.getItem(LOCAL_STORAGE_KEYS.SQL_EDITOR_CONFIRM_UNSAVED_CHANGES)).toBe(
      'false'
    )
    await waitFor(() => expect(tabsStore.getCloseConfirmation([`sql-${SNIPPET_ID}`])).toBeNull())
  })

  it('cancels a pending debounced save and clears content when a dirty tab closes in manual mode', async () => {
    upsertContentMock.mockClear()
    sqlEditorState.snippets[SNIPPET_ID] = {
      projectRef: 'default',
      splitSizes: [50, 50],
      snippet: {
        id: SNIPPET_ID,
        type: 'sql',
        name: 'Snippet A',
        description: '',
        visibility: 'user',
        project_id: 1,
        owner_id: 1,
        folder_id: null,
        favorite: false,
        inserted_at: '2024-01-01T00:00:00.000Z',
        updated_at: '2024-01-01T00:00:00.000Z',
        status: 'unsaved',
        content: {
          content_id: SNIPPET_ID,
          schema_version: '1',
          unchecked_sql: untrustedSql('select 1'),
        },
      },
    }
    sqlEditorState.needsSaving.set(SNIPPET_ID, true)

    let requestSave!: (id: string) => void
    function CaptureSave() {
      const coordinator = useSqlEditorSaveCoordinator()
      useEffect(() => {
        requestSave = coordinator.requestSave
      }, [coordinator])
      return null
    }

    const tabsStore = createTabsState('default')
    const tabId = `sql-${SNIPPET_ID}`
    tabsStore.addTab({
      id: tabId,
      type: 'sql',
      label: 'Snippet A',
      isPreview: false,
      metadata: { sqlId: SNIPPET_ID },
    })

    render(
      <QueryClientProvider client={new QueryClient()}>
        <TabsStateContext.Provider value={tabsStore}>
          <SqlEditorSaveCoordinatorProvider>
            <CaptureSave />
          </SqlEditorSaveCoordinatorProvider>
        </TabsStateContext.Provider>
      </QueryClientProvider>
    )

    await waitFor(() => expect(requestSave).toBeDefined())
    await waitFor(() => expect(tabsStore.getCloseConfirmation([tabId])).not.toBeNull())

    vi.useFakeTimers()
    try {
      // Queue a debounced manual save, then close (discard) the tab before it fires.
      act(() => {
        requestSave(SNIPPET_ID)
        tabsStore.closeTabs([tabId])
      })

      expect(sqlEditorState.snippets[SNIPPET_ID].snippet.content).toBeUndefined()
      expect(sqlEditorState.snippets[SNIPPET_ID].snippet.status).toBe('saved')
      expect(sqlEditorState.needsSaving.has(SNIPPET_ID)).toBe(false)

      await vi.runAllTimersAsync()
      expect(upsertContentMock).not.toHaveBeenCalled()
    } finally {
      vi.useRealTimers()
    }
  })

  it('keeps close confirmation active when Save A (v0) resolves while debounced Save B (v1) is pending after Undo', async () => {
    let finishA!: () => void
    upsertContentMock.mockClear()
    upsertContentMock.mockImplementationOnce(
      () =>
        new Promise<null>((resolve) => {
          finishA = () => resolve(null)
        })
    )
    sqlEditorState.snippets[SNIPPET_ID] = {
      projectRef: 'default',
      splitSizes: [50, 50],
      snippet: {
        id: SNIPPET_ID,
        type: 'sql',
        name: 'Snippet A',
        description: '',
        visibility: 'user',
        project_id: 1,
        owner_id: 1,
        folder_id: null,
        favorite: false,
        inserted_at: '2024-01-01T00:00:00.000Z',
        updated_at: '2024-01-01T00:00:00.000Z',
        status: 'saved',
        content: {
          content_id: SNIPPET_ID,
          schema_version: '1',
          unchecked_sql: untrustedSql('v0'),
        },
      },
    }

    let requestSave!: (id: string) => void
    function CaptureSave() {
      const coordinator = useSqlEditorSaveCoordinator()
      useEffect(() => {
        requestSave = coordinator.requestSave
      }, [coordinator])
      return null
    }

    const tabsStore = createTabsState('default')
    const tabId = `sql-${SNIPPET_ID}`
    tabsStore.addTab({
      id: tabId,
      type: 'sql',
      label: 'Snippet A',
      isPreview: false,
      metadata: { sqlId: SNIPPET_ID },
    })

    render(
      <QueryClientProvider client={new QueryClient()}>
        <TabsStateContext.Provider value={tabsStore}>
          <SqlEditorSaveCoordinatorProvider>
            <CaptureSave />
          </SqlEditorSaveCoordinatorProvider>
        </TabsStateContext.Provider>
      </QueryClientProvider>
    )

    await waitFor(() => expect(requestSave).toBeDefined())

    vi.useFakeTimers()
    try {
      // Save A submits v0.
      act(() => {
        requestSave(SNIPPET_ID)
      })
      await vi.advanceTimersByTimeAsync(1000)
      expect(upsertContentMock).toHaveBeenCalledTimes(1)

      // Edit to v1, press Cmd+S (Save B debounced), then Undo back to v0.
      act(() => {
        sqlEditorState.setSql({ id: SNIPPET_ID, sql: 'v1' })
        requestSave(SNIPPET_ID)
        sqlEditorState.setSql({ id: SNIPPET_ID, sql: 'v0' })
      })

      // Save A resolves while Save B is still debounced.
      await act(async () => {
        finishA()
        await Promise.resolve()
        await Promise.resolve()
      })

      expect(sqlEditorState.snippets[SNIPPET_ID].snippet.status).toBe('unsaved')
      expect(tabsStore.getCloseConfirmation([tabId])).not.toBeNull()

      // Closing the tab discards and cancels B so v1 is never persisted.
      act(() => {
        tabsStore.closeTabs([tabId])
      })
      await vi.runAllTimersAsync()
      expect(upsertContentMock).toHaveBeenCalledTimes(1)
    } finally {
      vi.useRealTimers()
    }
  })

  it('coordinates runSnippetWrite with requestSave so stale debounced saves cannot overwrite newer SQL', async () => {
    let finishA!: () => void
    const writes: string[] = []
    upsertContentMock.mockClear()
    upsertContentMock.mockImplementationOnce(
      (vars: { payload: { content: { unchecked_sql?: string } } }) => {
        writes.push(`save:${vars.payload.content.unchecked_sql ?? ''}`)
        return new Promise<null>((resolve) => {
          finishA = () => resolve(null)
        })
      }
    )
    sqlEditorState.snippets[SNIPPET_ID] = {
      projectRef: 'default',
      splitSizes: [50, 50],
      snippet: {
        id: SNIPPET_ID,
        type: 'sql',
        name: 'Snippet A',
        description: '',
        visibility: 'user',
        project_id: 1,
        owner_id: 1,
        folder_id: null,
        favorite: false,
        inserted_at: '2024-01-01T00:00:00.000Z',
        updated_at: '2024-01-01T00:00:00.000Z',
        status: 'saved',
        content: {
          content_id: SNIPPET_ID,
          schema_version: '1',
          unchecked_sql: untrustedSql('v0'),
        },
      },
    }

    let coordinatorRef!: ReturnType<typeof useSqlEditorSaveCoordinator>
    function CaptureCoordinator() {
      const coordinator = useSqlEditorSaveCoordinator()
      useEffect(() => {
        coordinatorRef = coordinator
      }, [coordinator])
      return null
    }

    const tabsStore = createTabsState('default')
    render(
      <QueryClientProvider client={new QueryClient()}>
        <TabsStateContext.Provider value={tabsStore}>
          <SqlEditorSaveCoordinatorProvider>
            <CaptureCoordinator />
          </SqlEditorSaveCoordinatorProvider>
        </TabsStateContext.Provider>
      </QueryClientProvider>
    )

    await waitFor(() => expect(coordinatorRef).toBeDefined())

    vi.useFakeTimers()
    try {
      act(() => {
        coordinatorRef.requestSave(SNIPPET_ID)
      })
      await vi.advanceTimersByTimeAsync(1000)

      act(() => {
        sqlEditorState.setSql({ id: SNIPPET_ID, sql: 'v1' })
        coordinatorRef.requestSave(SNIPPET_ID)
        sqlEditorState.setSql({ id: SNIPPET_ID, sql: 'v2' })
      })

      const sharePromise = coordinatorRef.runSnippetWrite({
        id: SNIPPET_ID,
        persistsCurrentContent: true,
        submittedSql: 'v2',
        write: async () => {
          writes.push('share:v2')
          sqlEditorState.updateSnippet({
            id: SNIPPET_ID,
            snippet: { visibility: 'project', folder_id: null },
            skipSave: true,
          })
        },
      })

      await act(async () => {
        finishA()
        await sharePromise
      })

      await vi.runAllTimersAsync()

      expect(writes).toEqual(['save:v0', 'share:v2'])
      expect(upsertContentMock).toHaveBeenCalledTimes(1)
      expect(sqlEditorState.snippets[SNIPPET_ID].snippet.visibility).toBe('project')
      expect(sqlEditorState.snippets[SNIPPET_ID].snippet.status).toBe('saved')
    } finally {
      vi.useRealTimers()
    }
  })
})
