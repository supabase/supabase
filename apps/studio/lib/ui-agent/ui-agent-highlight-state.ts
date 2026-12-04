import { proxy, ref, useSnapshot } from 'valtio'

export type UiAgentTarget = {
  id: number
  element: HTMLElement
  label: string
}

export type UiAgentConfirm = {
  id: number
  element: HTMLElement | undefined
  message: string
  resolve: (isAllowed: boolean) => void
}

const state = proxy<{ target: UiAgentTarget | null; confirm: UiAgentConfirm | null }>({
  target: null,
  confirm: null,
})

let nextId = 0
let clearTimer: ReturnType<typeof setTimeout> | undefined

/** How long the outline stays on a control after the agent acts on it. */
const LINGER_MS = 1400

/** Outlines `element` with `label` until the next target replaces it or it lingers out. */
export function showUiAgentTarget(element: HTMLElement, label: string) {
  clearTimeout(clearTimer)
  state.target = { id: ++nextId, element: ref(element), label }
  clearTimer = setTimeout(() => {
    state.target = null
  }, LINGER_MS)
}

/**
 * Asks the person to approve a step that a `data-agent-confirm` mark covers. Resolves with their
 * answer, or `false` when the bridge gives up waiting and aborts `signal`.
 */
export function requestUiAgentConfirm({
  element,
  message,
  signal,
}: {
  element: HTMLElement | undefined
  message: string
  signal: AbortSignal
}): Promise<boolean> {
  clearTimeout(clearTimer)
  return new Promise<boolean>((resolve) => {
    const id = ++nextId
    const settle = (isAllowed: boolean) => {
      if (state.confirm?.id === id) state.confirm = null
      signal.removeEventListener('abort', onAbort)
      resolve(isAllowed)
    }
    const onAbort = () => settle(false)
    signal.addEventListener('abort', onAbort)
    state.confirm = {
      id,
      element: element ? ref(element) : undefined,
      message,
      resolve: ref(settle),
    }
  })
}

export function useUiAgentHighlightSnapshot() {
  return useSnapshot(state)
}
