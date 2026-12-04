import { UIMessage as VercelMessage } from '@ai-sdk/react'
import { memo, type PropsWithChildren } from 'react'
import { cn } from 'ui'

import { useMessageInfoContext } from './Message.Context'
import { MessagePartSwitcher, MessagePartToolGroup, MessagePartWorkGroup } from './Message.Parts'
import { withPageLabels } from './Message.Parts.pageSteps.utils'
import { groupMessageParts, isRunningToolCall, splitWorkItems } from './Message.Parts.utils'
import { useWorkDuration } from './Message.timing'
import { MessageMarkdown } from './MessageMarkdown'
import { ProfileImage as ProfileImageDisplay } from '@/components/ui/ProfileImage'
import { useProfileNameAndPicture } from '@/lib/profile'

function MessageDisplayProfileImage() {
  const { username, avatarUrl } = useProfileNameAndPicture()
  return (
    <ProfileImageDisplay alt={username} src={avatarUrl} className="w-6 h-6 shrink-0 rounded-full" />
  )
}

function MessageDisplayContainer({
  children,
  onClick,
  className,
}: PropsWithChildren<{ onClick?: () => void; className?: string }>) {
  return (
    <div
      className={cn('group text-foreground-light text-sm first:mt-0', className)}
      onClick={onClick}
    >
      {children}
    </div>
  )
}

function MessageDisplayMainArea({
  children,
  className,
}: PropsWithChildren<{ className?: string }>) {
  return <div className={cn('flex gap-4 w-auto overflow-hidden group', className)}>{children}</div>
}

const MessageDisplayContent = memo(function MessageDisplayContent({
  message,
}: {
  message: VercelMessage
}) {
  const { id, isLoading, isLastMessage, readOnly, isUserMessage } = useMessageInfoContext()

  const messageParts = message.parts
  const content =
    ('content' in message && typeof message.content === 'string' && message.content.trim()) ||
    undefined

  // The SDK exposes its mutable object on the first write, then publishes clones. Capture
  // state/text now so later mutations cannot change memoized parts' previous props.
  const items = groupMessageParts(withPageLabels((messageParts ?? []).map((part) => ({ ...part }))))
  const isStreaming = isLoading && !!isLastMessage
  const workDurationMs = useWorkDuration(id, isStreaming)
  const { work, visible } = isUserMessage ? { work: [], visible: items } : splitWorkItems(items)

  return (
    <div className="flex-1 min-w-0">
      {work.length > 0 && (
        <MessagePartWorkGroup
          items={work}
          // Running while work trails the turn, or a parallel call outlasts later text
          isRunning={
            isStreaming &&
            (items.at(-1)?.type === 'tool-group' ||
              work.some((item) => item.type === 'tool-group' && item.parts.some(isRunningToolCall)))
          }
          durationMs={workDurationMs}
        />
      )}
      {messageParts?.length > 0
        ? visible.map((item, idx) => {
            if (item.type === 'part') {
              return <MessagePartSwitcher key={item.partIndex} part={item.part} />
            }
            return (
              <MessagePartToolGroup
                key={`tool-group-${item.groupIndex}`}
                parts={item.parts}
                // The trailing group can still grow, and a parallel call can outlast a later block
                isRunning={
                  isStreaming && (idx === visible.length - 1 || item.parts.some(isRunningToolCall))
                }
              />
            )
          })
        : content && (
            <div className="w-full max-w-3xl mx-auto">
              <MessageDisplayTextMessage id={id} isLoading={isLoading} readOnly={readOnly}>
                {content}
              </MessageDisplayTextMessage>
            </div>
          )}
    </div>
  )
})

function MessageDisplayTextMessage({
  id,
  isLoading,
  readOnly,
  children,
}: PropsWithChildren<{ id: string; isLoading: boolean; readOnly?: boolean }>) {
  return (
    <MessageMarkdown
      id={id}
      isLoading={isLoading}
      readOnly={readOnly}
      className="prose prose-sm max-w-none wrap-break-word prose-h2:font-medium"
    >
      {children}
    </MessageMarkdown>
  )
}

export const MessageDisplay = {
  Container: MessageDisplayContainer,
  Content: MessageDisplayContent,
  MainArea: MessageDisplayMainArea,
  ProfileImage: MessageDisplayProfileImage,
}
