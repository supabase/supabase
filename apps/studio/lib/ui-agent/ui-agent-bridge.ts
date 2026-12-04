import { createAgent, type AgentAction } from '@ui-sdk/react/agent'
import { elementOf } from '@ui-sdk/react/observe'

import { requestUiAgentConfirm, showUiAgentTarget } from './ui-agent-highlight-state'

/** A short pause so the outline lands on a control before it changes. */
const LEAD_IN_MS = 500

type UiAgent = ReturnType<typeof createAgent>

let agent: UiAgent | undefined

function findElement(ref: string): HTMLElement | undefined {
  try {
    return elementOf(ref)
  } catch {
    return undefined
  }
}

/**
 * For a choice in a list, outline the chosen row when it's on screen rather than the whole list.
 * Rows are found by their `title`, which Studio's list rows set to the item's name.
 */
function findTarget(step: AgentAction): HTMLElement | undefined {
  const element = findElement(step.ref)
  if (element && step.component === 'agent-cells') return findCell(element, step.args) ?? element
  const [value] = step.args
  if (!element || step.component !== 'agent-choice' || typeof value !== 'string') return element
  return element.querySelector<HTMLElement>(`[title="${CSS.escape(value)}"]`) ?? element
}

/** The grid cell an `editCell` step names, by a value in its row and its column's name. */
function findCell(grid: HTMLElement, [row, column]: unknown[]): HTMLElement | undefined {
  const header = [...grid.querySelectorAll<HTMLElement>('[role="columnheader"]')].find((cell) =>
    cell.textContent?.trim().startsWith(String(column))
  )
  const colIndex = header?.getAttribute('aria-colindex')
  if (!colIndex) return undefined
  const rowElement = [...grid.querySelectorAll<HTMLElement>('[role="row"]')].find((candidate) =>
    [...candidate.querySelectorAll('[role="gridcell"]')].some(
      (cell) => cell.textContent?.trim() === String(row)
    )
  )
  return rowElement?.querySelector<HTMLElement>(`[aria-colindex="${colIndex}"]`) ?? undefined
}

function describeStep({ action, component, label, args }: AgentAction): string {
  const name = label ?? 'control'
  if (action === 'press' || action === 'activate') return `Pressing ${name}`
  if (action === 'editCell') return `Editing ${String(args[1])}`
  if (action === 'setValue' && component === 'agent-text') return `Typing in ${name}`
  if (action === 'setValue') {
    const [value] = args
    return typeof value === 'string' && value.length <= 32
      ? `Choosing ${value} in ${name}`
      : `Typing in ${name}`
  }
  return `${action} on ${name}`
}

const wait = (ms: number, signal: AbortSignal) =>
  new Promise<void>((resolve) => {
    const timer = setTimeout(resolve, ms)
    signal.addEventListener('abort', () => {
      clearTimeout(timer)
      resolve()
    })
  })

/**
 * The page's one agent bridge. Created on first use, in the browser: it registers the ui-sdk
 * components already on the page and every one created after.
 */
export function getUiAgent(): UiAgent {
  agent ??= createAgent({
    allow: async (step, { signal }) => {
      const element = findTarget(step)
      if (step.confirm) {
        const isAllowed = await requestUiAgentConfirm({ element, message: step.confirm, signal })
        if (isAllowed && element) showUiAgentTarget(element, describeStep(step))
        return isAllowed
      }
      if (element) {
        showUiAgentTarget(element, describeStep(step))
        await wait(LEAD_IN_MS, signal)
      }
      return !signal.aborted
    },
  })
  return agent
}
