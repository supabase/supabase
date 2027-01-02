import { QueryClient } from '@tanstack/react-query'
import { act, screen, waitFor } from '@testing-library/react'
import { LOCAL_STORAGE_KEYS } from 'common'
import { http, HttpResponse } from 'msw'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'

import { ENTITY_TYPE } from '@/data/entity-types/entity-type-constants'
import { useLocalStorageQuery } from '@/hooks/misc/useLocalStorage'
import { Route as EditorLayoutRoute } from '@/routes/project/$ref/editor'
import { Route } from '@/routes/project/$ref/editor/index'
import { TableEditorStateContextProvider } from '@/state/table-editor'
import { createTabsState, TabsStateContext } from '@/state/tabs'
import { CustomWrapper } from '@/tests/lib/custom-render'
import { addAPIMock, mswServer } from '@/tests/lib/msw'
import { mockProjectSettings } from '@/tests/lib/project-connection-mocks'
import { mockProjectGrantContext } from '@/tests/lib/project-grant-mocks'
import { renderRoute } from '@/tests/lib/route-render'

const historyKey = LOCAL_STORAGE_KEYS.DASHBOARD_HISTORY('default')
const DEFAULT_HISTORY = { editor: undefined, sql: undefined, explorer: undefined }

function HistoryLoadedProbe() {
  const [, , { isSuccess }] = useLocalStorageQuery(historyKey, DEFAULT_HISTORY)
  return isSuccess ? <span data-testid="history-loaded" /> : null
}

async function renderEditorIndex(url: string, { openTabs = true } = {}) {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  })
  const tabs = createTabsState('default')
  if (openTabs) {
    // History should win over the first open tab.
    tabs.addTab({
      id: 'r-41',
      type: ENTITY_TYPE.TABLE,
      label: 'posts',
      isPreview: false,
      metadata: { tableId: 41, schema: 'public', name: 'posts' },
    })
    tabs.addTab({
      id: 'r-42',
      type: ENTITY_TYPE.TABLE,
      label: 'users',
      metadata: { tableId: 42, schema: 'public', name: 'users' },
    })
  }
  return renderRoute(Route, {
    routeId: '/project/$ref/editor/',
    url,
    parentSearch: {
      '/project/$ref/editor': {
        validateSearch: EditorLayoutRoute.options.validateSearch,
      },
    },
    renderOptions: {
      wrapper: ({ children }) => (
        <CustomWrapper queryClient={queryClient} renderRouter={false}>
          <TableEditorStateContextProvider>
            <TabsStateContext.Provider value={tabs}>
              {children}
              <HistoryLoadedProbe />
            </TabsStateContext.Provider>
          </TableEditorStateContextProvider>
        </CustomWrapper>
      ),
    },
  })
}

describe('/project/$ref/editor index redirect', () => {
  beforeEach(() => {
    mockProjectGrantContext({ ref: 'default' })
    addAPIMock({
      method: 'post',
      path: '/platform/pg-meta/:ref/query',
      response: () => HttpResponse.json<[]>([]),
    })
    mswServer.use(
      http.get('*/api/enabled-features-overrides', () =>
        HttpResponse.json<{ disabled_features: string[] }>({ disabled_features: [] })
      )
    )
    localStorage.setItem(historyKey, JSON.stringify({ editor: '42' }))
  })

  afterEach(() => {
    localStorage.removeItem(historyKey)
    localStorage.removeItem(LOCAL_STORAGE_KEYS.LAST_SELECTED_SCHEMA('default'))
  })

  it('redirects to the last opened table with replace semantics when no explicit schema is given', async () => {
    const { router } = await renderEditorIndex('/project/default/editor')

    await waitFor(() => {
      expect(router.state.location.pathname).toBe('/project/default/editor/42')
      expect(router.state.location.search).toEqual({ schema: 'public' })
    })
    expect(router.history.length).toBe(1)
  })

  it('does not redirect to a public table when an explicit different ?schema= is requested', async () => {
    const { router } = await renderEditorIndex('/project/default/editor?schema=auth')
    await screen.findByTestId('history-loaded')
    await waitFor(() => {
      expect(localStorage.getItem(LOCAL_STORAGE_KEYS.LAST_SELECTED_SCHEMA('default'))).toBe('auth')
    })
    await act(async () => {})

    expect(screen.getByRole('heading', { name: 'Recent items' })).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/project/default/editor')
    expect(router.state.location.search).toEqual({ schema: 'auth' })
    expect(router.history.length).toBe(1)
  })

  it('redirects when the explicit ?schema= matches the last opened table schema', async () => {
    const { router } = await renderEditorIndex('/project/default/editor?schema=public')

    await waitFor(() => {
      expect(router.state.location.pathname).toBe('/project/default/editor/42')
      expect(router.state.location.search).toEqual({ schema: 'public' })
    })
    expect(router.history.length).toBe(1)
  })

  it('leaves the default schema implicit in an empty editor', async () => {
    localStorage.removeItem(historyKey)
    const { router } = await renderEditorIndex('/project/default/editor', {
      openTabs: false,
    })
    await screen.findByTestId('history-loaded')
    await waitFor(() => {
      expect(localStorage.getItem(LOCAL_STORAGE_KEYS.LAST_SELECTED_SCHEMA('default'))).toBe(
        'public'
      )
    })
    await act(async () => {})
    expect(router.state.location.href).toBe('/project/default/editor')
  })

  it('restores a saved non-public schema into an empty editor without adding history', async () => {
    localStorage.removeItem(historyKey)
    localStorage.setItem(LOCAL_STORAGE_KEYS.LAST_SELECTED_SCHEMA('default'), 'auth')
    const { router } = await renderEditorIndex('/project/default/editor#recent', {
      openTabs: false,
    })

    await waitFor(() =>
      expect(router.state.location.href).toBe('/project/default/editor?schema=auth#recent')
    )
    expect(router.history.length).toBe(1)
  })

  it('opens the table creator without redirecting to the previous table', async () => {
    mockProjectSettings()
    addAPIMock({
      method: 'get',
      path: '/platform/projects/:ref/config/postgrest',
      response: {
        db_schema: 'public',
        db_anon_role: 'anon',
        role_claim_key: '.role',
        jwt_secret: '',
        max_rows: 1000,
        db_extra_search_path: 'public',
      },
    })
    localStorage.setItem(LOCAL_STORAGE_KEYS.LAST_SELECTED_SCHEMA('default'), 'billing')
    const { router } = await renderEditorIndex('/project/default/editor?create=table#new')

    await waitFor(() =>
      expect(router.state.location.href).toBe(
        '/project/default/editor?create=table&schema=billing#new'
      )
    )
    expect(await screen.findByRole('dialog')).toHaveTextContent('Create a new table under billing')
    expect(router.history.length).toBe(1)
  })
})
