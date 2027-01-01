import type { UIMessage as MessageType } from '@ai-sdk/react'
import { Link } from '@tanstack/react-router'
import { ArrowUpRightIcon } from 'lucide-react'
import {
  isValidElement,
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react'
import type { ComponentProps, JSX, ReactElement, ReactNode } from 'react'
import type { StreamdownProps } from 'streamdown'
import {
  AiIconAnimation,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  cn,
  Skeleton,
} from 'ui'
import { CodeBlock, type CodeBlockLang } from 'ui-patterns/CodeBlock'

import { Hyperlink, useStudioBaseUrl } from './MarkdownSafeComponents'
import { blockedHtmlComponents, remarkEscapeRawHtml } from './remarkEscapeRawHtml'
import {
  ASSISTANT_HANDOFF_QUERY_PARAM,
  buildSupportAssistantPrompt,
  storeAssistantHandoff,
} from '@/components/interfaces/Support/SupportAssistant.utils'
import type { SubmittedSupportRequest } from '@/components/interfaces/Support/SupportForm.state'
import { NO_PROJECT_MARKER } from '@/components/interfaces/Support/SupportForm.utils'
import { SIDEBAR_KEYS } from '@/components/layouts/ProjectLayout/LayoutSidebar/LayoutSidebarProvider'
import { useSelectedProjectQuery } from '@/hooks/misc/useSelectedProject'
import { useTrack } from '@/lib/telemetry/track'
import {
  useAiAssistantState,
  useAiAssistantStateSnapshot,
  type AiAssistantState,
} from '@/state/ai-assistant-state'
import { useSidebarManagerSnapshot } from '@/state/sidebar-manager-state'

type SupportAssistantPreviewChat = AiAssistantState['chatInstances'][string]

const EMPTY_MESSAGES: MessageType[] = []

const Streamdown = lazy(() => import('streamdown').then((mod) => ({ default: mod.Streamdown })))

interface SupportAssistantSuccessCardContentProps {
  request: SubmittedSupportRequest
  className?: string
}

function hasProjectScopedAssistantContext(projectRef: string | undefined) {
  return projectRef !== undefined && projectRef !== NO_PROJECT_MARKER
}

export function SupportAssistantSuccessCardContent({
  request,
  className,
}: SupportAssistantSuccessCardContentProps) {
  const hasAssistantContext = hasProjectScopedAssistantContext(request.projectRef)
  const { data: currentProject } = useSelectedProjectQuery()
  // The ticket's resolved project isn't the one in the current URL — hand off to that
  // project's own page instead of faking assistant context in place.
  const isProjectHandoffRequired = hasAssistantContext && currentProject?.ref !== request.projectRef

  const aiAssistant = useAiAssistantStateSnapshot()
  const aiAssistantState = useAiAssistantState()
  const { openSidebar } = useSidebarManagerSnapshot()
  const track = useTrack()
  const createdChatIdRef = useRef<string | null>(null)
  const [chatId, setChatId] = useState<string>()
  const chat = chatId ? aiAssistant.chatInstances[chatId] : undefined

  const assistantPrompt = useMemo(() => buildSupportAssistantPrompt(request), [request])

  // An opaque token for the handoff URL — the actual ticket content never touches the URL
  // (browser history, referrer headers, a copy-pasted link); it's stashed in sessionStorage
  // instead, scoped to this tab and consumed (removed) the moment the destination page reads it.
  const [handoffToken] = useState(() => crypto.randomUUID())

  useEffect(() => {
    if (!isProjectHandoffRequired) return
    storeAssistantHandoff(handoffToken, request)
  }, [isProjectHandoffRequired, handoffToken, request])

  useEffect(() => {
    if (!hasAssistantContext || isProjectHandoffRequired) return
    if (createdChatIdRef.current) return

    const newChatId = aiAssistant.newChat({
      name: 'Support request',
      initialMessage: assistantPrompt,
    })

    createdChatIdRef.current = newChatId
    setChatId(newChatId)
  }, [aiAssistant, assistantPrompt, hasAssistantContext, isProjectHandoffRequired])

  const handleOpenAssistant = () => {
    track(
      'support_assistant_follow_up_card_clicked',
      { ticketCategory: request.category },
      {
        project: request.projectRef,
        organization: request.organizationSlug,
      }
    )

    if (chatId) {
      // Tag the chat as a support chat on first engagement so its messages and
      // lifecycle sync to Front. Gated on the click (rather than on chat creation)
      // so chats the user never opens don't create Front conversations.
      const chat = aiAssistantState.chats[chatId]
      if (chat && !chat.supportMetadata) {
        chat.supportMetadata = {
          subject: request.subject,
          category: request.category,
          severity: request.severity,
          organizationSlug: request.organizationSlug,
          projectRef: request.projectRef,
          library: request.library,
          affectedServices: request.affectedServices,
          allowSupportAccess: request.allowSupportAccess,
          // Reuse the Front conversation created at submit so AI messages thread into it.
          frontConversationId: request.frontConversationId,
          threadRef: request.threadRef,
          isSupportChat: true,
          lifecycleStatus: 'bot_active',
          lastSyncedMessageCount: 0,
          isSyncing: false,
          isLifecycleSyncing: false,
        }

        // Flush any messages produced before the user engaged (the initial prompt
        // and any assistant reply). Subsequent turns sync via the onFinish hook.
        void import('@/state/ai-chat-front-sync')
          .then(({ syncSupportChatToFront }) => syncSupportChatToFront(chatId, aiAssistantState))
          .catch(() => {})
      }

      aiAssistantState.selectChat(chatId)
    }
    openSidebar(SIDEBAR_KEYS.AI_ASSISTANT)
  }

  if (!hasAssistantContext) return null

  if (isProjectHandoffRequired) {
    return (
      <Card className={cn('bg-muted/50', className)}>
        <CardHeader className="flex-row items-center justify-between gap-4 space-y-0">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border bg-background">
              <AiIconAnimation size={14} />
            </div>
            <div className="min-w-0 space-y-1">
              <CardTitle>While you wait</CardTitle>
              <CardDescription>Continue with the Assistant in your project</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Button asChild size="tiny" iconRight={<ArrowUpRightIcon size={14} strokeWidth={1.5} />}>
            <Link
              to="/project/$ref"
              params={{ ref: request.projectRef ?? '_' }}
              search={{
                sidebar: 'ai-assistant',
                [ASSISTANT_HANDOFF_QUERY_PARAM]: handoffToken,
              }}
              onClick={() =>
                track(
                  'support_assistant_follow_up_card_clicked',
                  { ticketCategory: request.category },
                  { project: request.projectRef, organization: request.organizationSlug }
                )
              }
            >
              Open Assistant in project
            </Link>
          </Button>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card
      role="button"
      tabIndex={0}
      aria-label="Open assistant response"
      onClick={handleOpenAssistant}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          handleOpenAssistant()
        }
      }}
      className={cn(
        'group cursor-pointer bg-muted/50 transition-colors hover:bg-muted/50 focus-ring',
        className
      )}
    >
      <CardHeader className="flex-row items-center justify-between gap-4 space-y-0">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border bg-background">
            <AiIconAnimation size={14} />
          </div>
          <div className="min-w-0 space-y-1">
            <CardTitle>While you wait</CardTitle>
            <CardDescription>Assistant may be able to help</CardDescription>
          </div>
        </div>
        <ArrowUpRightIcon
          size={14}
          strokeWidth={1.5}
          className="shrink-0 text-foreground-lighter transition-colors group-hover:text-foreground"
          aria-hidden
        />
      </CardHeader>
      {chat ? (
        <SupportAssistantResponsePreview chat={chat as SupportAssistantPreviewChat} />
      ) : (
        <CardContent>
          <SupportAssistantResponseLoadingSkeleton />
        </CardContent>
      )}
    </Card>
  )
}

