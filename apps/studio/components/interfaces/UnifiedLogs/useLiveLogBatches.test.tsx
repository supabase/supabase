import { act, renderHook } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { useLiveLogBatches } from './useLiveLogBatches'

const initialPage = { data: [{ id: 'initial' }] }
const arrivalPage = { data: [{ id: 'arrival' }, ...initialPage.data] }
const successfulPoll = { isError: false, data: { pages: [arrivalPage, initialPage] } }

function setup(firstPage: typeof initialPage | undefined = initialPage) {
  const fetchNextPage = vi.fn(async () => successfulPoll)
  const fetchPreviousPage = vi.fn(async () => successfulPoll)
  const refetchLogs = vi.fn(async () => successfulPoll)
  const refetchCounts = vi.fn(async () => ({ isError: false }))
  const props: Pick<
    Parameters<typeof useLiveLogBatches>[0],
    'scope' | 'rows' | 'firstPage' | 'isPlaceholderData'
  > = {
    scope: 'original',
    rows: firstPage?.data ?? [],
    firstPage,
    isPlaceholderData: false,
  }
  const hook = renderHook(
    (current) =>
      useLiveLogBatches({
        ...current,
        fetchNextPage,
        fetchPreviousPage,
        refetchLogs,
        refetchCounts,
      }),
    { initialProps: props }
  )
  return { ...hook, props, fetchNextPage, fetchPreviousPage, refetchLogs, refetchCounts }
}

