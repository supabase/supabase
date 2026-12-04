import { useFlag } from 'common'
import { TextSearchIcon } from 'lucide-react'
import { Button } from 'ui'

import type { InboxCategory } from '@/state/advisor-state'

const emptyCopyByCategory: Record<InboxCategory, { heading: string; message: string }> = {
  issues: {
    heading: 'No issues detected',
    message: 'Congrats! There are no issues detected for this project',
  },
  messages: {
    heading: 'No messages',
    message: 'Messages alert you of upcoming changes or potential issues with your project',
  },
  changelog: {
    heading: 'Nothing new',
    message: 'New features and announcements appear here',
  },
}

interface EmptyAdvisorProps {
  categoryFilters: InboxCategory[]
  /**
   * Whether severity or status filters are narrowing the list. Unlike the category filter,
   * these can hide items the user would otherwise see, so we can't claim nothing was found.
   */
  hasFilters: boolean
  onClearFilters: () => void
}

export const EmptyAdvisor = ({
  categoryFilters,
  hasFilters,
  onClearFilters,
}: EmptyAdvisorProps) => {
  const isIssuesInboxEnabled = useFlag('issuesInbox')
  const singleCategory = categoryFilters.length === 1 ? categoryFilters[0] : undefined
  const canClearFilters = hasFilters || categoryFilters.length > 0

  const getCopy = () => {
    if (hasFilters) {
      return {
        heading: 'No items found',
        message: isIssuesInboxEnabled
          ? 'No issues match your current filters'
          : 'No advisor items match your current filters',
      }
    }

    if (singleCategory) return emptyCopyByCategory[singleCategory]

    return { heading: 'No issues detected', message: 'Congrats! There are no issues detected' }
  }

  const { heading, message } = getCopy()

  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-y-2 px-6 py-10">
      <TextSearchIcon className="text-foreground-muted" strokeWidth={1} />
      <div className="flex flex-col items-center gap-y-0.5 text-center">
        <h3 className="heading-default">{heading}</h3>
        <p className="text-foreground-light text-sm text-balance">{message}</p>
      </div>
      {canClearFilters && (
        <Button variant="outline" onClick={onClearFilters}>
          Clear filters
        </Button>
      )}
    </div>
  )
}
