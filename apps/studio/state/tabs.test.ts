// @vitest-environment jsdom
import { render } from '@testing-library/react'
import { createElement } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import {
  createTabId,
  createTabsState,
  TabsStateContextProvider,
  type Tab,
  type TabRouter,
} from './tabs'
import { ENTITY_TYPE } from '@/data/entity-types/entity-type-constants'

const fakeRouter = (): TabRouter => ({ query: { ref: 'default' }, push: vi.fn() })

const sqlTab = (id: string): Tab => ({
  id: `sql-${id}`,
  type: 'sql',
  label: id,
  isPreview: false,
  metadata: { sqlId: id },
})

describe('Explorer chat tabs', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('creates stable chat tab ids and navigates to the chat route', () => {
    const store = createTabsState('default')
    const router = fakeRouter()
    const id = createTabId('chat', { id: 'assistant-chat-id' })

    store.addTab({
      id,
      type: 'chat',
      label: 'Investigate errors',
      metadata: { chatId: 'assistant-chat-id' },
      isPreview: false,
    })
    store.handleTabNavigation(id, router)

    expect(id).toBe('chat-assistant-chat-id')
    expect(router.push).toHaveBeenCalledWith('/project/default/explorer/chat/assistant-chat-id')
  })

  it('returns to Explorer home when the final chat tab closes', () => {
    const store = createTabsState('default')
    const router = fakeRouter()
    const id = createTabId('chat', { id: 'assistant-chat-id' })

    store.addTab({
      id,
      type: 'chat',
      label: 'Investigate errors',
      metadata: { chatId: 'assistant-chat-id' },
      isPreview: false,
    })
    store.handleTabClose({
      id,
      router,
      editor: 'explorer',
      onClearDashboardHistory: () => {},
    })

    expect(router.push).toHaveBeenCalledWith('/project/default/explorer')
  })
})