describe('useLiveLogBatches', () => {
  it('ignores failed, empty, duplicate and stale older pages and preserves boundaries through a live prepend', async () => {
    const { result, props, rerender, fetchNextPage: fetch } = setup()
    const older = { data: [{ id: 'initial' }, { id: 'older' }] }
    fetch.mockResolvedValue({ isError: false, data: { pages: [initialPage, older] } })
    fetch.mockResolvedValueOnce({ isError: true, data: { pages: [older] } })
    fetch.mockResolvedValueOnce({ isError: false, data: { pages: [initialPage, { data: [] }] } })
    await act(async () => result.current.loadOlderLogs())
    await act(async () => result.current.loadOlderLogs())
    expect(result.current.olderBatches).toEqual([])
    await act(async () => result.current.loadOlderLogs())
    rerender({ ...props, rows: older.data })
    await act(async () => result.current.loadOlderLogs())
    await act(async () => result.current.fetchLiveLogs())
    rerender({ ...props, rows: [...arrivalPage.data, older.data[1]], firstPage: arrivalPage })
    expect(result.current.rows.map((row) => row.id)).toEqual(['arrival', 'initial', 'older'])
    expect(result.current.olderBatches).toEqual([
      { ids: ['older'], refreshedAt: expect.any(Number) },
    ])
    fetch.mockResolvedValueOnce({ isError: false, data: { pages: [{ data: [{ id: 'stale' }] }] } })
    const pending = result.current.loadOlderLogs()
    rerender({ ...props, scope: 'changed' })
    await act(async () => pending)
    expect(result.current.olderBatches).toEqual([])
  })

  it('treats a joined initial load as the baseline and marks the following arrival', async () => {
    const { result, rerender, props, fetchPreviousPage } = setup()
    rerender({ ...props, rows: [], firstPage: undefined })
    fetchPreviousPage.mockResolvedValueOnce({ isError: false, data: { pages: [initialPage] } })
    await act(async () => result.current.fetchLiveLogs())
    expect(result.current.batches).toEqual([])

    rerender(props)
    await act(async () => result.current.fetchLiveLogs())
    rerender({ ...props, rows: arrivalPage.data, firstPage: arrivalPage })
    expect(result.current.batches).toEqual([{ ids: ['arrival'], refreshedAt: expect.any(Number) }])
    expect(result.current.rows.map((row) => row.id)).toEqual(['arrival', 'initial'])
  })

  it('marks the first arrival after an empty loaded baseline', async () => {
    const { result, rerender, props } = setup({ data: [] })
    await act(async () => result.current.fetchLiveLogs())
    rerender({ ...props, rows: arrivalPage.data, firstPage: arrivalPage })
    expect(result.current.batches).toEqual([
      { ids: ['arrival', 'initial'], refreshedAt: expect.any(Number) },
    ])
  })

  it('keeps the polling callback stable while arrivals and older pages update', async () => {
    const { result, rerender, props, refetchCounts } = setup()
    const poll = result.current.fetchLiveLogs
    await act(async () => poll())
    rerender({ ...props, rows: [...arrivalPage.data, { id: 'older' }], firstPage: arrivalPage })
    expect(result.current.fetchLiveLogs).toBe(poll)
    expect(result.current.rows.map((row) => row.id)).toEqual(['arrival', 'initial', 'older'])
    expect(result.current.batches).toHaveLength(1)
    expect(refetchCounts).toHaveBeenCalledOnce()
  })

  it.each(['fetchLiveLogs', 'refreshLogs'] as const)(
    'rejects a stale %s completion after leaving and returning to a scope',
    async (fetchMethod) => {
      const { result, rerender, props, fetchPreviousPage, refetchLogs, refetchCounts } = setup()
      let resolvePoll = (_response: typeof successfulPoll) => {}
      const fetch = fetchMethod === 'fetchLiveLogs' ? fetchPreviousPage : refetchLogs
      fetch.mockImplementationOnce(() => new Promise((resolve) => (resolvePoll = resolve)))
      const pending = result.current[fetchMethod]()
      rerender({ ...props, scope: 'different' })
      rerender(props)
      await act(async () => {
        resolvePoll(successfulPoll)
        await pending
      })
      expect(result.current.batches).toEqual([])
      expect(refetchCounts).not.toHaveBeenCalled()
    }
  )

  it.each(['fetchLiveLogs', 'refreshLogs'] as const)(
    'ignores placeholder data and failed %s requests',
    async (fetchMethod) => {
      const { result, rerender, props, fetchPreviousPage, refetchLogs, refetchCounts } = setup()
      const fetch = fetchMethod === 'fetchLiveLogs' ? fetchPreviousPage : refetchLogs
      rerender({ ...props, isPlaceholderData: true })
      await act(async () => result.current[fetchMethod]())
      expect(fetch).not.toHaveBeenCalled()
      rerender(props)
      fetch.mockResolvedValueOnce({ ...successfulPoll, isError: true })
      await act(async () => result.current[fetchMethod]())
      expect(result.current.batches).toEqual([])
      expect(refetchCounts).not.toHaveBeenCalled()
    }
  )

  it('does not count zero-result polls or older pagination', async () => {
    const { result, rerender, props, fetchPreviousPage } = setup()
    fetchPreviousPage.mockResolvedValue({
      isError: false,
      data: { pages: [{ data: [] }, initialPage] },
    })
    await act(async () => result.current.fetchLiveLogs())
    rerender({ ...props, rows: [...initialPage.data, { id: 'older' }] })
    expect(result.current.batches).toEqual([])
  })

  it('keeps manual arrivals ahead of live history through later polls and older pagination', async () => {
    const { result, rerender, props, refetchLogs, fetchPreviousPage } = setup()
    await act(async () => result.current.fetchLiveLogs())
    rerender({ ...props, rows: arrivalPage.data, firstPage: arrivalPage })

    const historicalRows = [...arrivalPage.data, { id: 'already-older' }]
    rerender({ ...props, rows: historicalRows, firstPage: arrivalPage })

    const manualPage = { data: [{ id: 'manual-first' }, ...arrivalPage.data] }
    const retainedPage = {
      data: [{ id: 'manual-second' }, ...initialPage.data, { id: 'already-older' }],
    }
    refetchLogs.mockResolvedValueOnce({
      isError: false,
      data: { pages: [manualPage, retainedPage] },
    })
    await act(async () => result.current.refreshLogs())
    const refreshedRows = [...manualPage.data, { id: 'manual-second' }, { id: 'already-older' }]
    rerender({ ...props, rows: refreshedRows, firstPage: manualPage })
    const expectedOrder = ['manual-first', 'manual-second', 'arrival', 'initial', 'already-older']
    expect(result.current.rows.map((row) => row.id)).toEqual(expectedOrder)

    const olderRows = [...refreshedRows, { id: 'older' }]
    rerender({ ...props, rows: olderRows, firstPage: manualPage })
    expect(result.current.rows.map((row) => row.id)).toEqual([...expectedOrder, 'older'])
    const nextPollPage = { data: [...manualPage.data] }
    fetchPreviousPage.mockResolvedValueOnce({
      isError: false,
      data: { pages: [nextPollPage, retainedPage] },
    })
    await act(async () => result.current.fetchLiveLogs())
    rerender({ ...props, rows: olderRows, firstPage: nextPollPage })
    expect(result.current.rows.map((row) => row.id)).toEqual([...expectedOrder, 'older'])
    expect(result.current.batches.map((batch) => batch.ids)).toEqual([
      ['manual-first', 'manual-second'],
      ['arrival'],
    ])
  })

  it('counts overlapping polling completions once', async () => {
    const { result } = setup()
    await act(async () => {
      await Promise.all([result.current.fetchLiveLogs(), result.current.fetchLiveLogs()])
    })
    expect(result.current.batches).toHaveLength(1)
  })
})
