import { QueryClient } from '@tanstack/react-query'
import { act, waitFor } from '@testing-library/react'
import type { platformComponents as components } from 'api-types'
import { HttpResponse } from 'msw'
import { beforeEach, describe, expect, test } from 'vitest'

import { DEFAULT_ROLES_FILTER, useActivityFilters } from './useActivityFilters'
import { useSelectActivityPid } from './useSelectActivityPid'
import { databaseKeys } from '@/data/database/keys'
import { projectKeys } from '@/data/projects/keys'
import { Route as ConnectionsRoute } from '@/routes/project/$ref/observability/connections'
import { customRenderHook } from '@/tests/lib/custom-render'
import { addAPIMock } from '@/tests/lib/msw'

type ProjectDetailResponse = components['schemas']['ProjectDetailResponse_Output']

const MOCK_PROJECT: ProjectDetailResponse = {
  cloud_provider: 'AWS',
  connectionString: 'postgresql://postgres:password@db.default.supabase.co:5432/postgres',
  db_host: 'db.default.supabase.co',
  dbVersion: 'supabase-postgres-15.1.0',
  high_availability: false,
  id: 1,
  infra_compute_size: 'micro',
  inserted_at: '2026-01-01T00:00:00.000Z',
  integration_source: null,
  is_branch_enabled: false,
  is_physical_backups_enabled: false,
  name: 'Default Project',
  organization_id: 1,
  ref: 'default',
  region: 'us-east-1',
  restUrl: 'https://default.supabase.co',
  status: 'ACTIVE_HEALTHY',
  subscription_id: 'subscription-1',
  updated_at: '2026-01-01T00:00:00.000Z',
}

const connectionsSearchValidator = ConnectionsRoute.options.validateSearch
const connectionsSearchMiddlewares = ConnectionsRoute.options.search?.middlewares

describe('DatabaseConnections URL state', () => {
  beforeEach(() => {
    addAPIMock({
      method: 'get',
      path: '/platform/projects/:ref',
      response: () => HttpResponse.json<ProjectDetailResponse>(MOCK_PROJECT),
    })
    addAPIMock({
      method: 'post',
      path: '/platform/pg-meta/:ref/query',
      response: () => HttpResponse.json<Record<string, unknown>[]>([]),
    })
  })
  test('parses legacy CSV filter params and canonicalizes to repeated keys on update', async () => {
    const { result, router } = customRenderHook(() => useActivityFilters(), {
      routeId: '/project/$ref/observability/connections',
      initialUrl:
        '/project/default/observability/connections?roles=anon,postgres&states=active,idle&view=blockers',
      searchValidator: connectionsSearchValidator,
      searchMiddlewares: connectionsSearchMiddlewares,
    })

    expect(result.current.filters).toEqual({
      search: '',
      states: ['active', 'idle'],
      applications: [],
      roles: ['anon', 'postgres'],
      view: 'blockers',
    })

    await act(async () => {
      result.current.setFilters({ states: ['active', 'idle in transaction'] })
    })

    await waitFor(() =>
      expect(result.current.filters.states).toEqual(['active', 'idle in transaction'])
    )
    const params = new URLSearchParams(router.state.location.searchStr)
    expect(params.getAll('states')).toEqual(['active', 'idle in transaction'])
    expect(params.get('view')).toBe('blockers')
  })

  test('encodes empty roles as ?roles= so reloading preserves all-roles instead of reverting to defaults', async () => {
    const { result, router } = customRenderHook(() => useActivityFilters(), {
      routeId: '/project/$ref/observability/connections',
      initialUrl: '/project/default/observability/connections',
      searchValidator: connectionsSearchValidator,
      searchMiddlewares: connectionsSearchMiddlewares,
    })

    expect(result.current.filters.roles).toEqual(DEFAULT_ROLES_FILTER)

    await act(async () => {
      result.current.setFilters({ roles: [] })
    })

    await waitFor(() => expect(result.current.filters.roles).toEqual([]))
    expect(router.state.location.searchStr).toBe('?roles=')

    // Simulate reloading the serialized URL from scratch
    const reloaded = customRenderHook(() => useActivityFilters(), {
      routeId: '/project/$ref/observability/connections',
      initialUrl: `/project/default/observability/connections${router.state.location.searchStr}`,
      searchValidator: connectionsSearchValidator,
      searchMiddlewares: connectionsSearchMiddlewares,
    })
    expect(reloaded.result.current.filters.roles).toEqual([])

    // Resetting back to default roles strips `roles` from the URL
    await act(async () => {
      result.current.setFilters({ roles: DEFAULT_ROLES_FILTER })
    })

    await waitFor(() => expect(result.current.filters.roles).toEqual(DEFAULT_ROLES_FILTER))
    expect(router.state.location.searchStr).toBe('')
  })

  test('selectPid clears hiding filters and sets pid atomically without pushing history', async () => {
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false, staleTime: Infinity } },
    })
    queryClient.setQueryData(projectKeys.detail('default'), {
      ref: 'default',
      connectionString: 'postgres://test',
    })
    queryClient.setQueryData(databaseKeys.databaseActivity('default'), [
      {
        pid: 4242,
        role_name: 'supabase_admin',
        application_name: 'worker',
        blocked_by: [],
        query: 'SELECT 1',
        backend_start: '2026-01-01T00:00:00Z',
        query_start: '2026-01-01T00:00:00Z',
        transaction_start: null,
        state_change: null,
        state: 'active',
        wait_event_type: null,
        wait_event: null,
      },
    ])

    const { result, router } = customRenderHook(
      () => ({
        filters: useActivityFilters(),
        pid: useSelectActivityPid(),
      }),
      {
        queryClient,
        routeId: '/project/$ref/observability/connections',
        initialUrl: '/project/default/observability/connections?view=blockers',
        searchValidator: connectionsSearchValidator,
        searchMiddlewares: connectionsSearchMiddlewares,
      }
    )

    const historyLengthBefore = router.history.length

    await act(async () => {
      result.current.pid.selectPid(4242)
    })

    await waitFor(() => expect(result.current.pid.selectedPid).toBe(4242))
    expect(result.current.filters.filters).toEqual({
      search: '',
      states: [],
      applications: [],
      roles: [],
      view: '',
    })
    const params = new URLSearchParams(router.state.location.searchStr)
    expect(params.get('pid')).toBe('4242')
    expect(params.get('roles')).toBe('')
    expect(params.has('view')).toBe(false)
    expect(router.history.length).toBe(historyLengthBefore)
  })

  test('recovers cleanly from invalid view and pid query params', async () => {
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    })
    const { result } = customRenderHook(
      () => ({
        filters: useActivityFilters(),
        pid: useSelectActivityPid(),
      }),
      {
        queryClient,
        routeId: '/project/$ref/observability/connections',
        initialUrl: '/project/default/observability/connections?view=unknown&pid=notanumber',
        searchValidator: connectionsSearchValidator,
        searchMiddlewares: connectionsSearchMiddlewares,
      }
    )

    expect(result.current.filters.filters.view).toBe('')
    expect(result.current.pid.selectedPid).toBeNull()

    await waitFor(() =>
      expect(queryClient.getQueryData(projectKeys.detail('default'))).toBeDefined()
    )
    await waitFor(() => expect(queryClient.isFetching()).toBe(0))
  })
})