describe('tabs recent items', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('refreshes an existing recent item label when the tab is re-added', () => {
    const store = createTabsState('default')

    store.addRecentItem({
      id: 'r-1',
      type: ENTITY_TYPE.TABLE,
      label: 'tasks',
      metadata: {
        schema: 'public',
        name: 'tasks',
        tableId: 1,
      },
    })

    store.addRecentItem({
      id: 'r-1',
      type: ENTITY_TYPE.TABLE,
      label: 'routines',
      metadata: {
        schema: 'public',
        name: 'routines',
        tableId: 1,
      },
    })

    expect(store.recentItems).toHaveLength(1)
    expect(store.recentItems[0].label).toBe('routines')
    expect(store.recentItems[0].metadata?.name).toBe('routines')
  })

  it('keeps recent items aligned when an open tab label changes', () => {
    const store = createTabsState('default')

    store.addTab({
      id: 'r-1',
      type: ENTITY_TYPE.TABLE,
      label: 'tasks',
      metadata: {
        schema: 'public',
        name: 'tasks',
        tableId: 1,
      },
      isPreview: false,
    })

    store.updateTab('r-1', { label: 'routines' })

    expect(store.tabsMap['r-1'].label).toBe('routines')
    expect(store.recentItems[0].label).toBe('routines')
    expect(store.recentItems[0].metadata?.name).toBe('routines')
  })

  it('caps recent items per editor group for sql, explorer, and table tabs', () => {
    const store = createTabsState('default')

    for (let i = 1; i <= 10; i++) {
      store.addRecentItem(sqlTab(`sql-${i}`))
    }

    expect(store.getRecentItemsByType('sql')).toHaveLength(8)
    expect(store.getRecentItemsByType('sql').map((item) => item.id)).toEqual([
      'sql-sql-10',
      'sql-sql-9',
      'sql-sql-8',
      'sql-sql-7',
      'sql-sql-6',
      'sql-sql-5',
      'sql-sql-4',
      'sql-sql-3',
    ])

    for (let i = 1; i <= 10; i++) {
      store.addRecentItem({
        id: `query-${i}`,
        type: i % 2 === 0 ? 'chat' : 'query',
        label: `Explorer ${i}`,
        metadata: i % 2 === 0 ? { chatId: `${i}` } : { queryId: `${i}` },
      })
    }

    const explorerRecents = store.recentItems.filter((item) =>
      ['notebook', 'query', 'chat'].includes(item.type)
    )
    expect(explorerRecents).toHaveLength(8)
    expect(explorerRecents[0].id).toBe('query-10')
    expect(explorerRecents[7].id).toBe('query-3')

    // SQL recent items remain untouched when explorer items are added
    expect(store.getRecentItemsByType('sql')).toHaveLength(8)

    // Adding a table item keeps newest items first and caps table group independently
    for (let i = 1; i <= 9; i++) {
      store.addRecentItem({
        id: `r-${i}`,
        type: i === 9 ? ENTITY_TYPE.VIEW : ENTITY_TYPE.TABLE,
        label: `table_${i}`,
        metadata: { schema: 'public', name: `table_${i}`, tableId: i },
      })
    }

    const tableRecents = store.recentItems.filter((item) =>
      [ENTITY_TYPE.TABLE, ENTITY_TYPE.VIEW].includes(item.type as ENTITY_TYPE)
    )
    expect(tableRecents).toHaveLength(8)
    expect(store.recentItems[0].id).toBe('r-9')
    expect(store.getRecentItemsByType('sql')).toHaveLength(8)
  })

  it('moves revisited recent items to the front so least recently used items are pruned on overflow', () => {
    const store = createTabsState('default')

    for (let i = 1; i <= 8; i++) {
      store.addRecentItem(sqlTab(`sql-${i}`))
    }

    // Revisit item 1
    store.addRecentItem(sqlTab('sql-1'))

    // Open item 9
    store.addRecentItem(sqlTab('sql-9'))

    const recentSqlIds = store.getRecentItemsByType('sql').map((item) => item.id)
    expect(recentSqlIds).toHaveLength(8)
    expect(recentSqlIds).toContain('sql-sql-1')
    expect(recentSqlIds).toContain('sql-sql-9')
    expect(recentSqlIds).not.toContain('sql-sql-2')
    expect(recentSqlIds[0]).toBe('sql-sql-9')
    expect(recentSqlIds[1]).toBe('sql-sql-1')
  })

  it('keeps valid recent items in timestamp order when storage contains invalid entries', () => {
    const older = { id: 'sql-1', type: 'sql', label: 'Older', timestamp: 1 }
    const newer = { id: 'sql-2', type: 'sql', label: 'Newer', timestamp: 2 }
    localStorage.setItem(
      'supabase_recent_items_default',
      JSON.stringify({
        items: [
          older,
          null,
          'invalid',
          [],
          { ...older, timestamp: '123' },
          { ...older, timestamp: { toString: null, valueOf: null } },
          newer,
        ],
      })
    )

    expect(createTabsState('default').recentItems).toEqual([newer, older])
  })

  it('caps each legacy group on mount and persists the result without a new visit', () => {
    const key = 'supabase_recent_items_default'
    const items = Array.from({ length: 10 }, (_, i) =>
      ['sql', i % 2 ? 'query' : 'chat'].map((type) => ({
        id: `${type}-${i}`,
        type,
        label: String(i),
        timestamp: i,
      }))
    ).flat()
    const table = { id: 'r-1', type: 'r', label: 'Table', timestamp: 0 }
    localStorage.setItem(key, JSON.stringify({ items: [table, ...items] }))

    const expected = [...items].sort((a, b) => b.timestamp - a.timestamp).slice(0, 16)
    expected.push(table)
    expect(createTabsState('default').recentItems).toEqual(expected)
    const view = render(createElement(TabsStateContextProvider, { projectRef: 'default' }))
    expect(JSON.parse(localStorage.getItem(key) ?? '{}').items).toEqual(expected)
    view.unmount()
  })

  it('orders legacy restored items by timestamp before capping so recently visited items are not dropped', () => {
    // Legacy storage could have item 1 at the end of the array with a newer timestamp
    const legacyItems = Array.from({ length: 9 }, (_, i) => {
      const num = 9 - i
      return {
        id: `sql-sql-${num}`,
        type: 'sql',
        label: `Snippet ${num}`,
        timestamp: num === 1 ? 2000 : 1000 + num,
      }
    })

    localStorage.setItem('supabase_recent_items_default', JSON.stringify({ items: legacyItems }))

    const store = createTabsState('default')
    store.addRecentItem(sqlTab('sql-10'))

    const recentIds = store.getRecentItemsByType('sql').map((item) => item.id)
    expect(recentIds).toHaveLength(8)
    expect(recentIds).toContain('sql-sql-1')
    expect(recentIds).not.toContain('sql-sql-2')
  })
})

