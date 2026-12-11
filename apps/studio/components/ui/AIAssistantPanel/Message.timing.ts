import { useEffect, useReducer } from 'react'

// Messages don't carry timestamps, so a turn's working time is measured here for this page
// session only. Chats reopened later, or after a reload, just say "Worked".
const workTimes = new Map<string, { totalMs: number; activeSince?: number }>()
// Set while the user's message waits for the reply's first part, so the turn counts from the send
let pendingTurnStart: number | undefined

/** Marks when the user's latest message started a turn. */
export function useTurnStart(isWaiting: boolean) {
  useEffect(() => {
    if (isWaiting) pendingTurnStart ??= Date.now()
  }, [isWaiting])
}

/** Total time an assistant message spent working, once it has stopped. */
export function useWorkDuration(messageId: string, isActive: boolean): number | undefined {
  const [, rerender] = useReducer((count: number) => count + 1, 0)

  useEffect(() => {
    const entry = workTimes.get(messageId)
    if (isActive) {
      if (!entry) {
        workTimes.set(messageId, { totalMs: 0, activeSince: pendingTurnStart ?? Date.now() })
        pendingTurnStart = undefined
      } else if (entry.activeSince === undefined) {
        // Continuing after an approval: time spent waiting on the user is left out
        entry.activeSince = Date.now()
      }
    } else if (entry?.activeSince !== undefined) {
      entry.totalMs += Date.now() - entry.activeSince
      entry.activeSince = undefined
      rerender()
    }
  }, [messageId, isActive])

  const entry = workTimes.get(messageId)
  return entry && entry.activeSince === undefined ? entry.totalMs : undefined
}
