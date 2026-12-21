import { createContext, useContext, type PropsWithChildren } from 'react'
import { AiIconAnimation, Button, cn } from 'ui'

import { buildUsageChatName, buildUsageQuestion } from './UsageAssistant.utils'
import { SIDEBAR_KEYS } from '@/components/layouts/ProjectLayout/LayoutSidebar/LayoutSidebarProvider'
import { useAssistantScope } from '@/hooks/misc/useAssistantScope'
import { FGA_PERMISSIONS, useAsyncCheckPermissionsV2 } from '@/hooks/misc/useCheckPermissionsV2'
import { useTrack } from '@/lib/telemetry/track'
import { useAiAssistantState } from '@/state/ai-assistant-state'
import { useSidebarManagerSnapshot } from '@/state/sidebar-manager-state'

type UsageAssistantSelectionValue = {
  startDate?: string
  endDate?: string
  currentBillingCycleSelected: boolean
  projectName?: string
}

const UsageAssistantContext = createContext<UsageAssistantSelectionValue>({
  currentBillingCycleSelected: true,
})

/** Gives the entry points below the page's date range and project filter without prop drilling. */
export const UsageAssistantProvider = ({
  children,
  ...selection
}: PropsWithChildren<UsageAssistantSelectionValue>) => (
  <UsageAssistantContext.Provider value={selection}>{children}</UsageAssistantContext.Provider>
)

/**
 * Starts a chat about the Usage page's current selection. Nothing is fetched until it's called:
 * the selection comes from data the page already loaded.
 */
function useAskAssistantAboutUsage() {
  const state = useAiAssistantState()
  const selection = useContext(UsageAssistantContext)
  const { openSidebar } = useSidebarManagerSnapshot()
  const track = useTrack()

  // The org scope already requires the flag and the hosted platform; billing access is what
  // keeps usage questions from being offered to members who can't read usage.
  const scope = useAssistantScope()
  const { can: canReadBilling } = useAsyncCheckPermissionsV2(
    FGA_PERMISSIONS.ORGANIZATION.BILLING_READ
  )
  const canAsk = scope.type === 'org' && canReadBilling

  const ask = (section?: string) => {
    track('usage_ask_assistant_button_clicked', {
      target: section ? 'section' : 'page',
      ...(section && { section }),
    })
    openSidebar(SIDEBAR_KEYS.AI_ASSISTANT)
    state.newChat({
      name: buildUsageChatName(section),
      initialInput: buildUsageQuestion(selection, section),
    })
  }

  return { canAsk, ask }
}

/**
 * "Ask Assistant" for one usage section, or for the whole report when `section` is omitted.
 * Renders nothing where the Assistant isn't available.
 */
export const AskAssistantButton = ({
  section,
  className,
}: {
  section?: string
  className?: string
}) => {
  const { canAsk, ask } = useAskAssistantAboutUsage()
  if (!canAsk) return null

  return (
    <Button
      size="tiny"
      className={cn('w-fit', className)}
      icon={<AiIconAnimation size={14} />}
      onClick={() => ask(section)}
    >
      {section ? 'Ask Assistant' : 'Summarize with Assistant'}
    </Button>
  )
}
