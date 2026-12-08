import { act, fireEvent, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, test, vi } from 'vitest'

import { QueryPerformanceFilterBar } from '../QueryPerformanceFilterBar'
import { useIndexInvalidation } from './useIndexInvalidation'
import { useQueryPerformanceSort } from './useQueryPerformanceSort'
import { Route as QueryPerformanceRoute } from '@/routes/project/$ref/observability/query-performance'
import { customRender, customRenderHook } from '@/tests/lib/custom-render'

describe('QueryPerformance URL search state', () => {
  afterEach(() => {
    vi.useRealTimers()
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

    const { router } = customRender(
      <QueryPerformanceFilterBar showRolesFilter showSourceFilter />,
      {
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

  test('returns default sort and index invalidation without throwing outside the query-performance route (e.g. Table Editor Index Advisor)', () => {
    const { result } = customRenderHook(
      () => ({
        sort: useQueryPerformanceSort(),
        invalidate: useIndexInvalidation(),
      }),
      {
        initialUrl: '/project/default/editor/1',
      }
    )

    expect(result.current.sort.sort).toBeNull()
    expect(result.current.invalidate).toBeTypeOf('function')
  })
})
