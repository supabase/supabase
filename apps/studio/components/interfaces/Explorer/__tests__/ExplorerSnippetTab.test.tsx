import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { components } from 'api-types'
import { HttpResponse } from 'msw'
import { type ReactNode } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { ExplorerSnippetTab } from '../ExplorerSnippetTab'
import { type QueryDisplay } from '../types'
import { explorerSnippetSessionState } from '@/state/explorer-snippet-session'
import { SqlEditorSaveCoordinatorProvider } from '@/state/sql-editor/sql-editor-save-coordinator'
import { createTabId, createTabsState, TabsStateContext } from '@/state/tabs'
import { customRender } from '@/tests/lib/custom-render'
import { addAPIMock, type APIErrorBody } from '@/tests/lib/msw'
import { resetSqlEditorStores, setupSqlEditorMocks } from '@/tests/lib/sql-editor-test-utils'

const SNIPPET_ID = '5d4c3b2a-1f0e-4d9c-8b7a-6e5f4d3c2b1a'

vi.mock('@/lib/telemetry/track', () => ({ useTrack: () => vi.fn() }))

vi.mock('common', async (importOriginal) => ({
  ...(await importOriginal<typeof import('common')>()),
  IS_PLATFORM: true,
  useParams: () => ({ ref: 'default', id: SNIPPET_ID }),
}))

vi.mock('@/components/ui/CodeEditor/CodeEditor', () => ({
  CodeEditor: ({
    value,
    onInputChange,
  }: {
    value: string
    onInputChange?: (value: string | undefined) => void
  }) => (
    <textarea
      aria-label="SQL editor"
      value={value}
      onChange={(e) => onInputChange?.(e.target.value)}
    />
  ),
}))

// react-resizable-panels needs real layout to mount panel content, which jsdom can't provide.
vi.mock('ui', async (importOriginal) => {
  const actual = await importOriginal<typeof import('ui')>()
  const Passthrough = ({ children, ...props }: { children?: ReactNode }) => (
    <div {...props}>{children}</div>
  )
  return {
    ...actual,
    ResizableHandle: (props: Record<string, unknown>) => <div {...props} />,
    ResizablePanel: Passthrough,
    ResizablePanelGroup: Passthrough,
  }
})

// Stands in for the display menu: shows the chart's x axis, and picks a two-series chart
vi.mock('../QueryEditor/DisplaySettingsButton', () => ({
  DisplaySettingsButton: ({
    display,
    onChange,
  }: {
    display: QueryDisplay
    onChange: (display: QueryDisplay) => void
  }) => (
    <button
      tabIndex={0}
      aria-label={`Chart by ${display.chart?.x_column ?? 'nothing'}`}
      onClick={() =>
        onChange({
          view: 'chart',
          chart: {
            type: 'bar',
            x_column: 'week',
            y_series: ['signups', 'logins'],
            cumulative: false,
            scale: 'linear',
            show_labels: false,
          },
        })
      }
    >
      Chart
    </button>
  ),
}))

const mockSnippetFetch = ({ chart }: { chart?: Record<string, unknown> } = {}) =>
  addAPIMock({
    method: 'get',
    path: '/platform/projects/:ref/content/item/:id',
    response: () =>
      HttpResponse.json<components['schemas']['GetUserContentByIdResponse_Output']>({
        id: SNIPPET_ID,
        type: 'sql',
        name: 'Active users',
        description: '',
        favorite: false,
        folder_id: null,
        inserted_at: '2024-01-01T00:00:00.000Z',
        updated_at: '2024-01-02T00:00:00.000Z',
        visibility: 'user',
        owner_id: 1,
        project_id: 1,
        content: {
          sql: 'select * from users',
          content_id: SNIPPET_ID,
          schema_version: '1.0',
          chart,
        },
      }),
  })

const mockSnippetSaves = () => {
  const saves: unknown[] = []
  addAPIMock({
    method: 'put',
    path: '/platform/projects/:ref/content',
    response: async ({ request }) => {
      saves.push(await request.json())
      return HttpResponse.json({ id: SNIPPET_ID })
    },
  })
  return saves
}

