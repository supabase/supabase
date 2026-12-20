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
  upsertContentMock: vi.fn(async () => null),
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
})
