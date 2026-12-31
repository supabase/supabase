import { QueryClient } from '@tanstack/react-query'
import { act, fireEvent, screen, waitFor } from '@testing-library/react'
import type { platformComponents as components } from 'api-types'
import { mockAnimationsApi } from 'jsdom-testing-mocks'
import { HttpResponse } from 'msw'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import { useIndexInvalidation } from './hooks/useIndexInvalidation'
import { useQueryPerformanceSort } from './hooks/useQueryPerformanceSort'
import { QueryPerformanceFilterBar } from './QueryPerformanceFilterBar'
import { projectKeys } from '@/data/projects/keys'
import { createQueryHooks } from '@/hooks/misc/createQueryHooks'
import { Route as QueryPerformanceRoute } from '@/routes/project/$ref/observability/query-performance'
import { customRender, customRenderHook } from '@/tests/lib/custom-render'
import { addAPIMock } from '@/tests/lib/msw'

mockAnimationsApi()

const { useSetQueryState } = createQueryHooks('/project/$ref/observability/query-performance')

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

describe('QueryPerformance URL search state', () => {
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

  afterEach(() => {
    vi.useRealTimers()
  })

  test('accepts a fractional number of milliseconds in the Total Time filter', async () => {
    customRender(<QueryPerformanceFilterBar />, {
      routeId: '/project/$ref/observability/query-performance',
      initialUrl: '/project/default/observability/query-performance',
      searchValidator: QueryPerformanceRoute.options.validateSearch,
      searchMiddlewares: QueryPerformanceRoute.options.search?.middlewares,
    })

    fireEvent.click(await screen.findByRole('button', { name: 'Total Time' }))
    fireEvent.change(await screen.findByRole('spinbutton'), { target: { value: '0.5' } })
    fireEvent.click(screen.getByRole('button', { name: 'Apply' }))

    expect(await screen.findByText('> 0.5')).toBeInTheDocument()
  })

  test('round-trips JSON numeric filters, boolean indexAdvisor, and legacy CSV arrays through route validation', async () => {
    const searchValidator = QueryPerformanceRoute.options.validateSearch
    const searchMiddlewares = QueryPerformanceRoute.options.search?.middlewares

    const initialParams = new URLSearchParams({
      roles: 'anon,postgres',
      sources: 'dashboard,invalid-source',
      callsFilter: JSON.stringify({ operator: '>=', value: 100 }),
      totalTimeFilter: JSON.stringify({ operator: '>', value: 1000 }),
      indexAdvisor: 'true',
      sort: 'rows_read',
      order: 'desc',
    })

    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
    const { router } = customRender(
      <QueryPerformanceFilterBar showRolesFilter showSourceFilter />,
      {
        queryClient,
        routeId: '/project/$ref/observability/query-performance',
        initialUrl: `/project/default/observability/query-performance?${initialParams.toString()}`,
        searchValidator,
        searchMiddlewares,
      }
    )

    expect(screen.getByText('>= 100')).toBeInTheDocument()
    expect(screen.getByText('> 1000')).toBeInTheDocument()
    expect(screen.getByText('anon, postgres')).toBeInTheDocument()
    expect(screen.getByText(/Sort: rows_read/)).toBeInTheDocument()

    const matchSearch = router.state.matches.at(-1)?.search as Record<string, unknown>
    expect(matchSearch.roles).toEqual(['anon', 'postgres'])
    expect(matchSearch.sources).toEqual(['dashboard'])
    expect(matchSearch.callsFilter).toEqual({ operator: '>=', value: 100 })
    expect(matchSearch.totalTimeFilter).toEqual({ operator: '>', value: 1000 })
    expect(matchSearch.indexAdvisor).toBe(true)
    expect(matchSearch.sort).toBe('rows_read')
    expect(matchSearch.order).toBe('desc')

    await waitFor(() =>
      expect(queryClient.getQueryData(projectKeys.detail('default'))).toBeDefined()
    )
    await waitFor(() => expect(queryClient.isFetching()).toBe(0))
  })

  test('recovers cleanly from malformed JSON filters and invalid sort/order/indexAdvisor params', () => {
    const searchValidator = QueryPerformanceRoute.options.validateSearch
    const searchMiddlewares = QueryPerformanceRoute.options.search?.middlewares

    const { result, router } = customRenderHook(() => useQueryPerformanceSort(), {
      routeId: '/project/$ref/observability/query-performance',
      initialUrl:
        '/project/default/observability/query-performance?callsFilter={broken&totalTimeFilter=%7B%22operator%22%3A%22bad%22%7D&sort=not_a_col&order=sideways&indexAdvisor=maybe',
      searchValidator,
      searchMiddlewares,
    })

    expect(result.current.sort).toBeNull()
    const matchSearch = router.state.matches.at(-1)?.search as Record<string, unknown>
    expect(matchSearch.callsFilter).toBeUndefined()
    expect(matchSearch.totalTimeFilter).toBeUndefined()
    expect(matchSearch.indexAdvisor).toBe(false)
    expect(matchSearch.sort).toBeUndefined()
    expect(matchSearch.order).toBeUndefined()
  })

  test('sets and clears sort + order atomically and strips defaults on reset without re-applying stale debounced search', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true })

    const searchValidator = QueryPerformanceRoute.options.validateSearch
    const searchMiddlewares = QueryPerformanceRoute.options.search?.middlewares

    const { router } = customRender(
      <QueryPerformanceFilterBar showRolesFilter showSourceFilter />,
      {
        routeId: '/project/$ref/observability/query-performance',
        initialUrl:
          '/project/default/observability/query-performance?sort=calls&order=desc&indexAdvisor=true',
        searchValidator,
        searchMiddlewares,
      }
    )

    const searchInput = screen.getByPlaceholderText(/Filter/i)
    fireEvent.change(searchInput, { target: { value: 'select users' } })

    await act(async () => {
      await vi.advanceTimersByTimeAsync(350)
    })

    await waitFor(() =>
      expect(new URLSearchParams(router.state.location.searchStr).get('search')).toBe(
        'select users'
      )
    )

    // Reset all filters via keyboard shortcut (`F` then `C` with focus outside input)
    ;(document.activeElement as HTMLElement | null)?.blur()
    fireEvent.keyDown(document, { key: 'f', code: 'KeyF' })
    fireEvent.keyDown(document, { key: 'c', code: 'KeyC' })

    await waitFor(() => {
      const params = new URLSearchParams(router.state.location.searchStr)
      expect(params.has('search')).toBe(false)
      expect(params.has('sort')).toBe(false)
      expect(params.has('order')).toBe(false)
      expect(params.has('indexAdvisor')).toBe(false)
    })

    // Advance past debounce window to ensure reset is not undone by stale debounced value
    await act(async () => {
      await vi.advanceTimersByTimeAsync(350)
    })

    expect(new URLSearchParams(router.state.location.searchStr).has('search')).toBe(false)
  })

  test('returns default sort and index invalidation without throwing outside the query-performance route (e.g. Table Editor Index Advisor)', async () => {
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
    const { result } = customRenderHook(
      () => ({
        sort: useQueryPerformanceSort(),
        invalidate: useIndexInvalidation(),
      }),
      {
        queryClient,
        initialUrl: '/project/default/editor/1',
      }
    )

    expect(result.current.sort.sort).toBeNull()
    expect(result.current.invalidate).toBeTypeOf('function')

    await waitFor(() =>
      expect(queryClient.getQueryData(projectKeys.detail('default'))).toBeDefined()
    )
    await waitFor(() => expect(queryClient.isFetching()).toBe(0))
  })

  test('round-trips a single role containing a comma without splitting it into multiple roles', async () => {
    const searchValidator = QueryPerformanceRoute.options.validateSearch
    const searchMiddlewares = QueryPerformanceRoute.options.search?.middlewares

    const { result, router } = customRenderHook(() => useSetQueryState('roles'), {
      routeId: '/project/$ref/observability/query-performance',
      initialUrl: '/project/default/observability/query-performance',
      searchValidator,
      searchMiddlewares,
    })

    await act(async () => {
      await result.current(['team,analytics'])
    })

    await waitFor(() => {
      expect(router.state.location.searchStr).toBe('?roles%5B%5D=team%2Canalytics')
      const matchSearch = router.state.matches.at(-1)?.search as { roles?: string[] }
      expect(matchSearch.roles).toEqual(['team,analytics'])
    })

    // Simulate reloading the serialized URL from scratch and confirm the single role stays intact.
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
    const reloaded = customRender(<QueryPerformanceFilterBar showRolesFilter showSourceFilter />, {
      queryClient,
      routeId: '/project/$ref/observability/query-performance',
      initialUrl: `/project/default/observability/query-performance${router.state.location.searchStr}`,
      searchValidator,
      searchMiddlewares,
    })

    const reloadedSearch = reloaded.router.state.matches.at(-1)?.search as { roles?: string[] }
    expect(reloadedSearch.roles).toEqual(['team,analytics'])
    expect(screen.getByText('team,analytics')).toBeInTheDocument()

    await waitFor(() =>
      expect(queryClient.getQueryData(projectKeys.detail('default'))).toBeDefined()
    )
    await waitFor(() => expect(queryClient.isFetching()).toBe(0))
  })
})
