import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import {
  createMemoryHistory,
  createRootRouteWithContext,
  createRoute,
  createRouter,
  Link,
  Outlet,
  RouterProvider,
} from '@tanstack/react-router'
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import type { platformComponents } from 'api-types'
import { LOCAL_STORAGE_KEYS } from 'common'
import { HttpResponse } from 'msw'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { saveTableEditorStateToLocalStorage } from '@/components/grid/SupabaseGrid.utils'
import type { QueryPlanRow } from '@/components/interfaces/ExplainVisualizer/ExplainVisualizer.types'
import { databaseKeys } from '@/data/database/keys'
import type { SchemasData } from '@/data/database/schemas-query'
import { ENTITY_TYPE } from '@/data/entity-types/entity-type-constants'
import type { EntityTypesResponse } from '@/data/entity-types/entity-types-infinite-query'
import { entityTypeKeys } from '@/data/entity-types/keys'
import { projectKeys } from '@/data/projects/keys'
import { replicaKeys } from '@/data/read-replicas/keys'
import {
  setDashboardPreferencesFlagEnabled,
  type Database,
} from '@/data/read-replicas/replicas-query'
import { tableEditorKeys } from '@/data/table-editor/keys'
import type { Entity } from '@/data/table-editor/table-editor-types'
import { tableRowKeys } from '@/data/table-rows/keys'
import { parseSearch, stringifySearch } from '@/lib/router-search-params'
import { DEFAULT_PRELOAD_DELAY, type RouterContext } from '@/router'
import { Route as ProjectRoute } from '@/routes/project/$ref'
import { Route as EditorRoute } from '@/routes/project/$ref/editor'
import { Route as EditorTableRoute } from '@/routes/project/$ref/editor/$id'
import { addAPIMock, type APIErrorBody } from '@/tests/lib/msw'

type ProjectDetailResponse = platformComponents['schemas']['ProjectDetailResponse_Output']
type ProjectWakeResponse = platformComponents['schemas']['ProjectWakeResponse_Output']

const MOCK_ENTITY: Entity = {
  id: 42,
  schema: 'public',
  name: 'users',
  entity_type: ENTITY_TYPE.TABLE,
  comment: null,
  rls_enabled: false,
  rls_forced: false,
  replica_identity: 'DEFAULT',
  bytes: 0,
  size: '0 bytes',
  live_rows_estimate: 1,
  dead_rows_estimate: 0,
  primary_keys: [{ name: 'id', schema: 'public', table_id: 42, table_name: 'users' }],
  relationships: [],
  unique_indexes: [],
  columns: [
    {
      id: '42.1',
      table_id: 42,
      schema: 'public',
      table: 'users',
      name: 'id',
      ordinal_position: 1,
      data_type: 'bigint',
      format: 'int8',
      is_identity: true,
      identity_generation: 'BY DEFAULT',
      is_generated: false,
      is_nullable: false,
      is_updatable: true,
      is_unique: false,
      check: null,
      default_value: null,
      enums: [],
      comment: null,
    },
    {
      id: '42.2',
      table_id: 42,
      schema: 'public',
      table: 'users',
      name: 'name',
      ordinal_position: 2,
      data_type: 'text',
      format: 'text',
      is_identity: false,
      identity_generation: null,
      is_generated: false,
      is_nullable: true,
      is_updatable: true,
      is_unique: false,
      check: null,
      default_value: null,
      enums: [],
      comment: null,
    },
  ],
}

const LOW_COST_EXPLAIN_PLAN: QueryPlanRow[] = [
  { 'QUERY PLAN': 'Seq Scan on users  (cost=0.00..10.00 rows=10 width=32)' },
]

const HIGH_COST_EXPLAIN_PLAN: QueryPlanRow[] = [
  { 'QUERY PLAN': 'Seq Scan on users  (cost=0.00..250000.00 rows=1000000 width=32)' },
]