function useChatMessages(chat: SupportAssistantPreviewChat | undefined) {
  const subscribe = useCallback(
    (onStoreChange: () => void) => {
      return chat?.['~registerMessagesCallback']?.(onStoreChange) ?? (() => {})
    },
    [chat]
  )

  const getSnapshot = useCallback(() => chat?.messages ?? EMPTY_MESSAGES, [chat])

  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
}

function getAssistantMessageText(message: MessageType) {
  return (
    message.parts
      ?.filter((part) => part.type === 'text')
      .map((part) => part.text)
      .join('') ?? ''
  )
}

function SupportAssistantResponsePreview({ chat }: { chat: SupportAssistantPreviewChat }) {
  const messages = useChatMessages(chat)

  const latestAssistantMessage = [...messages]
    .reverse()
    .find((message) => message.role === 'assistant')

  if (!latestAssistantMessage) {
    return (
      <CardContent>
        <SupportAssistantResponseLoadingSkeleton />
      </CardContent>
    )
  }

  const previewText = getAssistantMessageText(latestAssistantMessage)

  return (
    <CardContent className="relative max-h-48 overflow-hidden">
      <SupportAssistantPreviewMarkdown>{previewText}</SupportAssistantPreviewMarkdown>
    </CardContent>
  )
}

function SupportAssistantPreviewMarkdown({ children }: { children: string }) {
  const studioBaseUrl = useStudioBaseUrl()

  return (
    <Suspense fallback={null}>
      <Streamdown
        className="prose prose-sm dark:prose-dark max-w-none space-y-3 text-sm text-foreground-light prose-p:my-0 prose-strong:font-medium prose-strong:text-foreground prose-code:text-xs prose-li:my-0 prose-ul:my-0 prose-ol:my-0"
        components={supportAssistantPreviewMarkdownComponents}
        remarkPlugins={supportAssistantPreviewRemarkPlugins}
        // Without an origin, Streamdown replaces relative links with blocked text.
        defaultOrigin={studioBaseUrl}
      >
        {children}
      </Streamdown>
    </Suspense>
  )
}