describe('tabs sql source metadata', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('backfills sqlSource onto a tab and its recent item', () => {
    const store = createTabsState('default')

    store.addTab({
      id: 'sql-a',
      type: 'sql',
      label: 'Logs query',
      metadata: { sqlId: 'a', name: 'Logs query' },
      isPreview: false,
    })

    // Persisted before the field existed → absent until backfilled from the snippet.
    expect(store.tabsMap['sql-a'].metadata?.sqlSource).toBeUndefined()

    store.updateTab('sql-a', { sqlSource: 'logs' })

    expect(store.tabsMap['sql-a'].metadata?.sqlSource).toBe('logs')
    expect(store.recentItems[0].metadata?.sqlSource).toBe('logs')
  })

  it('carries sqlSource from a tab into its recent item on creation', () => {
    const store = createTabsState('default')

    store.addTab({
      id: 'sql-a',
      type: 'sql',
      label: 'Logs query',
      metadata: { sqlId: 'a', name: 'Logs query', sqlSource: 'logs' },
      isPreview: false,
    })

    expect(store.recentItems[0].metadata?.sqlSource).toBe('logs')
  })
})

describe('tabs removal', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  const addSqlTab = (store: ReturnType<typeof createTabsState>, id: string, isPreview = false) => {
    store.addTab({
      id: `sql-${id}`,
      type: 'sql',
      label: `Snippet ${id}`,
      metadata: { sqlId: id, name: `Snippet ${id}` },
      isPreview,
    })
  }

  it('removes deleted snippet tabs and reassigns the active tab', () => {
    const store = createTabsState('default')

    addSqlTab(store, 'a')
    addSqlTab(store, 'b')
    addSqlTab(store, 'c')
    expect(store.activeTab).toBe('sql-c')

    store.removeTabs(['sql-c', 'sql-b'])

    expect(store.openTabs).toEqual(['sql-a'])
    expect(store.tabsMap['sql-b']).toBeUndefined()
    expect(store.tabsMap['sql-c']).toBeUndefined()
    expect(store.activeTab).toBe('sql-a')
  })

  it('clears the active tab when the last tab is removed', () => {
    const store = createTabsState('default')

    addSqlTab(store, 'a')
    store.removeTab('sql-a')

    expect(store.openTabs).toEqual([])
    expect(store.activeTab).toBeNull()
  })

  it('clears previewTabId when the preview tab is removed', () => {
    const store = createTabsState('default')

    addSqlTab(store, 'a')
    addSqlTab(store, 'b', true)
    expect(store.previewTabId).toBe('sql-b')

    store.removeTab('sql-b')

    expect(store.previewTabId).toBeUndefined()
    expect(store.openTabs).toEqual(['sql-a'])
  })

  it('keeps previewTabId when a non-preview tab is removed', () => {
    const store = createTabsState('default')

    addSqlTab(store, 'a')
    addSqlTab(store, 'b', true)

    store.removeTab('sql-a')

    expect(store.previewTabId).toBe('sql-b')
    expect(store.openTabs).toEqual(['sql-b'])
  })
})

