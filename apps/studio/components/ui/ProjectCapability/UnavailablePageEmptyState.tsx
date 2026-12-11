import { LockIcon } from 'lucide-react'
import { EmptyStatePresentational } from 'ui-patterns/EmptyStatePresentational'

import { getUpgradeToUnlockTitle, UpgradeProjectButton } from './UnsupportedCapabilityNotice'

interface UnavailablePageEmptyStateProps {
  label: string
  /** What the page is for, the same line its nav hover card shows */
  description?: string
}

/**
 * Stands in for a page the project's type doesn't include, where no single capability
 * covers the page (see `getUnavailablePage`). Pages with a capability use
 * `UnsupportedCapabilityEmptyState`.
 */
export function UnavailablePageEmptyState({ label, description }: UnavailablePageEmptyStateProps) {
  return (
    <div className="flex h-full w-full items-center justify-center p-8">
      <EmptyStatePresentational
        icon={LockIcon}
        title={getUpgradeToUnlockTitle(label === 'Page' ? 'this page' : label)}
        description={description}
        className="w-full max-w-md mx-auto"
      >
        <UpgradeProjectButton variant="primary" />
      </EmptyStatePresentational>
    </div>
  )
}
