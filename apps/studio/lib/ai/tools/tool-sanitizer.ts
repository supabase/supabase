import type { ToolUIPart, UIMessage } from 'ai'

import { sanitizeContractPart } from './registry'
import { modelInputSchema } from './update-opt-in-level'
import type { AiOptInLevel } from '@/hooks/misc/useOrgOptedIntoAi'

export function sanitizeMessagePart(
  part: UIMessage['parts'][number],
  optInLevel: AiOptInLevel
): UIMessage['parts'][number] {
  if (part.type === 'tool-update_opt_in_level' && part.state === 'approval-responded') {
    const input = modelInputSchema.safeParse(part.input)
    if (input.success) part = { ...part, input: input.data }
  }
  if (part.type.startsWith('tool-')) {
    return sanitizeContractPart(part as ToolUIPart, optInLevel) ?? part
  }

  return part
}
