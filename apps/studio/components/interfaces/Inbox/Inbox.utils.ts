import type { ReactNode } from 'react'

import type { AdvisorItem } from '@/components/ui/AdvisorPanel/AdvisorPanel.types'
import type { InboxNotice, InboxNoticeCategory, InboxSeverity } from '@/state/inbox-state'

export interface InboxStorage {
  /** Banners the user sent back to the inbox. */
  collapsed: string[]
  /** Items the user removed from the inbox. */
  archived: string[]
  /** Items the user has seen in the open inbox. */
  seen: string[]
}

export const EMPTY_INBOX_STORAGE: InboxStorage = { collapsed: [], archived: [], seen: [] }

export interface InboxBannerSource {
  id: string
  title: string
  description: string
  content: ReactNode
  priority?: number
}

export interface InboxItem {
  id: string
  category: InboxNoticeCategory
  severity: InboxSeverity
  title: ReactNode
  description: ReactNode
  /** A banner with its own card. Notices use the compact card. */
  card?: ReactNode
  canRemove: boolean
  isCollapsed: boolean
  isUnseen: boolean
  /** False for a summary of items the inbox lists one by one. */
  isListed: boolean
  onDismiss?: () => void
}

export type InboxIndicator = 'critical' | 'warning' | 'unseen' | 'none'

const SEVERITY_ORDER: Record<InboxSeverity, number> = { critical: 0, warning: 1, info: 2 }

// Ids are kept after their item goes away so a returning item stays collapsed or removed.
const MAX_STORED_IDS = 200

export function addStoredId(ids: string[], id: string): string[] {
  if (ids.includes(id)) return ids
  return [...ids, id].slice(-MAX_STORED_IDS)
}

export function addStoredIds(ids: string[], added: string[]): string[] {
  return added.reduce(addStoredId, ids)
}

export function buildInboxItems({
  notices,
  banners,
  storage,
}: {
  notices: InboxNotice[]
  banners: InboxBannerSource[]
  storage: InboxStorage
}): InboxItem[] {
  const archived = new Set(storage.archived)
  const collapsed = new Set(storage.collapsed)
  const seen = new Set(storage.seen)

  const fromNotices = notices.map((notice) => ({
    id: notice.id,
    category: notice.category,
    severity: notice.severity,
    title: notice.title,
    description: notice.description,
    canRemove: notice.onDismiss !== undefined,
    isListed: notice.isSummary !== true,
    onDismiss: notice.onDismiss,
  }))

  const fromBanners = [...banners]
    .sort((a, b) => (b.priority ?? 0) - (a.priority ?? 0))
    .map((banner) => ({
      id: banner.id,
      // Banners announce features and events.
      category: 'changelog' as const,
      severity: 'info' as const,
      title: banner.title,
      description: banner.description,
      card: banner.content,
      canRemove: true,
      isListed: true,
    }))

  return [...fromNotices, ...fromBanners]
    .filter((item) => !archived.has(item.id))
    .map((item) => ({
      ...item,
      isCollapsed: collapsed.has(item.id),
      isUnseen: !seen.has(item.id),
    }))
    .sort((a, b) => SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity])
}

/**
 * The dot on the inbox button. Problems outrank unseen items, and stay until they are resolved.
 */
export function getInboxIndicator(
  items: Pick<InboxItem, 'severity' | 'isUnseen'>[]
): InboxIndicator {
  if (items.some((item) => item.severity === 'critical')) return 'critical'
  if (items.some((item) => item.severity === 'warning')) return 'warning'
  if (items.some((item) => item.isUnseen)) return 'unseen'
  return 'none'
}

export type InboxRow =
  | { type: 'item'; key: string; severity: InboxSeverity; isUnseen: boolean; item: InboxItem }
  | { type: 'advisor'; key: string; severity: InboxSeverity; isUnseen: boolean; item: AdvisorItem }

/**
 * Where a row sorts. Critical rows lead whatever they are. After that, notices and
 * announcements come before the remaining issues: there are only ever a few of them and
 * they are timely, while a project's warnings can run to dozens.
 */
function getRowRank(row: InboxRow): number {
  if (row.severity === 'critical') return 0
  if (row.type === 'item') return 1
  return 1 + SEVERITY_ORDER[row.severity]
}

/**
 * One list for everything the inbox holds: notices and announcements, the project's issues
 * and the account's notifications.
 */
export function buildInboxRows({
  items,
  advisorItems,
}: {
  items: InboxItem[]
  /** Issues and notifications, already filtered and sorted by the panel. */
  advisorItems: AdvisorItem[]
}): InboxRow[] {
  const itemRows: InboxRow[] = items
    .filter((item) => item.isListed)
    .map((item) => ({
      type: 'item',
      key: `item-${item.id}`,
      severity: item.severity,
      isUnseen: item.isUnseen,
      item,
    }))

  const advisorRows: InboxRow[] = advisorItems.map((item) => ({
    type: 'advisor',
    key: `${item.source}-${item.id}`,
    severity: item.severity,
    isUnseen: item.source === 'notification' && item.original.status === 'new',
    item,
  }))

  // The sort is stable, so issues keep the panel's order within each severity.
  return [...itemRows, ...advisorRows].sort((a, b) => getRowRank(a) - getRowRank(b))
}

/**
 * What the header says about the inbox without opening it: how many critical things are
 * waiting, and which dot the button shows when there are none.
 */
export function summarizeInbox({
  items,
  advisorItems,
}: {
  items: InboxItem[]
  /** Issues and notifications, unfiltered. */
  advisorItems: AdvisorItem[]
}): { criticalCount: number; indicator: InboxIndicator } {
  // A summary notice is left out by `buildInboxRows`, so the issues it announces are
  // counted once, on their own.
  const rows = buildInboxRows({ items, advisorItems })

  return {
    criticalCount: rows.filter((row) => row.severity === 'critical').length,
    indicator: getInboxIndicator(rows),
  }
}
