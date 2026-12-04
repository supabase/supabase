import { useFlag } from 'common'
import { AlertTriangleIcon, InboxIcon } from 'lucide-react'
import { Button } from 'ui'
import { GenericSkeletonLoader } from 'ui-patterns/ShimmeringLoader'

import type { AdvisorItem } from './AdvisorPanel.types'
import { EmptyAdvisor } from './EmptyAdvisor'
import { buildInboxRows, type InboxItem } from '@/components/interfaces/Inbox/Inbox.utils'
import { InboxAdvisorRow, InboxItemRow } from '@/components/interfaces/Inbox/InboxRows'
import type { AdvisorSeverity, InboxCategory } from '@/state/advisor-state'

const NoProjectNotice = () => {
  const isIssuesInboxEnabled = useFlag('issuesInbox')
  const itemLabel = isIssuesInboxEnabled ? 'issues' : 'advisories'
  const isHealthAdvisorEnabled = useFlag('healthAdvisor')
  return (
    <div className="flex w-full flex-col items-center justify-center gap-y-2 px-6 py-10">
      <InboxIcon className="text-foreground-muted" strokeWidth={1} />
      <div className="text-center">
        <p className="heading-default">Project required</p>
        <p className="text-foreground-light text-sm">
          {isHealthAdvisorEnabled
            ? `Select a project to view its security, performance and health ${itemLabel}`
            : `Select a project to view its security and performance ${itemLabel}`}
        </p>
      </div>
    </div>
  )
}

interface AdvisorPanelBodyProps {
  isLoading: boolean
  isError: boolean
  filteredItems: AdvisorItem[]
  /** Notices and announcements, listed with the issues and notifications. */
  inboxItems: InboxItem[]
  onViewInboxItem: (item: InboxItem) => void
  onRemoveInboxItem: (item: InboxItem) => void
  categoryFilters: InboxCategory[]
  severityFilters: AdvisorSeverity[]
  onItemClick: (item: AdvisorItem) => void
  onClearFilters: () => void
  onShowHiddenItems: () => void
  hiddenItemsCount: number
  hasAnyFilters: boolean
  hasProjectRef?: boolean
  projectNameByRef?: ReadonlyMap<string, string>
}

export const AdvisorPanelBody = ({
  isLoading,
  isError,
  filteredItems,
  inboxItems,
  onViewInboxItem,
  onRemoveInboxItem,
  categoryFilters,
  severityFilters,
  onItemClick,
  onClearFilters,
  onShowHiddenItems,
  hiddenItemsCount,
  hasAnyFilters,
  hasProjectRef = true,
  projectNameByRef,
}: AdvisorPanelBodyProps) => {
  const isIssuesInboxEnabled = useFlag('issuesInbox')
  // Issues are the only items that need a project, so the notice replaces the list when
  // they are all the user asked for.
  const needsProject =
    categoryFilters.length > 0 && categoryFilters.every((category) => category === 'issues')
  if (!hasProjectRef && needsProject) {
    return <NoProjectNotice />
  }

  if (isLoading) {
    return (
      <div>
        <GenericSkeletonLoader className="w-full p-4" />
      </div>
    )
  }

  if (isError) {
    return (
      <div className="mx-4 flex h-full flex-col items-center justify-center gap-y-2 py-10">
        <AlertTriangleIcon className="text-destructive" />
        <div className="flex flex-col items-center justify-center">
          <h4 className="text-base font-normal text-foreground-light">
            {isIssuesInboxEnabled ? 'Error loading issues' : 'Error loading advisories'}
          </h4>
          <p className="text-sm text-foreground-lighter">Please try again later.</p>
        </div>
      </div>
    )
  }

  const rows = buildInboxRows({ items: inboxItems, advisorItems: filteredItems })

  if (rows.length === 0) {
    return (
      <EmptyAdvisor
        categoryFilters={categoryFilters}
        hasFilters={hasAnyFilters}
        onClearFilters={onClearFilters}
      />
    )
  }

  return (
    <>
      <ul className="flex flex-col">
        {rows.map((row) =>
          row.type === 'item' ? (
            <InboxItemRow
              key={row.key}
              item={row.item}
              onView={onViewInboxItem}
              onRemove={onRemoveInboxItem}
            />
          ) : (
            <InboxAdvisorRow
              key={row.key}
              row={row}
              projectNameByRef={projectNameByRef}
              onOpen={onItemClick}
            />
          )
        )}
      </ul>
      {severityFilters.length > 0 && hiddenItemsCount > 0 && (
        <div className="px-4 py-3">
          <Button variant="text" className="w-full" onClick={onShowHiddenItems}>
            Show {hiddenItemsCount} more issue{hiddenItemsCount !== 1 ? <span>s</span> : ''}
          </Button>
        </div>
      )}
    </>
  )
}
