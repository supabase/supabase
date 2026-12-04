import {
  getToolName,
  isToolUIPart,
  lastAssistantMessageIsCompleteWithApprovalResponses,
  lastAssistantMessageIsCompleteWithToolCalls,
  type UIMessage,
} from 'ai'

import { actContract, queryContract } from '@/lib/ai/tools/ui-agent'

const UI_AGENT_TOOL_NAMES = new Set(['ui_snapshot', 'ui_act', 'ui_query'])

export type UiAgentToolName = 'ui_snapshot' | 'ui_act' | 'ui_query'

export function isUiAgentToolName(name: string): name is UiAgentToolName {
  return UI_AGENT_TOOL_NAMES.has(name)
}

/** Runs one page tool call on the agent bridge and returns what the model gets back. */
export async function runUiAgentTool(name: UiAgentToolName, input: unknown): Promise<unknown> {
  // Loaded on first use so ui-sdk's page code stays out of the server render and the main chunk.
  const { getUiAgent } = await import('./ui-agent-bridge')
  const agent = getUiAgent()

  if (name === 'ui_snapshot') return withNotes(agent.snapshot())
  if (name === 'ui_act') {
    const { steps } = actContract.inputSchema.parse(input)
    // The bridge reads a present `args` as the button to press, so leave it out when empty.
    return agent.act({
      steps: steps.map(({ ref, action, args }) => (args ? { ref, action, args } : { ref, action })),
    })
  }
  const found = await agent.query(queryContract.inputSchema.parse(input))
  return Array.isArray(found) ? withNotes(found) : found
}

/**
 * Adds each control's description and error text, which ui-sdk's snapshot leaves out, so the
 * model reads the warnings a person reads, like which regions work here.
 */
async function withNotes<T extends { ref: string; note?: unknown }>(components: T[]) {
  const { elementOf } = await import('@ui-sdk/react/observe')
  const { readNote } = await import('./ui-agent-primitives')
  return components.map((component) => {
    if (component.note !== undefined) return component
    try {
      const note = readNote(elementOf(component.ref))
      return note ? { ...component, note } : component
    } catch {
      return component
    }
  })
}

/**
 * Sends the conversation back once the user answers an approval, or once the browser has answered
 * every call in a step that used the page tools. Limiting the second case to page-tool steps keeps
 * a finished turn whose last step ran server tools from being sent again.
 */
export function shouldSendAutomatically(options: { messages: UIMessage[] }): boolean {
  if (lastAssistantMessageIsCompleteWithApprovalResponses(options)) return true

  const message = options.messages.at(-1)
  if (!message || message.role !== 'assistant') return false
  const lastStepStart = message.parts.findLastIndex((part) => part.type === 'step-start')
  const usedPageTools = message.parts
    .slice(lastStepStart + 1)
    .some((part) => isToolUIPart(part) && isUiAgentToolName(getToolName(part)))

  return usedPageTools && lastAssistantMessageIsCompleteWithToolCalls(options)
}
