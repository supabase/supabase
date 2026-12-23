import { act, waitFor } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { legacyLogsReplicaSearchSchema, useLogsUrlState } from './useLogsUrlState'
import { customRenderHook } from '@/tests/lib/custom-render'

describe('useLogsUrlState', () => {
  it('reads URL params and safely recovers from malformed JSON in `f` without losing sibling params', () => {
    const { result } = customRenderHook(() => useLogsUrlState(), {
      initialUrl:
        '/project/default/logs/edge-logs?s=timeout&its=2026-01-01T00:00:00Z&ite=2026-01-01T01:00:00Z&log=log-1&f=%7Binvalid',
      searchValidator: legacyLogsReplicaSearchSchema,
    })

    expect(result.current.search).toBe('timeout')
    expect(result.current.timestampStart).toBe('2026-01-01T00:00:00Z')
    expect(result.current.timestampEnd).toBe('2026-01-01T01:00:00Z')
    expect(result.current.selectedLogId).toBe('log-1')
    expect(result.current.filters).toEqual({})
  })

  it('round-trips JSON `f` filters, updates single keys, and strips `?f=` when emptied', async () => {
    const { result, router } = customRenderHook(() => useLogsUrlState(), {
      initialUrl: '/project/default/logs/edge-logs',
      searchValidator: legacyLogsReplicaSearchSchema,
    })

    await act(async () => {
      result.current.setFilters({ status_code: { error: true } })
    })

    await waitFor(() => {
      expect(result.current.filters).toEqual({ status_code: { error: true } })
    })
    expect(new URLSearchParams(router.state.location.searchStr).get('f')).toBe(
      '{"status_code":{"error":true}}'
    )

    await act(async () => {
      result.current.updateFilter('search_query', 'deadlock')
    })

    await waitFor(() => {
      expect(result.current.filters).toEqual({
        status_code: { error: true },
        search_query: 'deadlock',
      })
    })

    await act(async () => {
      result.current.setFilters({ database: undefined })
    })

    await waitFor(() => {
      expect(result.current.filters).toEqual({})
      expect(new URLSearchParams(router.state.location.searchStr).has('f')).toBe(false)
    })
  })

  it('round-trips object `f` filters on routes without a legacy logs search validator (e.g. UserLogs)', async () => {
    const { result, router } = customRenderHook(() => useLogsUrlState(), {
      initialUrl: '/project/default/auth/users?show=user-1',
    })

    await act(async () => {
      result.current.setFilters({
        search_query: 'user-1',
        status_code: { client_error: true, server_error: true },
      })
    })

    await waitFor(() => {
      expect(result.current.filters).toEqual({
        search_query: 'user-1',
        status_code: { client_error: true, server_error: true },
      })
    })
    expect(new URLSearchParams(router.state.location.searchStr).get('show')).toBe('user-1')

    await act(async () => {
      result.current.setFilters({})
    })

    await waitFor(() => {
      expect(result.current.filters).toEqual({})
      expect(router.state.location.searchStr).toBe('?show=user-1')
    })
  })

  it('updates `its`/`ite` and `log` atomically and resets legacy params while preserving unrelated `db`', async () => {
    const { result, router } = customRenderHook(() => useLogsUrlState(), {
      initialUrl: '/project/default/logs/postgres-logs?db=replica-1&s=err&log=log-9',
      searchValidator: legacyLogsReplicaSearchSchema,
    })
    const initialHistoryLength = router.history.length

    await act(async () => {
      result.current.setTimeRange('2026-02-01T00:00:00Z', '2026-02-01T01:00:00Z')
    })

    await waitFor(() => {
      expect(result.current.timestampStart).toBe('2026-02-01T00:00:00Z')
      expect(result.current.timestampEnd).toBe('2026-02-01T01:00:00Z')
    })
    expect(router.history.length).toBe(initialHistoryLength)

    await act(async () => {
      result.current.setSelectedLogId('log-10')
    })

    await waitFor(() => {
      expect(result.current.selectedLogId).toBe('log-10')
    })

    await act(async () => {
      result.current.setSelectedLogId(null)
    })

    await waitFor(() => {
      expect(result.current.selectedLogId).toBeNull()
      expect(new URLSearchParams(router.state.location.searchStr).has('log')).toBe(false)
    })

    await act(async () => {
      result.current.reset()
    })

    await waitFor(() => {
      expect(result.current.search).toBe('')
      expect(result.current.timestampStart).toBe('')
      expect(result.current.timestampEnd).toBe('')
      expect(result.current.selectedLogId).toBeNull()
      expect(result.current.filters).toEqual({})
    })
    expect(router.state.location.searchStr).toBe('?db=replica-1')
  })
})
