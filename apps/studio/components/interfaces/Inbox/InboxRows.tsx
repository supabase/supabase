import { ChevronRightIcon, XIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { Button, cn } from 'ui'

import type { InboxItem, InboxRow } from './Inbox.utils'
import { INBOX_LINK_CLASS_NAME } from './InboxNoticeCard'
import { InboxSeverityIcon } from './InboxSeverityIcon'
import type { AdvisorItem } from '@/components/ui/AdvisorPanel/AdvisorPanel.types'
import {
  formatItemDate,
  getAdvisorItemSecondaryText,
  getAdvisorPanelItemDisplayTitle,
} from '@/components/ui/AdvisorPanel/AdvisorPanel.utils'
import { ButtonTooltip } from '@/components/ui/ButtonTooltip'
import type { InboxSeverity } from '@/state/inbox-state'

const RowContent = ({
  severity,
  title,
  description,
  isUnseen,
  children,
}: {
  severity: InboxSeverity
  title: ReactNode
  description?: ReactNode
  isUnseen: boolean
  children?: ReactNode
}) => (
  <>
    <InboxSeverityIcon severity={severity} className="mt-0.5" />
    <div className="flex min-w-0 flex-1 flex-col gap-y-1">
      <p className="text-sm text-foreground text-pretty">
        <span>{title}</span>
        {isUnseen && (
          <span className="ml-2 inline-block h-1.5 w-1.5 rounded-full bg-brand align-middle">
            <span className="sr-only">New</span>
          </span>
        )}
      </p>
      {description && (
        <div className={cn('text-xs text-foreground-light text-pretty', INBOX_LINK_CLASS_NAME)}>
          {description}
        </div>
      )}
      {children}
    </div>
  </>
)

/** A notice or an announcement. It carries its own links, so the row itself is not one. */
export const InboxItemRow = ({
  item,
  onView,
  onRemove,
}: {
  item: InboxItem
  onView: (item: InboxItem) => void
  onRemove: (item: InboxItem) => void
}) => (
  <li className="group flex items-start gap-3 border-b px-4 py-3">
    <RowContent
      severity={item.severity}
      title={item.title}
      description={item.description}
      isUnseen={item.isUnseen}
    >
      {item.card !== undefined && item.isCollapsed && (
        <Button size="tiny" className="mt-1 w-min" onClick={() => onView(item)}>
          View
        </Button>
      )}
    </RowContent>
    {item.canRemove && (
      <ButtonTooltip
        variant="text"
        size="tiny"
        className="-mr-1 px-1 opacity-0 focus-visible:opacity-100 group-hover:opacity-100 group-focus-within:opacity-100"
        icon={<XIcon size={14} strokeWidth={1.5} />}
        aria-label="Remove from inbox"
        // Tooltip repeats the label; screen readers would read it twice
        aria-describedby={undefined}
        onClick={() => onRemove(item)}
        tooltip={{ content: { side: 'bottom', text: 'Remove from inbox' } }}
      />
    )}
  </li>
)

/** An issue or a notification. The row opens its detail. */
export const InboxAdvisorRow = ({
  row,
  projectNameByRef,
  onOpen,
}: {
  row: Extract<InboxRow, { type: 'advisor' }>
  projectNameByRef?: ReadonlyMap<string, string>
  onOpen: (item: AdvisorItem) => void
}) => {
  const { item } = row
  const description =
    getAdvisorItemSecondaryText(item, projectNameByRef) ??
    (item.createdAt !== undefined ? formatItemDate(item.createdAt) : undefined)

  return (
    <li className="border-b">
      <button
        type="button"
        tabIndex={0}
        className="flex w-full items-start gap-3 px-4 py-3 text-left hover:bg-surface-200 focus-visible:bg-surface-200 focus-visible:outline-hidden"
        onClick={() => onOpen(item)}
      >
        <RowContent
          severity={row.severity}
          title={getAdvisorPanelItemDisplayTitle(item)}
          description={description}
          isUnseen={row.isUnseen}
        />
        <ChevronRightIcon
          aria-hidden="true"
          size={14}
          strokeWidth={1.5}
          className="mt-0.5 shrink-0 text-foreground-lighter"
        />
      </button>
    </li>
  )
}
