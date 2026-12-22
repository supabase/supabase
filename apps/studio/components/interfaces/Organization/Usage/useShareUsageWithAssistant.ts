import { useEffect } from 'react'

import { useAssistantScope } from '@/hooks/misc/useAssistantScope'
import { getAssistantScopeStorageKey } from '@/lib/ai/assistant-scope'
import type { OrgUsageContext } from '@/lib/ai/org-usage-context'
import { useAiAssistantState } from '@/state/ai-assistant-state'

/**
 * Publishes the Usage page's selection to the Assistant for the lifetime of the page. It is
 * cleared on unmount so a chat opened on another page never inherits a stale range.
 *
 * `isShown` is whether the page is displaying usage for this selection. While it isn't (the
 * project or branch is still resolving, or can't be read), the selection may name a parent
 * project the page is not showing, so nothing is published.
 */
export function useShareUsageWithAssistant({
  startDate,
  endDate,
  currentBillingCycleSelected,
  projectRef,
  isShown,
}: OrgUsageContext & { isShown: boolean }) {
  const state = useAiAssistantState()
  const scopeKey = getAssistantScopeStorageKey(useAssistantScope())

  // The provider clears `context` when the Assistant has no scope (the flag turns off, or the org
  // is still loading), and the filters don't change when it comes back. Depending on the scope
  // republishes the selection then.
  useEffect(() => {
    state.setContext({
      orgUsage: isShown
        ? { startDate, endDate, currentBillingCycleSelected, projectRef }
        : undefined,
    })
    return () => state.setContext({ orgUsage: undefined })
  }, [state, scopeKey, isShown, startDate, endDate, currentBillingCycleSelected, projectRef])
}