describe('tabs close handlers', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('runs the registered close handler when a single tab is closed', () => {
    const store = createTabsState('default')
    store.addTab(sqlTab('a'))

    const onClose = vi.fn()
    store.registerTabTypeHandler('sql', { onClose })

    store.handleTabClose({ id: 'sql-a', router: fakeRouter(), onClearDashboardHistory: () => {} })

    expect(onClose).toHaveBeenCalledTimes(1)
    expect(onClose.mock.calls[0][0]).toMatchObject({ id: 'sql-a', metadata: { sqlId: 'a' } })
  })

  it('runs the close handler for every tab closed via closeTabs', () => {
    const store = createTabsState('default')
    store.addTab(sqlTab('a'))
    store.addTab(sqlTab('b'))

    const onClose = vi.fn()
    store.registerTabTypeHandler('sql', { onClose })

    store.closeTabs(['sql-a', 'sql-b'])

    expect(onClose).toHaveBeenCalledTimes(2)
    expect(store.openTabs).toHaveLength(0)
  })

  it('does not run close handlers for the low-level removeTab / removeTabs (re-keying, cleanup)', () => {
    const store = createTabsState('default')
    store.addTab(sqlTab('a'))
    store.addTab(sqlTab('b'))

    const onClose = vi.fn()
    store.registerTabTypeHandler('sql', { onClose })

    store.removeTab('sql-a')
    store.removeTabs(['sql-b'])

    expect(onClose).not.toHaveBeenCalled()
  })

  it('only runs the handler for the matching tab type', () => {
    const store = createTabsState('default')
    store.addTab(sqlTab('a'))
    store.addTab({ id: 'r-1', type: ENTITY_TYPE.TABLE, label: 'tasks', isPreview: false })

    const onClose = vi.fn()
    store.registerTabTypeHandler('sql', { onClose })

    store.closeTabs(['sql-a', 'r-1'])

    expect(onClose).toHaveBeenCalledTimes(1)
    expect(onClose.mock.calls[0][0]).toMatchObject({ id: 'sql-a' })
  })

  it('returns the confirmation from the handler when any closing tab needs it', () => {
    const store = createTabsState('default')
    store.addTab(sqlTab('clean'))
    store.addTab(sqlTab('dirty'))

    store.registerTabTypeHandler('sql', {
      confirmClose: (tabs) =>
        tabs.some((tab) => tab.metadata?.sqlId === 'dirty')
          ? { title: 'Unsaved changes', description: 'Closing will discard them.' }
          : null,
    })

    expect(store.getCloseConfirmation(['sql-clean'])).toBeNull()
    expect(store.getCloseConfirmation(['sql-clean', 'sql-dirty'])).toEqual({
      title: 'Unsaved changes',
      description: 'Closing will discard them.',
    })
  })

  it('passes the full set of closing tabs to the handler so it owns the copy', () => {
    const store = createTabsState('default')
    store.addTab(sqlTab('a'))
    store.addTab(sqlTab('b'))
    store.addTab(sqlTab('c'))

    // The handler — not the store — decides the wording, e.g. count-aware copy.
    store.registerTabTypeHandler('sql', {
      confirmClose: (tabs) => ({ title: 'Unsaved changes', description: `${tabs.length} tabs` }),
    })

    expect(store.getCloseConfirmation(['sql-a', 'sql-b', 'sql-c'])).toEqual({
      title: 'Unsaved changes',
      description: '3 tabs',
    })
  })

  it('stops running a handler after it is unregistered', () => {
    const store = createTabsState('default')
    store.addTab(sqlTab('a'))

    const onClose = vi.fn()
    const unregister = store.registerTabTypeHandler('sql', { onClose })
    unregister()

    store.closeTabs(['sql-a'])

    expect(onClose).not.toHaveBeenCalled()
  })

  it('exposes a registered status indicator and bumps the registration version', () => {
    const store = createTabsState('default')
    const Indicator = () => null

    expect(store.getTabStatusIndicator('sql')).toBeUndefined()
    const before = store.handlerRegistrationVersion

    const unregister = store.registerTabTypeHandler('sql', { StatusIndicator: Indicator })

    expect(store.getTabStatusIndicator('sql')).toBe(Indicator)
    expect(store.handlerRegistrationVersion).toBeGreaterThan(before)

    const afterRegister = store.handlerRegistrationVersion
    unregister()

    expect(store.getTabStatusIndicator('sql')).toBeUndefined()
    expect(store.handlerRegistrationVersion).toBeGreaterThan(afterRegister)
  })
})

describe('explorer query tabs', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('navigates to a query tab using its Explorer route', () => {
    const store = createTabsState('default')
    const router = fakeRouter()
    store.addTab({
      id: 'query-query-1',
      type: 'query',
      label: 'Untitled query',
      metadata: { queryId: 'query-1' },
      isPreview: false,
    })

    store.handleTabNavigation('query-query-1', router)

    expect(router.push).toHaveBeenCalledWith('/project/default/explorer/query/query-1')
  })

  it('keeps Explorer tabs open when closing all table editor tabs', () => {
    const store = createTabsState('default')
    const router = fakeRouter()
    store.addTab({
      id: 'r-1',
      type: ENTITY_TYPE.TABLE,
      label: 'users',
      metadata: { tableId: 1, schema: 'public' },
      isPreview: false,
    })
    store.addTab({
      id: 'query-query-1',
      type: 'query',
      label: 'Untitled query',
      metadata: { queryId: 'query-1' },
      isPreview: false,
    })

    store.handleTabCloseAll({
      editor: 'table',
      router,
      onClearDashboardHistory: vi.fn(),
    })

    expect(store.openTabs).toEqual(['query-query-1'])
    expect(store.tabsMap['query-query-1']).toBeDefined()
  })

  it('runs query cleanup for every query closed in bulk', () => {
    const store = createTabsState('default')
    store.addTab({
      id: 'query-query-1',
      type: 'query',
      label: 'Query 1',
      metadata: { queryId: 'query-1' },
      isPreview: false,
    })
    store.addTab({
      id: 'query-query-2',
      type: 'query',
      label: 'Query 2',
      metadata: { queryId: 'query-2' },
      isPreview: false,
    })
    const onClose = vi.fn()
    store.registerTabTypeHandler('query', { onClose })

    store.closeTabs(['query-query-1', 'query-query-2'])

    expect(onClose).toHaveBeenCalledTimes(2)
    expect(onClose.mock.calls.map(([tab]) => tab.metadata?.queryId)).toEqual(['query-1', 'query-2'])
  })
})

