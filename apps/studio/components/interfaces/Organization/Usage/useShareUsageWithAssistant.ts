import { useEffect } from 'react'

import type { OrgUsageContext } from '@/lib/ai/org-usage-context'
import { useAiAssistantState } from '@/state/ai-assistant-state'

/**
 * Publishes the Usage page's selection to the Assistant for the lifetime of the page. It is
 * cleared on unmount so a chat opened on another page never inherits a stale range.
 */
export function useShareUsageWithAssistant({
  startDate,
  endDate,
  currentBillingCycleSelected,
  projectRef,
}: OrgUsageContext) {
  const state = useAiAssistantState()

  useEffect(() => {
    state.setContext({
      orgUsage: { startDate, endDate, currentBillingCycleSelected, projectRef },
    })
    return () => state.setContext({ orgUsage: undefined })
  }, [state, startDate, endDate, currentBillingCycleSelected, projectRef])
}