function createProjectResponse(
  ref: string,
  overrides: Partial<ProjectDetailResponse> = {}
): ProjectDetailResponse {
  return {
    cloud_provider: 'AWS',
    connectionString: `postgresql://postgres@db.${ref}.supabase.co:5432/postgres`,
    db_host: `db.${ref}.supabase.co`,
    dbVersion: 'supabase-postgres-15.1.0',
    high_availability: false,
    id: 1,
    infra_compute_size: 'micro',
    inserted_at: '2026-01-01T00:00:00.000Z',
    integration_source: null,
    is_branch_enabled: false,
    is_physical_backups_enabled: false,
    name: `Project ${ref}`,
    organization_id: 1,
    ref,
    region: 'us-east-1',
    restUrl: `https://${ref}.supabase.co`,
    status: 'ACTIVE_HEALTHY',
    subscription_id: 'sub-1',
    updated_at: '2026-01-01T00:00:00.000Z',
    ...overrides,
  }
}

function callRouteFn<T = void>(fn: unknown, arg: unknown): T {
  if (typeof fn !== 'function') {
    throw new Error('Expected route option function')
  }
  return fn(arg) as T
}

function createPrefetchTestRouter(initialUrl = '/') {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })

  const rootRoute = createRootRouteWithContext<RouterContext>()({
    component: Outlet,
    errorComponent: () => <div data-testid="router-error">Router Error</div>,
  })

  const homeRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/',
    component: () => (
      <nav>
        <Link to="/project/$ref" params={{ ref: 'hibernating-ref' }}>
          Hibernating project
        </Link>
        <Link to="/project/$ref" params={{ ref: 'focused-ref' }}>
          Focused project
        </Link>
        <Link
          to="/project/$ref/editor"
          params={{ ref: 'active-ref' }}
          search={{ schema: 'auth' } as never}
        >
          Editor auth schema
        </Link>
        <Link to="/project/$ref/editor" params={{ ref: 'paused-ref' }}>
          Paused editor
        </Link>
        <Link
          to="/project/$ref/editor/$id"
          params={{ ref: 'active-ref', id: '42' }}
          search={{ filter: ['id:eq:7'], sort: ['name:asc'] } as never}
        >
          Users filtered
        </Link>
        <Link to="/project/$ref/editor/$id" params={{ ref: 'active-ref', id: '42' }}>
          Users default
        </Link>
      </nav>
    ),
  })

  const projectRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: 'project/$ref',
    loader: (ctx) => callRouteFn(ProjectRoute.options.loader, ctx),
    component: () => (
      <div data-testid="project-route">
        <Outlet />
      </div>
    ),
  })

  const projectIndexRoute = createRoute({
    getParentRoute: () => projectRoute,
    path: '/',
    component: () => <div data-testid="project-index">Project Index</div>,
  })

  const editorRoute = createRoute({
    getParentRoute: () => projectRoute,
    path: 'editor',
    loaderDeps: (opts) => callRouteFn<{ schema: string }>(EditorRoute.options.loaderDeps, opts),
    loader: (ctx) => callRouteFn(EditorRoute.options.loader, ctx),
    component: () => (
      <div data-testid="editor-route">
        <Outlet />
      </div>
    ),
  })

  const editorIndexRoute = createRoute({
    getParentRoute: () => editorRoute,
    path: '/',
    component: () => <div data-testid="editor-index">Editor Index</div>,
  })

  const editorTableRoute = createRoute({
    getParentRoute: () => editorRoute,
    path: '$id',
    loaderDeps: (opts) =>
      callRouteFn<{ sort: string[] | undefined; filter: string[] | undefined }>(
        EditorTableRoute.options.loaderDeps,
        opts
      ),
    loader: (ctx) => callRouteFn(EditorTableRoute.options.loader, ctx),
    component: () => <div data-testid="editor-table">Editor Table</div>,
  })

  const routeTree = rootRoute.addChildren([
    homeRoute,
    projectRoute.addChildren([
      projectIndexRoute,
      editorRoute.addChildren([editorIndexRoute, editorTableRoute]),
    ]),
  ])

  const router = createRouter({
    routeTree,
    context: { queryClient },
    history: createMemoryHistory({ initialEntries: [initialUrl] }),
    defaultPreload: 'intent',
    defaultPreloadDelay: DEFAULT_PRELOAD_DELAY,
    parseSearch,
    stringifySearch,
  })

  return { router, queryClient }
}

