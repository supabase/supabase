import { createRootRoute, createRoute } from '@tanstack/react-router'
import { act, fireEvent, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { LOCAL_STORAGE_KEYS } from 'common'
import { useState } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { z } from 'zod'

import { EditorTabs } from './Tabs'
import { ENTITY_TYPE } from '@/data/entity-types/entity-type-constants'
import { SchemaFallbackProvider, useQuerySchemaState } from '@/hooks/misc/useSchemaQueryState'
import { searchString } from '@/lib/search-params'
import { createTabsState, TabsStateContext } from '@/state/tabs'
import { createTestRouter, customRender } from '@/tests/lib/custom-render'
import { mockProjectGrantContext } from '@/tests/lib/project-grant-mocks'

const SCHEMA_SEARCH = z.object({
  schema: searchString(),
})

const createTabsTestRouter = (initialUrl: string) => {
  const rootRoute = createRootRoute()
  const projectRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: 'project/$ref',
  })
  const editorRoute = createRoute({
    getParentRoute: () => projectRoute,
    path: 'editor',
    validateSearch: SCHEMA_SEARCH,
  })
  const editorNewRoute = createRoute({
    getParentRoute: () => editorRoute,
    path: 'new',
  })
  const editorEntityRoute = createRoute({
    getParentRoute: () => editorRoute,
    path: '$id',
  })
  const sqlRoute = createRoute({
    getParentRoute: () => projectRoute,
    path: 'sql',
    validateSearch: SCHEMA_SEARCH,
  })
  const sqlEntityRoute = createRoute({
    getParentRoute: () => sqlRoute,
    path: '$id',
  })
  const explorerRoute = createRoute({
    getParentRoute: () => projectRoute,
    path: 'explorer',
    validateSearch: SCHEMA_SEARCH,
  })
  const explorerQueryRoute = createRoute({
    getParentRoute: () => explorerRoute,
    path: 'query/$id',
  })

  return createTestRouter(
    initialUrl,
    rootRoute.addChildren([
      projectRoute.addChildren([
        editorRoute.addChildren([editorNewRoute, editorEntityRoute]),
        sqlRoute.addChildren([sqlEntityRoute]),
        explorerRoute.addChildren([explorerQueryRoute]),
      ]),
    ])
  )
}

