import { act } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { AUTH_USERS_ENTITY, entityQueryId } from '../entityQuery.utils'
import { useCreateChat, useCreateQuery, useOpenUser } from '../hooks'
import { explorerQueryState } from '@/state/explorer-query'
import { createTestRouter, customRenderHook } from '@/tests/lib/custom-render'

const { mockCreateChat, mockCreateDraft, mockSelectChat, mockSetContext, mockWhenInitialized } =
  vi.hoisted(() => ({
    mockCreateChat: vi.fn(() => 'chat-2'),
    mockCreateDraft: vi.fn(),
    mockSelectChat: vi.fn(),
    mockSetContext: vi.fn(),
    mockWhenInitialized: vi.fn(() => Promise.resolve()),
  }))

vi.mock('@/hooks/misc/useSelectedProject', () => ({
  useSelectedProjectQuery: () => ({
    data: { ref: 'default', connectionString: 'postgres://example' },
  }),
}))
vi.mock('@/hooks/misc/useSelectedOrganization', () => ({
  useSelectedOrganizationQuery: () => ({ data: { slug: 'acme' } }),
}))
vi.mock('@/lib/api/snippets.browser', () => ({
  generateUuid: () => 'query-new',
}))
vi.mock('@/state/explorer-query', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/state/explorer-query')>()),
  useExplorerQueryStateSnapshot: () => ({ createDraft: mockCreateDraft }),
}))
vi.mock('@/state/ai-assistant-state', () => ({
  useAiAssistantState: () => ({
    createChat: mockCreateChat,
    selectChat: mockSelectChat,
    setContext: mockSetContext,
  }),
  whenAiAssistantInitialized: () => mockWhenInitialized(),
}))

beforeEach(() => vi.clearAllMocks())

describe('useCreateChat', () => {
  beforeEach(() => {
    mockWhenInitialized.mockImplementation(() => Promise.resolve())
  })

  it('creates and opens Explorer chats without changing the sidebar selection', async () => {
    const router = createTestRouter('/project/default/explorer')
    const navigateSpy = vi.spyOn(router, 'navigate')
    const { result } = customRenderHook(() => useCreateChat(), { router })

    await act(async () => {
      await result.current.createChat({
        name: 'Investigate errors',
        initialMessage: 'What happened?',
      })
    })

    expect(mockSetContext).toHaveBeenCalledWith({
      projectRef: 'default',
      orgSlug: 'acme',
      connectionString: 'postgres://example',
    })
    expect(mockCreateChat).toHaveBeenCalledWith({
      name: 'Investigate errors',
      initialMessage: 'What happened?',
    })
    expect(navigateSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        to: '/project/$ref/explorer/chat/$id',
        params: { ref: 'default', id: 'chat-2' },
      })
    )
    expect(mockSelectChat).not.toHaveBeenCalled()

    act(() => result.current.openChat('chat-1'))

    expect(navigateSpy).toHaveBeenLastCalledWith(
      expect.objectContaining({
        to: '/project/$ref/explorer/chat/$id',
        params: { ref: 'default', id: 'chat-1' },
      })
    )
    expect(mockSelectChat).not.toHaveBeenCalled()
  })

  // Hydration replaces the chat map wholesale, so a chat created mid-load would be
  // dropped the moment the persisted state lands
  it('waits for the assistant state to hydrate before creating the chat', async () => {
    let resolveHydration = () => {}
    mockWhenInitialized.mockImplementation(
      () =>
        new Promise<void>((resolve) => {
          resolveHydration = resolve
        })
    )

    const router = createTestRouter('/project/default/explorer')
    const navigateSpy = vi.spyOn(router, 'navigate')
    const { result } = customRenderHook(() => useCreateChat(), { router })

    let created: Promise<string | undefined> | undefined
    await act(async () => {
      created = result.current.createChat({ name: 'Investigate errors' })
    })

    expect(mockCreateChat).not.toHaveBeenCalled()
    expect(navigateSpy).not.toHaveBeenCalled()

    await act(async () => {
      resolveHydration()
      await created
    })

    expect(mockCreateChat).toHaveBeenCalledWith({
      name: 'Investigate errors',
      initialMessage: undefined,
    })
    expect(navigateSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        to: '/project/$ref/explorer/chat/$id',
        params: { ref: 'default', id: 'chat-2' },
      })
    )
  })
})

