import { ArrowUpCircleIcon } from 'lucide-react'
import { Button } from 'ui'
import { Admonition } from 'ui-patterns/Admonition'

import { useProjectCapability, useSelectedProjectType } from '@/hooks/misc/useProjectType'
import { useSelectedProjectQuery } from '@/hooks/misc/useSelectedProject'
import type { ProjectCapability } from '@/lib/project-types/project-types'
import { openUpgradeDialog } from '@/state/spark-projects-mock'

/** "{feature} unavailable on {where}", or a generic title without a feature name */
export function getUnsupportedCapabilityTitle(unavailableOn: string, feature?: string) {
  return feature ? `${feature} unavailable on ${unavailableOn}` : `Unavailable on ${unavailableOn}`
}

/** Offers the upgrade dialog when the selected project's type can graduate */
export function UpgradeProjectButton({ variant = 'default' }: { variant?: 'default' | 'primary' }) {
  const { data: project } = useSelectedProjectQuery()
  const { projectType } = useSelectedProjectType()

  if (projectType.graduatesTo === undefined || project?.ref === undefined) return null

  const ref = project.ref
  return (
    <Button variant={variant} icon={<ArrowUpCircleIcon />} onClick={() => openUpgradeDialog(ref)}>
      Upgrade compute
    </Button>
  )
}

interface UnsupportedCapabilityNoticeProps {
  capability: ProjectCapability
  /** Names the feature in the title, e.g. "Network bans" */
  feature?: string
  title?: string
  className?: string
}

/** Inline notice for a section the selected project's type doesn't support */
export function UnsupportedCapabilityNotice({
  capability,
  feature,
  title,
  className,
}: UnsupportedCapabilityNoticeProps) {
  const capabilityResult = useProjectCapability(capability)
  const { projectType } = useSelectedProjectType()

  if (capabilityResult.isSupported) return null

  return (
    <Admonition
      type="default"
      title={title ?? getUnsupportedCapabilityTitle(projectType.unavailableOn, feature)}
      className={className}
    >
      <div className="flex flex-col items-start gap-y-3">
        <p className="text-sm text-foreground-light">{capabilityResult.reason}</p>
        <UpgradeProjectButton />
      </div>
    </Admonition>
  )
}
