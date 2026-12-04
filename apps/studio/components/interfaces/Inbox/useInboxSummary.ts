import { summarizeInbox } from './Inbox.utils'
import { useInbox } from './useInbox'
import { useInboxAdvisorItems } from './useInboxAdvisorItems'

/**
 * What the header says about the inbox without opening it: how many critical things are
 * waiting, and which dot the button shows when there are none.
 */
export function useInboxSummary() {
  const { items } = useInbox()
  const { issues, notifications } = useInboxAdvisorItems()

  return summarizeInbox({ items, advisorItems: [...issues, ...notifications] })
}
