import { useCallback, useMemo, useRef, useState } from 'react'

import { getNewLiveLogBatch, LiveLogBatch, orderLiveLogRows } from './LiveLogBatches.utils'

type LiveLogSession = {
  scope: string
  generation: symbol
  batches: LiveLogBatch[]
  olderBatches: LiveLogBatch[]
  baselineIds: string[]
}

type FetchLogs<T> = () => Promise<{
  isError: boolean
  data?: { pages: { data: T[] }[] }
}>

const createSession = (scope: string): LiveLogSession => ({
  scope,
  generation: Symbol(),
  batches: [],
  olderBatches: [],
  baselineIds: [],
})

export function useLiveLogBatches<T extends { id: string }>({
  scope,
  rows,
  firstPage,
  isPlaceholderData,
  fetchPreviousPage,
  fetchNextPage,
  refetchLogs,
  refetchCounts,
}: {
  scope: string
  rows: T[]
  firstPage: { data: T[] } | undefined
  isPlaceholderData: boolean
  fetchNextPage: FetchLogs<T>
  fetchPreviousPage: FetchLogs<T>
  refetchLogs: FetchLogs<T>
  refetchCounts: () => Promise<{ isError: boolean }>
}) {
  const [session, setSession] = useState(() => createSession(scope))
  let currentSession = session
  if (session.scope !== scope) {
    currentSession = createSession(scope)
    setSession(currentSession)
  }

  const orderedRows = useMemo(
    () => orderLiveLogRows(rows, currentSession.batches, currentSession.baselineIds),
    [rows, currentSession.batches, currentSession.baselineIds]
  )
  const latest = useRef({
    session: currentSession,
    rows: orderedRows,
    firstPage,
    isPlaceholderData,
    fetchPreviousPage,
    refetchLogs,
    refetchCounts,
  })
  latest.current = {
    session: currentSession,
    rows: orderedRows,
    firstPage,
    isPlaceholderData,
    fetchPreviousPage,
    refetchLogs,
    refetchCounts,
  }

  const fetchLogs = useCallback(async (mode: 'live' | 'manual') => {
    const previous = latest.current
    if (previous.isPlaceholderData) return

    const response = await (mode === 'live' ? previous.fetchPreviousPage() : previous.refetchLogs())
    if (response.isError || previous.session.generation !== latest.current.session.generation) {
      return response
    }

    const page = response.data?.pages[0]
    const hasCompletedRefresh =
      previous.firstPage !== undefined &&
      page !== undefined &&
      (mode === 'manual' || page !== previous.firstPage)
    if (hasCompletedRefresh) {
      const refreshedRows =
        mode === 'live' ? page.data : (response.data?.pages.flatMap((entry) => entry.data) ?? [])
      const batch = getNewLiveLogBatch(refreshedRows, previous.rows, Date.now())
      setSession((current) => {
        if (current.generation !== previous.session.generation) return current
        const batchedIds = new Set(current.batches.flatMap((entry) => entry.ids))
        const baselineIds = new Set([...current.baselineIds, ...previous.rows.map((row) => row.id)])
        const newIds = batch?.ids.filter((id) => !batchedIds.has(id) && !baselineIds.has(id)) ?? []
        return {
          ...current,
          batches:
            batch && newIds.length > 0
              ? [{ ...batch, ids: newIds }, ...current.batches]
              : current.batches,
          baselineIds: [...baselineIds].filter((id) => !batchedIds.has(id)),
        }
      })
    }
    await previous.refetchCounts()
    return response
  }, [])

  const loadOlderLogs = useCallback(async () => {
    const previous = latest.current
    if (previous.isPlaceholderData) return
    const response = await fetchNextPage()
    const page = response.data?.pages.at(-1)
    if (response.isError || !page) return
    const batch = getNewLiveLogBatch(page.data, previous.rows, Date.now())
    if (!batch) return
    setSession((current) => {
      if (current.generation !== previous.session.generation) return current
      const marked = new Set(current.olderBatches.flatMap((older) => older.ids))
      const ids = batch.ids.filter((id) => !marked.has(id))
      if (!ids.length) return current
      return { ...current, olderBatches: [...current.olderBatches, { ...batch, ids }] }
    })
  }, [fetchNextPage])

  const fetchLiveLogs = useCallback(() => fetchLogs('live'), [fetchLogs])
  const refreshLogs = useCallback(() => fetchLogs('manual'), [fetchLogs])

  return useMemo(
    () => ({
      rows: orderedRows,
      batches: currentSession.batches,
      olderBatches: currentSession.olderBatches,
      loadOlderLogs,
      fetchLiveLogs,
      refreshLogs,
    }),
    [
      orderedRows,
      currentSession.batches,
      currentSession.olderBatches,
      loadOlderLogs,
      fetchLiveLogs,
      refreshLogs,
    ]
  )
}
