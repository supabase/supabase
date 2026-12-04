import { useEffect, type ReactNode } from 'react'
import { proxy, ref } from 'valtio'

import type { InboxCategory } from '@/state/advisor-state'

export type InboxSeverity = 'critical' | 'warning' | 'info'

/** Issues come from the project's advisors, so a notice is one of the other two. */
export type InboxNoticeCategory = Exclude<InboxCategory, 'issues'>

export interface InboxNotice {
  id: string
  category: InboxNoticeCategory
  severity: InboxSeverity
  title: ReactNode
  description: ReactNode
  /** Dismisses the notice at its source. Notices without it stay until they are resolved. */
  onDismiss?: () => void
  /** Sums up items the inbox lists one by one, so it gets no row of its own. */
  isSummary?: boolean
}

// Notices hold React nodes, so each is stored as a ref that valtio leaves untouched.
type InboxNoticeRef = ReturnType<typeof ref<InboxNotice>>

/** Notifications fly to this element when they are sent to the inbox. */
export const INBOX_BUTTON_ID = 'inbox-trigger'

export const inboxState = proxy({
  notices: {} as Record<string, InboxNoticeRef>,
  /** Mounted inbox buttons. Notices only move into the inbox when there is one to open. */
  triggerCount: 0,
  /** The open inbox covers the corner where notifications show. */
  isOpen: false,
  /** Counts notifications that collapsed into the inbox, so the button can acknowledge each. */
  collapseCount: 0,
})

/**
 * Lists a notice in the inbox for as long as the calling component is mounted.
 */
export function useInboxNotice(notice: InboxNotice, { enabled }: { enabled: boolean }) {
  const { id } = notice

  // Titles and descriptions are React nodes with a new identity on every render, so the
  // registry is refreshed after each one instead of comparing them.
  useEffect(() => {
    if (enabled) inboxState.notices[id] = ref(notice)
  })

  useEffect(() => {
    if (!enabled) return
    return () => {
      delete inboxState.notices[id]
    }
  }, [id, enabled])
}
