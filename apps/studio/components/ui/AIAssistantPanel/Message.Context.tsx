import type { AssistantToolConfirmationClickedEvent } from 'common/telemetry-constants'
import { createContext, useContext, type PropsWithChildren } from 'react'

export type AddToolApprovalResponse = (args: {
  id: string
  approved: boolean
  reason?: string
}) => void | PromiseLike<void>

export type ToolDecisionHandler = (
  toolType: AssistantToolConfirmationClickedEvent['properties']['toolType'],
  decision: AssistantToolConfirmationClickedEvent['properties']['decision']
) => void

export interface MessageInfo {
  id: string

  variant?: 'default' | 'warning'

  isLoading: boolean
  readOnly?: boolean

  isUserMessage?: boolean
  isLastMessage?: boolean

  state: 'idle' | 'editing' | 'predecessor-editing'
  rating?: 'positive' | 'negative' | null
}

export interface MessageActions {
  addToolApprovalResponse?: AddToolApprovalResponse

  onDelete: (id: string) => void
  onEdit: (id: string) => void
  onBranch: (id: string) => void
  onCopy?: () => void
  onToolDecision?: ToolDecisionHandler
  onCancelEdit: () => void
  onRate?: (id: string, rating: 'positive' | 'negative', reason?: string) => void
}

const MessageInfoContext = createContext<MessageInfo | null>(null)
const MessageActionsContext = createContext<MessageActions | null>(null)

export function useMessageInfoContext() {
  const ctx = useContext(MessageInfoContext)
  if (!ctx) {
    throw Error('useMessageInfoContext must be used within a MessageProvider')
  }
  return ctx
}

export function useMessageActionsContext() {
  const ctx = useContext(MessageActionsContext)
  if (!ctx) {
    throw Error('useMessageActionsContext must be used within a MessageProvider')
  }
  return ctx
}

/**
 * Tracking lives behind this handler so `Confirm` doesn't call `useTrack`, which subscribes
 * every tool card to the project and org queries. Returns undefined outside a message.
 */
export function useToolDecisionHandler() {
  return useContext(MessageActionsContext)?.onToolDecision
}

export function MessageProvider({
  messageInfo,
  messageActions,
  children,
}: PropsWithChildren<{ messageInfo: MessageInfo; messageActions: MessageActions }>) {
  return (
    <MessageInfoContext.Provider value={messageInfo}>
      <MessageActionsContext.Provider value={messageActions}>
        {children}
      </MessageActionsContext.Provider>
    </MessageInfoContext.Provider>
  )
}