function SupportAssistantPreviewImage({ src }: JSX.IntrinsicElements['img']) {
  return <span className="font-mono text-foreground-lighter">[Image: {src?.toString()}]</span>
}

// The preview sits inside a clickable card, so link and confirmation dialog events must not
// bubble up and open the Assistant (React events bubble through the dialog's portal too).
function SupportAssistantPreviewLink(props: ComponentProps<typeof Hyperlink>) {
  return (
    <span
      onClick={(event) => event.stopPropagation()}
      onKeyDown={(event) => event.stopPropagation()}
    >
      <Hyperlink {...props} />
    </span>
  )
}

// The preview shows code as highlighted text only; runnable blocks and diagrams are left to the full Assistant view.
function SupportAssistantPreviewInlineCode({ children }: { children?: ReactNode }) {
  return <code className="text-xs">{children}</code>
}

type CodeElementProps = { className?: string; children?: ReactNode }

function SupportAssistantPreviewPre({ children }: { children?: ReactNode }) {
  const codeElement = (Array.isArray(children) ? children : [children]).find(
    (child): child is ReactElement<CodeElementProps> => isValidElement<CodeElementProps>(child)
  )

  if (!codeElement) {
    return <pre className="w-auto overflow-x-auto not-prose my-4">{children}</pre>
  }

  const { className, children: codeChildren } = codeElement.props
  const language = className?.replace('language-', '') || 'sql'
  const value = Array.isArray(codeChildren)
    ? codeChildren.map((node) => (typeof node === 'string' ? node : '')).join('')
    : typeof codeChildren === 'string'
      ? codeChildren
      : ''

  return (
    <div className="w-auto overflow-x-hidden not-prose my-4">
      <CodeBlock
        hideLineNumbers
        // The copy button and contenteditable focus would conflict with the clickable card
        hideCopy
        focusable={false}
        value={value}
        language={language as CodeBlockLang}
        className={cn(
          'my-4 max-h-96 max-w-none block border rounded-sm bg-transparent! py-3! px-3.5! text-foreground',
          '[&>code]:m-0 [&>code>span]:flex [&>code>span]:flex-wrap [&>code]:block [&>code>span]:text-foreground'
        )}
      />
    </div>
  )
}

const supportAssistantPreviewMarkdownComponents: StreamdownProps['components'] = {
  ...blockedHtmlComponents,
  a: SupportAssistantPreviewLink,
  img: SupportAssistantPreviewImage,
  code: SupportAssistantPreviewInlineCode,
  pre: SupportAssistantPreviewPre,
}

const supportAssistantPreviewRemarkPlugins = [remarkEscapeRawHtml]

function SupportAssistantResponseLoadingSkeleton() {
  return (
    <div className="space-y-2">
      <Skeleton className="h-4 w-[82%]" />
      <Skeleton className="h-4 w-[92%]" />
      <Skeleton className="h-4 w-[68%]" />
    </div>
  )
}