describe('EditorTabs schema preservation and tab actions', () => {
  beforeEach(() => {
    localStorage.clear()
    mockProjectGrantContext({ ref: 'default' })
  })

  afterEach(() => {
    localStorage.clear()
  })

  it.each(['billing', 'public'])(
    'preserves the effective %s schema when closing the last table tab from a URL without ?schema=',
    async (effectiveSchema) => {
      const user = userEvent.setup()
      localStorage.setItem(LOCAL_STORAGE_KEYS.LAST_SELECTED_SCHEMA('default'), effectiveSchema)

      const router = createTabsTestRouter('/project/default/editor/42')
      const tabs = createTabsState('default')
      tabs.addTab({
        id: 'r-42',
        type: ENTITY_TYPE.TABLE,
        label: 'users',
        isPreview: false,
        metadata: { tableId: 42, schema: effectiveSchema, name: 'users' },
      })

      customRender(
        <TabsStateContext.Provider value={tabs}>
          <EditorTabs isCollapseButtonHidden />
        </TabsStateContext.Provider>,
        { router }
      )

      // Another browser tab updates LAST_SELECTED_SCHEMA before the user closes this tab.
      localStorage.setItem(LOCAL_STORAGE_KEYS.LAST_SELECTED_SCHEMA('default'), 'other_tab')

      await user.click(screen.getByRole('button', { name: 'Close tab' }))

      await waitFor(() => {
        expect(router.state.location.href).toBe(`/project/default/editor?schema=${effectiveSchema}`)
      })
    }
  )

  it('closes late-mounted TableEditorTabs to the shared provider fallback instead of another tab write', async () => {
    const user = userEvent.setup()
    localStorage.setItem(LOCAL_STORAGE_KEYS.LAST_SELECTED_SCHEMA('default'), 'public')

    const router = createTabsTestRouter('/project/default/editor/42')
    const tabs = createTabsState('default')
    tabs.addTab({
      id: 'r-42',
      type: ENTITY_TYPE.TABLE,
      label: 'users',
      isPreview: false,
      metadata: { tableId: 42, schema: 'public', name: 'users' },
    })

    // Simulates TableEditorMenu mounting before TableEditorTabs appears once a table opens.
    const SidebarSchemaConsumer = () => {
      const { selectedSchema } = useQuerySchemaState()
      return <div data-testid="sidebar-schema">{selectedSchema}</div>
    }

    let mountTabs!: () => void
    const StaggeredEditorShell = () => {
      const [showTabs, setShowTabs] = useState(false)
      mountTabs = () => setShowTabs(true)
      return (
        <SchemaFallbackProvider>
          <SidebarSchemaConsumer />
          <TabsStateContext.Provider value={tabs}>
            {showTabs && <EditorTabs isCollapseButtonHidden />}
          </TabsStateContext.Provider>
        </SchemaFallbackProvider>
      )
    }

    customRender(<StaggeredEditorShell />, { router })
    expect(screen.getByTestId('sidebar-schema')).toHaveTextContent('public')

    // Another browser tab overwrites LAST_SELECTED_SCHEMA before TableEditorTabs mounts.
    localStorage.setItem(LOCAL_STORAGE_KEYS.LAST_SELECTED_SCHEMA('default'), 'other_tab')

    act(() => {
      mountTabs()
    })

    await user.click(await screen.findByRole('button', { name: 'Close tab' }))

    await waitFor(() => {
      expect(router.state.location.href).toBe('/project/default/editor?schema=public')
    })
  })

  it('preserves the effective schema when closing all table tabs from a URL without ?schema=', async () => {
    const user = userEvent.setup()
    localStorage.setItem(LOCAL_STORAGE_KEYS.LAST_SELECTED_SCHEMA('default'), 'billing')

    const router = createTabsTestRouter('/project/default/editor/42')
    const tabs = createTabsState('default')
    tabs.addTab({
      id: 'r-41',
      type: ENTITY_TYPE.TABLE,
      label: 'posts',
      isPreview: false,
      metadata: { tableId: 41, schema: 'billing', name: 'posts' },
    })
    tabs.addTab({
      id: 'r-42',
      type: ENTITY_TYPE.TABLE,
      label: 'users',
      isPreview: false,
      metadata: { tableId: 42, schema: 'billing', name: 'users' },
    })

    customRender(
      <TabsStateContext.Provider value={tabs}>
        <EditorTabs isCollapseButtonHidden />
      </TabsStateContext.Provider>,
      { router }
    )

    localStorage.setItem(LOCAL_STORAGE_KEYS.LAST_SELECTED_SCHEMA('default'), 'other_tab')

    fireEvent.contextMenu(screen.getByRole('tab', { name: 'users' }))
    await user.click(await screen.findByRole('menuitem', { name: 'Close All' }))

    await waitFor(() => {
      expect(router.state.location.href).toBe('/project/default/editor?schema=billing')
    })
  })

  it('does not discard a tab added while Close All confirmation is pending', async () => {
    const user = userEvent.setup()
    const router = createTabsTestRouter('/project/default/sql/snippet-a')
    const tabs = createTabsState('default')
    const onClose = vi.fn()
    tabs.registerTabTypeHandler('sql', {
      onClose,
      confirmClose: () => ({
        title: 'Unsaved changes',
        description: 'Closing will discard unsaved SQL changes.',
      }),
    })
    tabs.addTab({
      id: 'sql-snippet-a',
      type: 'sql',
      label: 'Snippet A',
      isPreview: false,
      metadata: { sqlId: 'snippet-a', name: 'Snippet A' },
    })

    customRender(
      <TabsStateContext.Provider value={tabs}>
        <EditorTabs isCollapseButtonHidden />
      </TabsStateContext.Provider>,
      { router }
    )

    fireEvent.contextMenu(screen.getByRole('tab', { name: 'Snippet A' }))
    await user.click(await screen.findByRole('menuitem', { name: 'Close All' }))

    expect(await screen.findByRole('alertdialog')).toHaveTextContent('Unsaved changes')

    // A new tab registers while the Close All confirmation dialog is open.
    await act(async () => {
      tabs.addTab({
        id: 'sql-snippet-b',
        type: 'sql',
        label: 'Snippet B',
        isPreview: false,
        metadata: { sqlId: 'snippet-b', name: 'Snippet B' },
      })
      await router.navigate({ href: '/project/default/sql/snippet-b' })
    })

    await user.click(screen.getByRole('button', { name: 'Discard changes' }))

    await waitFor(() => {
      expect(screen.queryByRole('tab', { name: 'Snippet A' })).not.toBeInTheDocument()
    })
    expect(screen.getByRole('tab', { name: 'Snippet B' })).toBeInTheDocument()
    expect(onClose).toHaveBeenCalledTimes(1)
    expect(onClose.mock.calls[0][0]).toMatchObject({ id: 'sql-snippet-a' })
    expect(router.state.location.pathname).toBe('/project/default/sql/snippet-b')
  })

  it.each([
    {
      label: 'explicit ?schema=billing over saved public',
      savedSchema: 'public',
      initialUrl: '/project/default/editor/42?schema=billing',
      expectedSchema: 'billing',
    },
    {
      label: 'effective saved billing schema when URL omits ?schema=',
      savedSchema: 'billing',
      initialUrl: '/project/default/editor/42',
      expectedSchema: 'billing',
    },
    {
      label: 'effective public schema when URL omits ?schema=',
      savedSchema: 'public',
      initialUrl: '/project/default/editor/42',
      expectedSchema: 'public',
    },
  ])(
    'preserves schema when clicking + to open a new table editor tab ($label)',
    async ({ savedSchema, initialUrl, expectedSchema }) => {
      const user = userEvent.setup()
      localStorage.setItem(LOCAL_STORAGE_KEYS.LAST_SELECTED_SCHEMA('default'), savedSchema)

      const router = createTabsTestRouter(initialUrl)
      const tabs = createTabsState('default')
      tabs.addTab({
        id: 'r-42',
        type: ENTITY_TYPE.TABLE,
        label: 'users',
        isPreview: false,
        metadata: { tableId: 42, schema: expectedSchema, name: 'users' },
      })

      customRender(
        <SchemaFallbackProvider>
          <TabsStateContext.Provider value={tabs}>
            <EditorTabs isCollapseButtonHidden />
          </TabsStateContext.Provider>
        </SchemaFallbackProvider>,
        { router }
      )

      localStorage.setItem(LOCAL_STORAGE_KEYS.LAST_SELECTED_SCHEMA('default'), 'other_tab')

      await user.click(screen.getByRole('button', { name: 'New tab' }))

      await waitFor(() => {
        expect(router.state.location.pathname).toBe('/project/default/editor/new')
        expect(router.state.location.search).toEqual({ skip: 'true', schema: expectedSchema })
      })
    }
  )

  it.each([
    {
      url: '/project/default/sql/snippet-1?schema=public',
      tab: {
        id: 'sql-snippet-1',
        type: 'sql' as const,
        label: 'My SQL query',
        isPreview: false,
        metadata: { sqlId: 'snippet-1', name: 'My SQL query' },
      },
    },
    {
      url: '/project/default/explorer/query/query-1?schema=public',
      tab: {
        id: 'query-query-1',
        type: 'query' as const,
        label: 'My Explorer query',
        isPreview: false,
        metadata: { queryId: 'query-1', name: 'My Explorer query' },
      },
    },
  ])('does not overwrite LAST_SELECTED_SCHEMA when mounted on $url', async ({ url, tab }) => {
    localStorage.setItem(LOCAL_STORAGE_KEYS.LAST_SELECTED_SCHEMA('default'), 'billing')

    const router = createTabsTestRouter(url)
    const tabs = createTabsState('default')
    tabs.addTab(tab)

    customRender(
      <TabsStateContext.Provider value={tabs}>
        <EditorTabs isCollapseButtonHidden />
      </TabsStateContext.Provider>,
      { router }
    )

    expect(await screen.findByRole('tab', { name: tab.label })).toBeInTheDocument()
    expect(localStorage.getItem(LOCAL_STORAGE_KEYS.LAST_SELECTED_SCHEMA('default'))).toBe('billing')
  })
})
