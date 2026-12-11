import { ArrowUpCircleIcon } from 'lucide-react'
import { Button } from 'ui'
import { Admonition } from 'ui-patterns/Admonition'

import { useProjectCapability, useSelectedProjectType } from '@/hooks/misc/useProjectType'
import { useSelectedProjectQuery } from '@/hooks/misc/useSelectedProject'
import type { ProjectCapability, ProjectTypeDefinition } from '@/lib/project-types/project-types'
import { openUpgradeDialog } from '@/state/spark-projects-mock'

// Product names keep their capitals mid-sentence; other features read in sentence case
const PRODUCT_NAMES = [
  'Integrations',
  'Edge Functions',
  'Realtime',
  'Compute',
  'Advisors',
  'Issues',
  'Observability',
  'Vault',
  'Cron',
  'Queues',
]
const PROPER_PREFIXES = ['Auth ', 'OAuth', 'S3', 'Storage ', 'Data API', 'Point-in-Time']

/** "Upgrade to unlock {feature}", the title every upgrade prompt and nav hover card shares */
export function getUpgradeToUnlockTitle(feature?: string) {
  if (feature === undefined) return 'Upgrade to unlock'
  const isProperName =
    PRODUCT_NAMES.includes(feature) || PROPER_PREFIXES.some((prefix) => feature.startsWith(prefix))
  const name = isProperName ? feature : feature.charAt(0).toLowerCase() + feature.slice(1)
  return `Upgrade to unlock ${name}`
}

/**
 * Title for a prompt about something this project can't use. A type that upgrades names the
 * feature and the upgrade without naming the type, which is a technical detail.
 */
export function getUpgradePromptTitle(projectType: ProjectTypeDefinition, feature?: string) {
  if (projectType.graduatesTo === undefined) {
    return getUnsupportedCapabilityTitle(projectType.unavailableOn, feature)
  }
  return getUpgradeToUnlockTitle(feature)
}

/** "{feature} unavailable on {where}", or a generic title without a feature name */
export function getUnsupportedCapabilityTitle(unavailableOn: string, feature?: string) {
  return feature ? `${feature} unavailable on ${unavailableOn}` : `Unavailable on ${unavailableOn}`
}

interface UpgradeProjectButtonProps {
  variant?: 'default' | 'primary'
  label?: string
}

/** Offers the upgrade to Dedicated when the selected project's type can graduate */
export function UpgradeProjectButton({
  variant = 'default',
  label = 'Upgrade',
}: UpgradeProjectButtonProps) {
  const { data: project } = useSelectedProjectQuery()
  const { projectType } = useSelectedProjectType()

  if (projectType.graduatesTo === undefined || project?.ref === undefined) return null

  const ref = project.ref
  return (
    <Button variant={variant} icon={<ArrowUpCircleIcon />} onClick={() => openUpgradeDialog(ref)}>
      {label}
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
      title={title ?? getUpgradePromptTitle(projectType, feature)}
      className={className}
    >
      <div className="flex flex-col items-start gap-y-3">
        <p className="text-sm text-foreground-light">{capabilityResult.reason}</p>
        <UpgradeProjectButton variant="primary" />
      </div>
    </Admonition>
  )
}