describe('useCreateQuery', () => {
  it('replaces the start route when opening the preferred query on startup', () => {
    const router = createTestRouter('/project/default/explorer')
    const navigateSpy = vi.spyOn(router, 'navigate')
    const { result } = customRenderHook(() => useCreateQuery(), { router })

    expect(result.current.createQuery({ replace: true })).toBe('query-new')
    expect(mockCreateDraft).toHaveBeenCalledExactlyOnceWith({
      id: 'query-new',
      projectRef: 'default',
      sql: undefined,
      name: undefined,
      autoRun: undefined,
    })
    expect(navigateSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        to: '/project/$ref/explorer/query/$id',
        params: { ref: 'default', id: 'query-new' },
        replace: true,
      })
    )
  })

  it('creates a draft and opens it as an Explorer query tab', () => {
    const router = createTestRouter('/project/default/explorer')
    const navigateSpy = vi.spyOn(router, 'navigate')
    const { result } = customRenderHook(() => useCreateQuery(), { router })

    expect(result.current.createQuery({ sql: 'select 1', name: 'Untitled query' })).toBe(
      'query-new'
    )
    expect(mockCreateDraft).toHaveBeenCalledWith({
      id: 'query-new',
      projectRef: 'default',
      sql: 'select 1',
      name: 'Untitled query',
    })
    expect(navigateSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        to: '/project/$ref/explorer/query/$id',
        params: { ref: 'default', id: 'query-new' },
        replace: false,
      })
    )
  })

  it('forwards autoRun to the draft so its query tab can run itself once mounted', () => {
    const { result } = customRenderHook(() => useCreateQuery(), {
      initialUrl: '/project/default/explorer',
    })

    result.current.createQuery({ sql: 'select 1', autoRun: true })
    expect(mockCreateDraft).toHaveBeenCalledWith({
      id: 'query-new',
      projectRef: 'default',
      sql: 'select 1',
      name: undefined,
      autoRun: true,
    })
  })
})

describe('useOpenUser', () => {
  const usersId = entityQueryId(AUTH_USERS_ENTITY)

  beforeEach(() => explorerQueryState.removeDraft({ id: usersId, projectRef: 'default' }))

  it("opens Users on just that user, so they're there however many users there are", () => {
    const router = createTestRouter('/project/default/explorer')
    const navigateSpy = vi.spyOn(router, 'navigate')
    const { result } = customRenderHook(() => useOpenUser(), { router })

    act(() => {
      result.current.openUser('user-1')
    })

    const draft = explorerQueryState.drafts[usersId]
    expect(draft).toMatchObject({
      _tag: 'database',
      entity: AUTH_USERS_ENTITY,
      tableView: { filters: [{ column: 'id', operator: '=', value: 'user-1' }], sorts: [] },
      // The tab opens their details once the row arrives.
      pendingOpenRow: { id: 'user-1' },
    })
    expect(navigateSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        to: '/project/$ref/explorer/query/$id',
        params: { ref: 'default', id: usersId },
      })
    )
  })

  it("replaces the Users tab's filters, which may hide the user, but keeps its sort", () => {
    explorerQueryState.createDraft({
      id: usersId,
      projectRef: 'default',
      sql: 'select 1',
      entity: AUTH_USERS_ENTITY,
    })
    explorerQueryState.setTableView({
      id: usersId,
      tableView: {
        filters: [{ column: 'email', operator: '=', value: 'someone-else@example.com' }],
        sorts: [{ table: 'users', column: 'email', ascending: true }],
      },
    })
    const { result } = customRenderHook(() => useOpenUser(), {
      initialUrl: '/project/default/explorer',
    })

    act(() => {
      result.current.openUser('user-1')
    })

    expect(explorerQueryState.drafts[usersId]).toMatchObject({
      tableView: {
        filters: [{ column: 'id', operator: '=', value: 'user-1' }],
        sorts: [{ table: 'users', column: 'email', ascending: true }],
      },
    })
  })
})
