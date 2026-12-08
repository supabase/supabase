import { ServerIcon } from 'lucide-react'
import { EmptyStatePresentational } from 'ui-patterns/EmptyStatePresentational'

import { UpgradeProjectButton } from './UnsupportedCapabilityNotice'
import { useSelectedProjectType } from '@/hooks/misc/useProjectType'

/**
 * Stands in for a page the project's compute size doesn't include, where no single capability
 * covers the page (see `getUnavailablePage`). Pages with a capability use
 * `UnsupportedCapabilityEmptyState`.
 */
export function UnavailablePageEmptyState({ label }: { label: string }) {
  const { projectType } = useSelectedProjectType()

  return (
    <div className="flex h-full w-full items-center justify-center p-8">
      <EmptyStatePresentational
        icon={ServerIcon}
        title={`Upgrade compute to use ${label}`}
        description={`Not included on ${projectType.unavailableOn}. Upgrade compute to use it.`}
        className="w-full max-w-md mx-auto"
      >
        <UpgradeProjectButton variant="primary" />
      </EmptyStatePresentational>
    </div>
  )
}