describe('closing table editor tabs', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it.each([
    {
      action: 'last' as const,
      schema: 'public',
      expected: '/project/default/editor?schema=public',
    },
    { action: 'all' as const, schema: 'public', expected: '/project/default/editor?schema=public' },
    {
      action: 'last' as const,
      schema: 'sales & tax',
      expected: '/project/default/editor?schema=sales%20%26%20tax',
    },
    {
      action: 'all' as const,
      schema: 'sales & tax',
      expected: '/project/default/editor?schema=sales%20%26%20tax',
    },
  ])('keeps $schema explicitly when closing $action', ({ action, schema, expected }) => {
    const store = createTabsState('default')
    const router = fakeRouter()
    router.query.schema = schema
    const id = 'r-1'
    store.addTab({
      id,
      type: ENTITY_TYPE.TABLE,
      label: 'orders',
      metadata: { tableId: 1, schema: 'public', name: 'orders' },
    })
    const options = { router, editor: 'table' as const, onClearDashboardHistory: () => {} }
    if (action === 'last') store.handleTabClose({ ...options, id })
    else store.handleTabCloseAll(options)

    expect(router.push).toHaveBeenCalledWith(expected)
  })
})

describe('handleTabCloseAll with captured tabIds', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('removes only captured tabs and keeps a newly added active tab without navigating away', () => {
    const store = createTabsState('default')
    const router = fakeRouter()
    const onClearDashboardHistory = vi.fn()
    const onClose = vi.fn()
    store.registerTabTypeHandler('sql', { onClose })

    store.addTab(sqlTab('a'))
    const capturedTabIds = ['sql-a']

    // Another tab is added while close-all confirmation for `sql-a` is still open.
    store.addTab(sqlTab('b'))
    expect(store.activeTab).toBe('sql-b')

    store.handleTabCloseAll({
      editor: 'sql',
      router,
      onClearDashboardHistory,
      tabIds: capturedTabIds,
    })

    expect(store.openTabs).toEqual(['sql-b'])
    expect(store.tabsMap['sql-a']).toBeUndefined()
    expect(store.tabsMap['sql-b']).toBeDefined()
    expect(store.activeTab).toBe('sql-b')
    expect(onClose).toHaveBeenCalledTimes(1)
    expect(onClose.mock.calls[0][0]).toMatchObject({ id: 'sql-a' })
    expect(onClearDashboardHistory).not.toHaveBeenCalled()
    expect(router.push).not.toHaveBeenCalled()
  })

  it('navigates to a remaining tab instead of editor home when the active tab is among the captured tabs', () => {
    const store = createTabsState('default')
    const router = fakeRouter()
    const onClearDashboardHistory = vi.fn()
    const onClose = vi.fn()
    store.registerTabTypeHandler('sql', { onClose })

    store.addTab(sqlTab('a'))
    const capturedTabIds = ['sql-a']

    // Tab `b` is added while confirmation is pending, but `a` remains active.
    store.addTab(sqlTab('b'))
    store.makeTabActive('sql-a')

    store.handleTabCloseAll({
      editor: 'sql',
      router,
      onClearDashboardHistory,
      tabIds: capturedTabIds,
    })

    expect(store.openTabs).toEqual(['sql-b'])
    expect(store.tabsMap['sql-a']).toBeUndefined()
    expect(store.tabsMap['sql-b']).toBeDefined()
    expect(store.activeTab).toBe('sql-b')
    expect(onClose).toHaveBeenCalledTimes(1)
    expect(onClose.mock.calls[0][0]).toMatchObject({ id: 'sql-a' })
    expect(onClearDashboardHistory).not.toHaveBeenCalled()
    expect(router.push).toHaveBeenCalledWith('/project/default/sql/b?schema=public')
  })
})
