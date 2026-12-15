import type { UIMessage } from 'ai'
import type { AssistantToolConfirmationClickedEvent } from 'common/telemetry-constants'

export type AssistantToolType = AssistantToolConfirmationClickedEvent['properties']['toolType']

const TOOL_TYPE_BY_PART_TYPE: Record<string, AssistantToolType> = {
  'tool-execute_sql': 'sql',
  'tool-deploy_edge_function': 'edge_function',
  'tool-create_notebook': 'notebook',
  'tool-update_notebook': 'notebook',
  'tool-delete_notebook': 'notebook',
  'tool-run_notebook': 'notebook_run',
}

/**
 * Maps the tool call that owns `approvalId` to its telemetry tool type. Returns undefined for
 * unknown ids and for tools the event doesn't cover, such as `update_opt_in_level`.
 */
export function getToolTypeForApproval(
  messages: UIMessage[],
  approvalId: string
): AssistantToolType | undefined {
  for (const message of messages.toReversed()) {
    for (const part of message.parts) {
      if ('approval' in part && part.approval?.id === approvalId) {
        return TOOL_TYPE_BY_PART_TYPE[part.type]
      }
    }
  }
  return undefined
}
