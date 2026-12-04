import { useSnapshot } from 'valtio'

import {
  HeaderBanner,
  type HeaderBannerProps,
} from '@/components/interfaces/Organization/HeaderBanner'
import {
  inboxState,
  useInboxNotice,
  type InboxNoticeCategory,
  type InboxSeverity,
} from '@/state/inbox-state'

interface InboxNoticeProps extends HeaderBannerProps {
  /** Stable across reloads, so the inbox remembers what the user did with the notice. */
  id: string
  /** A message about the user's account or projects, unless it announces something new. */
  category?: InboxNoticeCategory
  /**
   * For a notice that sums up items the inbox already lists one by one. It shows as a
   * notification, without adding a row of its own.
   */
  isSummary?: boolean
}

const VARIANT_SEVERITY = {
  danger: 'critical',
  warning: 'warning',
  note: 'info',
} as const satisfies Record<HeaderBannerProps['variant'], InboxSeverity>

/**
 * Something the user should know about that is not a fault in the project they have open:
 * an incident, a maintenance window, a billing problem, an announcement. It arrives as a
 * notification in the top right corner and stays in the inbox.
 *
 * Pages without an inbox, such as sign-in, fall back to a banner.
 */
export const InboxNotice = ({
  id,
  category = 'messages',
  variant,
  title,
  description,
  onDismiss,
  isSummary = false,
}: InboxNoticeProps) => {
  const { triggerCount } = useSnapshot(inboxState)
  const hasInbox = triggerCount > 0

  useInboxNotice(
    { id, category, severity: VARIANT_SEVERITY[variant], title, description, onDismiss, isSummary },
    { enabled: hasInbox }
  )

  if (hasInbox) return null

  return (
    <HeaderBanner variant={variant} title={title} description={description} onDismiss={onDismiss} />
  )
}
