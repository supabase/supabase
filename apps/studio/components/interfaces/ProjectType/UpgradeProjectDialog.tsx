import { useNavigate } from '@tanstack/react-router'
import { CheckIcon } from 'lucide-react'
import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogSection,
  DialogSectionSeparator,
  DialogTitle,
} from 'ui'
import { Admonition } from 'ui-patterns/Admonition'

import { getScaleUpgradeQuote, type ScaleUpgradeQuote } from './UpgradeProjectDialog.utils'
import { MonthlyPriceChange } from '@/components/interfaces/DiskManagement/DiskManagementReviewAndSubmitDialog/DiskManagementReviewAndSubmitDialog.components'
import { monthlyInstancePrice } from '@/components/interfaces/ProjectCreation/ProjectCreation.utils'
import { useOrgSparkProjectCount } from '@/components/interfaces/ProjectCreation/useOrgSparkProjectCount'
import { ButtonTooltip } from '@/components/ui/ButtonTooltip'
import { UpgradePlanButton } from '@/components/ui/UpgradePlanButton'
import { useOrgProjectsInfiniteQuery } from '@/data/projects/org-projects-infinite-query'
import { FGA_PERMISSIONS, useAsyncCheckPermissionsV2 } from '@/hooks/misc/useCheckPermissionsV2'
import { useProjectTypeResolver } from '@/hooks/misc/useProjectType'
import { useSelectedOrganizationQuery } from '@/hooks/misc/useSelectedOrganization'
import { useSelectedProjectQuery } from '@/hooks/misc/useSelectedProject'
import { PROJECT_STATUS } from '@/lib/constants'
import {
  CAPABILITY_LABELS,
  getGraduationGains,
  type ProjectCapability,
} from '@/lib/project-types/project-types'
import { SPARK_SIZE } from '@/lib/project-types/project-types'
import {
  closeUpgradeDialog,
  openUpgradeReview,
  useSparkProjectsMock,
} from '@/state/spark-projects-mock'

/** The few gains worth naming. The rest show up in the sidebar after the upgrade */
const UPGRADE_HIGHLIGHTS: ProjectCapability[] = [
  'edgeFunctions',
  'realtime',
  'computeSize',
  'scheduledBackups',
  'pitr',
  'branching',
  'readReplicas',
  'customDomains',
]

/**
 * Upgrades a project's compute, from shared compute to its own instance. Mounted once in ProjectLayout and opened with
 * `openUpgradeDialog(ref)` from anywhere that hits a missing capability.
 *
 * Follows the compute size change: review the monthly cost before and after here, then the
 * upgrade's own page reviews what each step does, runs it and shows when it's done. A
 * Free Plan organization with no room for another instance is sent to the plan change
 * first.
 *
 * PROTOTYPE: the upgrade is faked by the Spark mock store. What carries over (data, URL, keys,
 * users) and the downtime are assumptions to confirm with the Spark team.
 */
export function UpgradeProjectDialog() {
  const navigate = useNavigate()
  const { upgradeDialogRef } = useSparkProjectsMock()
  const { data: project } = useSelectedProjectQuery()
  const { getProjectType } = useProjectTypeResolver()
  const { can: canUpgrade } = useAsyncCheckPermissionsV2(
    FGA_PERMISSIONS.PROJECT.INFRA_DISK_CONFIG_WRITE
  )

  const projectType = getProjectType(project)
  const highlights = getGraduationGains(projectType.id).filter((capability) =>
    UPGRADE_HIGHLIGHTS.includes(capability)
  )
  const isOpen = upgradeDialogRef !== null && upgradeDialogRef === project?.ref
  const quote = useScaleUpgradeQuote({ isEnabled: isOpen })

  const handleContinue = () => {
    if (!project) return
    openUpgradeReview(project.ref)
    navigate({ to: '/project/$ref/upgrade', params: { ref: project.ref } })
  }

  if (projectType.graduatesTo === undefined) return null

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && closeUpgradeDialog()}>
      <DialogContent className="min-w-[560px] p-0 gap-0 overflow-hidden">
        <DialogHeader className="px-5 py-4">
          <DialogTitle>Upgrade compute</DialogTitle>
          <DialogDescription>
            {`Moves this project from ${SPARK_SIZE} to a larger compute size. Offline for a few minutes. Your data, API keys and users stay the same.`}
          </DialogDescription>
        </DialogHeader>
        <DialogSectionSeparator />

        {quote?.status === 'plan-limit' && (
          <Admonition
            type="default"
            className="border-x-0 border-t-0 rounded-none"
            title={`Free Plan includes ${quote.limit} projects on larger compute sizes`}
            description={
              <div className="flex flex-col items-start gap-y-3">
                <p>Upgrade your plan to add another.</p>
                <UpgradePlanButton
                  source="sparkProjectUpgrade"
                  featureProposition="upgrade a project's compute"
                  onClick={() => closeUpgradeDialog()}
                />
              </div>
            }
          />
        )}

        {quote?.status === 'ready' && (
          <>
            <MonthlyPriceChange before={quote.before} after={quote.after} />
          </>
        )}

        <DialogSection>
          <ul className="grid grid-cols-2 gap-x-4 gap-y-2">
            {highlights.map((capability) => (
              <li key={capability} className="flex items-center gap-x-2 text-sm">
                <CheckIcon size={14} className="text-brand shrink-0" aria-hidden />
                <span className="text-foreground-light">{CAPABILITY_LABELS[capability]}</span>
              </li>
            ))}
          </ul>
        </DialogSection>

        <DialogFooter className="px-5 py-4">
          <Button block size="large" onClick={() => closeUpgradeDialog()}>
            Cancel
          </Button>
          <ButtonTooltip
            block
            size="large"
            variant="primary"
            disabled={quote?.status !== 'ready' || !canUpgrade}
            onClick={handleContinue}
            tooltip={{
              content: {
                side: 'bottom',
                text: getDisabledReason({ quote, canUpgrade }),
              },
            }}
          >
            Continue
          </ButtonTooltip>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function getDisabledReason({
  quote,
  canUpgrade,
}: {
  quote: ScaleUpgradeQuote | undefined
  canUpgrade: boolean
}) {
  if (!canUpgrade) return 'You need additional permissions to upgrade this project'
  if (quote?.status === 'plan-limit') return "Upgrade your organization's plan first"
  return undefined
}

/**
 * The upgrade's cost for the selected project, once the organization's projects have loaded.
 *
 * PROTOTYPE: counts the pages of projects already loaded, like the Spark count. The real quote
 * belongs on the server with the billing preview.
 */
function useScaleUpgradeQuote({ isEnabled }: { isEnabled: boolean }) {
  const { data: organization } = useSelectedOrganizationQuery()
  const { getProjectType } = useProjectTypeResolver()
  const sparkProjectCount = useOrgSparkProjectCount(organization?.slug)
  const { data, isSuccess } = useOrgProjectsInfiniteQuery(
    { slug: organization?.slug },
    { enabled: isEnabled }
  )

  if (!isSuccess || organization === undefined) return undefined

  const projects = data.pages.flatMap((page) => page.projects)
  const scaleProjectCount = projects.filter(
    (project) =>
      getProjectType(project).id !== 'spark' && project.status !== PROJECT_STATUS.INACTIVE
  ).length

  return getScaleUpgradeQuote({
    isFreePlan: organization.plan.id === 'free',
    sparkProjectCount,
    scaleProjectCount,
    microComputePrice: monthlyInstancePrice('micro'),
  })
}