const renderSnippetTab = (tabsState = createTabsState('default')) => {
  const { router } = customRender(
    <TabsStateContext.Provider value={tabsState}>
      <SqlEditorSaveCoordinatorProvider>
        <ExplorerSnippetTab />
      </SqlEditorSaveCoordinatorProvider>
    </TabsStateContext.Provider>
  )
  return { tabs: tabsState, router }
}

describe('ExplorerSnippetTab', () => {
  beforeEach(() => {
    resetSqlEditorStores()
    explorerSnippetSessionState.remove({ id: SNIPPET_ID })
    setupSqlEditorMocks()
  })

  // Explorer and the SQL Editor must stay two views of one snippet, not diverging copies
  it('saves edits back to the snippet', async () => {
    mockSnippetFetch()
    const saves = mockSnippetSaves()

    const { tabs } = renderSnippetTab()

    const editor = await screen.findByRole('textbox', { name: 'SQL editor' })
    expect(editor).toHaveValue('select * from users')
    expect(tabs.tabsMap[createTabId('snippet', { id: SNIPPET_ID })]?.label).toBe('Active users')

    await userEvent.type(editor, ' limit 5')

    await waitFor(() => expect(saves.length).toBeGreaterThan(0), { timeout: 3000 })
    expect(saves.at(-1)).toMatchObject({
      id: SNIPPET_ID,
      content: { sql: 'select * from users limit 5' },
    })
  })

  // A chart set up in the SQL Editor has to open here too, and one changed here has to
  // open there, or moving between the two editors loses people's charts
  it('opens with the saved chart and saves a changed one the way the SQL Editor does', async () => {
    mockSnippetFetch({
      chart: { type: 'line', cumulative: false, xKey: 'day', yKey: 'signups', showGrid: true },
    })
    const saves = mockSnippetSaves()

    renderSnippetTab()

    await userEvent.click(await screen.findByRole('button', { name: 'Chart by day' }))

    await waitFor(() => expect(saves.length).toBeGreaterThan(0), { timeout: 3000 })
    expect(saves.at(-1)).toMatchObject({
      id: SNIPPET_ID,
      content: {
        sql: 'select * from users',
        chart: { type: 'bar', xKey: 'week', yKey: 'signups', showGrid: true },
      },
    })
    // The second series has nowhere to be saved, so it stays on screen for this session
    expect(explorerSnippetSessionState.sessions[SNIPPET_ID]?.display.chart?.y_series).toEqual([
      'signups',
      'logins',
    ])
  })

  // A server or network failure used to look like a snippet that never finishes loading
  it('says when the snippet failed to load', async () => {
    addAPIMock({
      method: 'get',
      path: '/platform/projects/:ref/content/item/:id',
      response: () =>
        HttpResponse.json<APIErrorBody>({ message: 'Internal server error' }, { status: 500 }),
    })

    renderSnippetTab()

    expect(await screen.findByText('Failed to load snippet')).toBeInTheDocument()
    expect(screen.queryByRole('status', { name: 'Loading snippet' })).not.toBeInTheDocument()
  })

  // Refreshing on a snippet that was deleted, or never saved, used to stop on a dead page
  // and its tab kept reopening it. Like the SQL Editor, close the tab and move on.
  it('closes the tab and returns to Explorer when the snippet no longer exists', async () => {
    addAPIMock({
      method: 'get',
      path: '/platform/projects/:ref/content/item/:id',
      response: () =>
        HttpResponse.json<APIErrorBody>({ message: 'Content not found' }, { status: 404 }),
    })
    const tabsState = createTabsState('default')
    const tabId = createTabId('snippet', { id: SNIPPET_ID })
    tabsState.addTab({
      id: tabId,
      type: 'snippet',
      label: 'Active users',
      metadata: { sqlId: SNIPPET_ID },
      isPreview: false,
    })

    const { router } = renderSnippetTab(tabsState)

    await waitFor(() => expect(tabsState.hasTab(tabId)).toBe(false))
    await waitFor(() => expect(router.state.location.pathname).toBe('/project/default/explorer'))
  })
})