describe('TanStack Router link prefetching loaders', () => {
  beforeEach(() => {
    localStorage.clear()
    sessionStorage.clear()
    setDashboardPreferencesFlagEnabled(false)
  })

  afterEach(() => {
    setDashboardPreferencesFlagEnabled(false)
    vi.useRealTimers()
  })

  it('waits for defaultPreloadDelay on hover and focus, and skips waking hibernating projects on preload', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true })

    let wakeCount = 0
    let detailFetches = 0

    addAPIMock({
      method: 'get',
      path: '/platform/projects/:ref',
      response: ({ params }) => {
        detailFetches += 1
        const ref = String(params.ref)
        return HttpResponse.json<ProjectDetailResponse>(
          createProjectResponse(ref, { is_hibernating: ref === 'hibernating-ref' })
        )
      },
    })
    addAPIMock({
      method: 'post',
      path: '/platform/projects/:ref/wake',
      response: () => {
        wakeCount += 1
        return HttpResponse.json<ProjectWakeResponse>({
          connection_string: 'postgresql://woken',
          connection_string_read_only: 'postgresql://woken-ro',
        })
      },
    })

    const { router, queryClient } = createPrefetchTestRouter('/')
    await act(() => router.load())
    render(
      <QueryClientProvider client={queryClient}>
        <RouterProvider router={router} />
      </QueryClientProvider>
    )

    const hibernatingLink = await screen.findByRole('link', { name: 'Hibernating project' })
    fireEvent.mouseEnter(hibernatingLink)

    // Must not fire before the configured preload delay elapses
    await act(() => vi.advanceTimersByTimeAsync(DEFAULT_PRELOAD_DELAY - 15))
    expect(detailFetches).toBe(0)

    await act(() => vi.advanceTimersByTimeAsync(25))
    await waitFor(() => {
      expect(queryClient.getQueryData(projectKeys.detail('hibernating-ref'))).toBeDefined()
    })
    expect(wakeCount).toBe(0)

    // Keyboard focus triggers intent preloading too
    const focusedLink = screen.getByRole('link', { name: 'Focused project' })
    fireEvent.focus(focusedLink)
    await act(() => vi.advanceTimersByTimeAsync(DEFAULT_PRELOAD_DELAY + 10))
    await waitFor(() => {
      expect(queryClient.getQueryData(projectKeys.detail('focused-ref'))).toBeDefined()
    })
  })

  it('wakes a hibernating project on direct navigation (cause: enter) and does not crash route navigation on loader errors', async () => {
    let wakeCount = 0

    addAPIMock({
      method: 'get',
      path: '/platform/projects/:ref',
      response: ({ params }) => {
        const ref = String(params.ref)
        if (ref === 'missing-ref') {
          return HttpResponse.json<APIErrorBody>({ message: 'Not found' }, { status: 404 })
        }
        return HttpResponse.json<ProjectDetailResponse>(
          createProjectResponse(ref, { is_hibernating: true })
        )
      },
    })
    addAPIMock({
      method: 'post',
      path: '/platform/projects/:ref/wake',
      response: () => {
        wakeCount += 1
        return HttpResponse.json<ProjectWakeResponse>({
          connection_string: 'postgresql://woken',
          connection_string_read_only: 'postgresql://woken-ro',
        })
      },
    })

    const { router, queryClient } = createPrefetchTestRouter('/project/hibernating-ref')
    await act(() => router.load())
    render(
      <QueryClientProvider client={queryClient}>
        <RouterProvider router={router} />
      </QueryClientProvider>
    )

    expect(await screen.findByTestId('project-index')).toBeInTheDocument()
    await waitFor(() => {
      expect(wakeCount).toBe(1)
    })

    // Navigating to a 404 project must render the route component instead of the router error boundary
    await act(() => router.navigate({ to: '/project/$ref', params: { ref: 'missing-ref' } }))
    expect(await screen.findByTestId('project-index')).toBeInTheDocument()
    expect(screen.queryByTestId('router-error')).not.toBeInTheDocument()
  })

  it('prefetches schemas and entity types for active projects and skips pg-meta for inactive projects', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
    localStorage.setItem('table-editor-sort', JSON.stringify('grouped-alphabetical'))

    const pgMetaQueries: string[] = []

    addAPIMock({
      method: 'get',
      path: '/platform/projects/:ref',
      response: ({ params }) => {
        const ref = String(params.ref)
        return HttpResponse.json<ProjectDetailResponse>(
          createProjectResponse(ref, {
            status: ref === 'paused-ref' ? 'INACTIVE' : 'ACTIVE_HEALTHY',
          })
        )
      },
    })
    addAPIMock({
      method: 'post',
      path: '/platform/pg-meta/:ref/query',
      response: async ({ request, params }) => {
        const key = new URL(request.url).searchParams.get('key') ?? ''
        pgMetaQueries.push(`${params.ref}:${key}`)
        if (key === 'schemas') {
          return HttpResponse.json<SchemasData>([
            { id: 1, name: 'auth', owner: 'postgres', comment: null },
          ])
        }
        return HttpResponse.json<EntityTypesResponse[]>([{ data: { entities: [], count: 0 } }])
      },
    })

    const { router, queryClient } = createPrefetchTestRouter('/')
    await act(() => router.load())
    render(
      <QueryClientProvider client={queryClient}>
        <RouterProvider router={router} />
      </QueryClientProvider>
    )

    fireEvent.mouseEnter(await screen.findByRole('link', { name: 'Editor auth schema' }))
    await act(() => vi.advanceTimersByTimeAsync(DEFAULT_PRELOAD_DELAY))

    const expectedEntityTypesKey = entityTypeKeys.list('active-ref', {
      schemas: ['auth'],
      search: undefined,
      sort: 'grouped-alphabetical',
      limit: 100,
      filterTypes: Object.values(ENTITY_TYPE),
      excludePartitions: true,
      parentId: undefined,
      enrich: undefined,
    })

    await waitFor(() => {
      expect(queryClient.getQueryData(databaseKeys.schemas('active-ref'))).toBeDefined()
      expect(queryClient.getQueryData(expectedEntityTypesKey)).toBeDefined()
    })

    // Hovering a paused project's editor link must fetch project detail only, not pg-meta
    fireEvent.mouseEnter(screen.getByRole('link', { name: 'Paused editor' }))
    await act(() => vi.advanceTimersByTimeAsync(DEFAULT_PRELOAD_DELAY))
    await waitFor(() => {
      expect(queryClient.getQueryData(projectKeys.detail('paused-ref'))).toBeDefined()
    })
    expect(pgMetaQueries.some((entry) => entry.startsWith('paused-ref:'))).toBe(false)
  })

  it('chains table-editor and table-rows prefetches using URL search params and localStorage fallback', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true })

    addAPIMock({
      method: 'get',
      path: '/platform/projects/:ref',
      response: ({ params }) =>
        HttpResponse.json<ProjectDetailResponse>(createProjectResponse(String(params.ref))),
    })
    addAPIMock({
      method: 'post',
      path: '/platform/pg-meta/:ref/query',
      response: async ({ request }) => {
        const key = new URL(request.url).searchParams.get('key') ?? ''
        if (key === 'schemas') {
          return HttpResponse.json<SchemasData>([
            { id: 1, name: 'public', owner: 'postgres', comment: null },
          ])
        }
        if (key.startsWith('entity-types')) {
          return HttpResponse.json<EntityTypesResponse[]>([{ data: { entities: [], count: 0 } }])
        }
        if (key.startsWith('table-editor')) {
          return HttpResponse.json<Array<{ entity: Entity }>>([{ entity: MOCK_ENTITY }])
        }
        if (key === 'preflight-check') {
          return HttpResponse.json<QueryPlanRow[]>(LOW_COST_EXPLAIN_PLAN)
        }
        return HttpResponse.json<Array<Record<string, unknown>>>([{ id: 7, name: 'Ada' }])
      },
    })

    const { router, queryClient } = createPrefetchTestRouter('/')
    await act(() => router.load())
    render(
      <QueryClientProvider client={queryClient}>
        <RouterProvider router={router} />
      </QueryClientProvider>
    )

    // 1. URL search params (?filter=id:eq:7&sort=name:asc) drive the prefetched table-rows key
    fireEvent.mouseEnter(await screen.findByRole('link', { name: 'Users filtered' }))
    await act(() => vi.advanceTimersByTimeAsync(DEFAULT_PRELOAD_DELAY))

    const urlParamsRowsKey = tableRowKeys.tableRows('active-ref', {
      table: { id: 42 },
      readReplicaIdentifier: 'active-ref',
      sorts: [{ table: 'users', column: 'name', ascending: true }],
      filters: [{ column: 'id', operator: '=', value: '7' }],
      page: 1,
      limit: 100,
    })

    await waitFor(() => {
      expect(queryClient.getQueryData(tableEditorKeys.tableEditor('active-ref', 42))).toBeDefined()
      expect(queryClient.getQueryData(urlParamsRowsKey)).toEqual({
        rows: [{ idx: 0, id: 7, name: 'Ada' }],
      })
    })

    // 2. Links without search params fall back to saved localStorage sorts/filters
    saveTableEditorStateToLocalStorage({
      projectRef: 'active-ref',
      tableId: 42,
      sorts: ['id:desc'],
      filters: ['name:eq:Grace'],
    })

    fireEvent.mouseEnter(screen.getByRole('link', { name: 'Users default' }))
    await act(() => vi.advanceTimersByTimeAsync(DEFAULT_PRELOAD_DELAY))

    const localStorageRowsKey = tableRowKeys.tableRows('active-ref', {
      table: { id: 42 },
      readReplicaIdentifier: 'active-ref',
      sorts: [{ table: 'users', column: 'id', ascending: false }],
      filters: [{ column: 'name', operator: '=', value: 'Grace' }],
      page: 1,
      limit: 100,
    })

    await waitFor(() => {
      expect(queryClient.getQueryData(localStorageRowsKey)).toEqual({
        rows: [{ idx: 0, id: 7, name: 'Ada' }],
      })
    })
  })

  it('blocks expensive table-rows queries via preflightCheck on cold direct navigation', async () => {
    const queryKeys: string[] = []

    addAPIMock({
      method: 'get',
      path: '/platform/projects/:ref',
      response: ({ params }) =>
        HttpResponse.json<ProjectDetailResponse>(createProjectResponse(String(params.ref))),
    })
    addAPIMock({
      method: 'post',
      path: '/platform/pg-meta/:ref/query',
      response: async ({ request }) => {
        const key = new URL(request.url).searchParams.get('key') ?? ''
        queryKeys.push(key)
        if (key === 'schemas') {
          return HttpResponse.json<SchemasData>([
            { id: 1, name: 'public', owner: 'postgres', comment: null },
          ])
        }
        if (key.startsWith('entity-types')) {
          return HttpResponse.json<EntityTypesResponse[]>([{ data: { entities: [], count: 0 } }])
        }
        if (key.startsWith('table-editor')) {
          return HttpResponse.json<Array<{ entity: Entity }>>([{ entity: MOCK_ENTITY }])
        }
        if (key === 'preflight-check') {
          return HttpResponse.json<QueryPlanRow[]>(HIGH_COST_EXPLAIN_PLAN)
        }
        return HttpResponse.json<Array<Record<string, unknown>>>([{ id: 7, name: 'Ada' }])
      },
    })

    const { router, queryClient } = createPrefetchTestRouter('/project/active-ref/editor/42')
    await act(() => router.load())
    render(
      <QueryClientProvider client={queryClient}>
        <RouterProvider router={router} />
      </QueryClientProvider>
    )

    expect(await screen.findByTestId('editor-table')).toBeInTheDocument()
    await waitFor(() => {
      expect(queryKeys).toContain('preflight-check')
    })
    expect(queryKeys.some((key) => key.startsWith('table-rows'))).toBe(false)
  })

  it('gates read-replica selection in the table loader behind the dashboardPreferences flag', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true })

    localStorage.setItem(
      LOCAL_STORAGE_KEYS.DASHBOARD_PREFERENCES('active-ref'),
      JSON.stringify({ defaultDatabase: 'active-ref-rr-1' })
    )

    addAPIMock({
      method: 'get',
      path: '/platform/projects/:ref',
      response: ({ params }) =>
        HttpResponse.json<ProjectDetailResponse>(createProjectResponse(String(params.ref))),
    })
    addAPIMock({
      method: 'post',
      path: '/platform/pg-meta/:ref/query',
      response: async ({ request }) => {
        const key = new URL(request.url).searchParams.get('key') ?? ''
        if (key === 'schemas') {
          return HttpResponse.json<SchemasData>([
            { id: 1, name: 'public', owner: 'postgres', comment: null },
          ])
        }
        if (key.startsWith('entity-types')) {
          return HttpResponse.json<EntityTypesResponse[]>([{ data: { entities: [], count: 0 } }])
        }
        if (key.startsWith('table-editor')) {
          return HttpResponse.json<Array<{ entity: Entity }>>([{ entity: MOCK_ENTITY }])
        }
        if (key === 'preflight-check') {
          return HttpResponse.json<QueryPlanRow[]>(LOW_COST_EXPLAIN_PLAN)
        }
        return HttpResponse.json<Array<Record<string, unknown>>>([{ id: 7, name: 'Ada' }])
      },
    })

    const mockReplicas: Database[] = [
      {
        identifier: 'active-ref-rr-1',
        connectionString: 'postgresql://replica',
        status: 'ACTIVE_HEALTHY',
      } as Database,
    ]

    // 1. With dashboardPreferences disabled, loader must stay on primary even with a saved healthy replica
    const first = createPrefetchTestRouter('/')
    first.queryClient.setQueryData(replicaKeys.list('active-ref'), mockReplicas)
    await act(() => first.router.load())
    const firstRender = render(
      <QueryClientProvider client={first.queryClient}>
        <RouterProvider router={first.router} />
      </QueryClientProvider>
    )

    fireEvent.mouseEnter(await screen.findByRole('link', { name: 'Users default' }))
    await act(() => vi.advanceTimersByTimeAsync(DEFAULT_PRELOAD_DELAY))

    const primaryRowsKey = tableRowKeys.tableRows('active-ref', {
      table: { id: 42 },
      readReplicaIdentifier: 'active-ref',
      sorts: [],
      filters: [],
      page: 1,
      limit: 100,
    })
    const replicaRowsKey = tableRowKeys.tableRows('active-ref', {
      table: { id: 42 },
      readReplicaIdentifier: 'active-ref-rr-1',
      sorts: [],
      filters: [],
      page: 1,
      limit: 100,
    })

    await waitFor(() => {
      expect(first.queryClient.getQueryData(primaryRowsKey)).toBeDefined()
    })
    expect(first.queryClient.getQueryData(replicaRowsKey)).toBeUndefined()
    firstRender.unmount()

    // 2. With dashboardPreferences enabled, loader selects the saved healthy replica
    setDashboardPreferencesFlagEnabled(true)
    const second = createPrefetchTestRouter('/')
    second.queryClient.setQueryData(replicaKeys.list('active-ref'), mockReplicas)
    await act(() => second.router.load())
    render(
      <QueryClientProvider client={second.queryClient}>
        <RouterProvider router={second.router} />
      </QueryClientProvider>
    )

    fireEvent.mouseEnter(await screen.findByRole('link', { name: 'Users default' }))
    await act(() => vi.advanceTimersByTimeAsync(DEFAULT_PRELOAD_DELAY))

    await waitFor(() => {
      expect(second.queryClient.getQueryData(replicaRowsKey)).toBeDefined()
    })
  })
})
