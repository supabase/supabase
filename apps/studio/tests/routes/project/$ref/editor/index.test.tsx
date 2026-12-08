import { act, screen, waitFor } from '@testing-library/react'
import { LOCAL_STORAGE_KEYS } from 'common'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { Route as EditorLayoutRoute } from '@/routes/project/$ref/editor'
import { Route } from '@/routes/project/$ref/editor/index'
import { renderRoute } from '@/tests/lib/route-render'

const mocks = vi.hoisted(() => ({
  useDashboardHistory: vi.fn(),
  useTabsStateSnapshot: vi.fn(),
}))

vi.mock('@/hooks/misc/useDashboardHistory', () => ({
  useDashboardHistory: () => mocks.useDashboardHistory(),
}))

vi.mock('@/state/tabs', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/state/tabs')>()
  return {
    ...actual,
    useTabsStateSnapshot: () => mocks.useTabsStateSnapshot(),
  }
})

vi.mock('@/components/layouts/Tabs/NewTab', () => ({
  NewTab: () => <div>Table editor home</div>,
}))

vi.mock('@/components/interfaces/TableGridEditor/SidePanelEditor/SidePanelEditor', () => ({
  SidePanelEditor: () => null,
}))

vi.mock('@/components/interfaces/TableGridEditor/DeleteConfirmationDialogs', () => ({
  DeleteConfirmationDialogs: () => null,
}))

vi.mock('@/components/interfaces/TableGridEditor/useCloseDeletedTableTab', () => ({
  useCloseDeletedTableTab: () => ({ closeDeletedTableTab: vi.fn() }),
}))

const renderEditorIndex = (url: string) =>
  renderRoute(Route, {
    routeId: '/project/$ref/editor/',
    url,
    parentSearch: {
      '/project/$ref/editor': {
        validateSearch: EditorLayoutRoute.options.validateSearch,
      },
    },
  })

describe('/project/$ref/editor index redirect', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.useDashboardHistory.mockReturnValue({
      history: { editor: '42' },
      isHistoryLoaded: true,
    })
    mocks.useTabsStateSnapshot.mockReturnValue({
      openTabs: ['r-42'],
      tabsMap: {
        'r-42': {
          id: 'r-42',
          type: 'r',
          label: 'users',
          metadata: { tableId: 42, schema: 'public', name: 'users' },
        },
      },
    })
  })

  afterEach(() => {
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
    await act(async () => {})

    expect(screen.getByText('Table editor home')).toBeInTheDocument()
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
})
