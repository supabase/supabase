import { Loader2Icon, XIcon, ZapIcon } from 'lucide-react'
import { Button, Card, CardContent } from 'ui'

import { ButtonTooltip } from '@/components/ui/ButtonTooltip'
import { useSelectedProjectType } from '@/hooks/misc/useProjectType'
import { useSelectedProjectQuery } from '@/hooks/misc/useSelectedProject'
import {
  CAPABILITY_LABELS,
  getGraduationGains,
  PROJECT_TYPES,
  type ProjectCapability,
} from '@/lib/project-types/project-types'
import { dismissGraduated, openUpgradeDialog } from '@/state/spark-projects-mock'

const MAX_LISTED_GAINS = 6

function formatGains(gains: ProjectCapability[]) {
  const listed = gains.slice(0, MAX_LISTED_GAINS).map((capability) => CAPABILITY_LABELS[capability])
  const rest = gains.length - listed.length
  return rest > 0 ? `${listed.join(', ')} and ${rest} more` : listed.join(', ')
}

const SPARK_INCLUDES = ['Database', 'Data API', 'Auth', 'Storage']

/**
 * Tells a lightweight project what it is and how to grow out of it, then follows the upgrade
 * through to the point where the new features show up in the rail.
 */
export function ProjectTypeHomeCard() {
  const { data: project } = useSelectedProjectQuery()
  const { projectType, isGraduating, hasJustGraduated } = useSelectedProjectType()

  if (!project) return null

  if (hasJustGraduated) {
    const previousType = Object.values(PROJECT_TYPES).find(
      (type) => type.graduatesTo === projectType.id
    )
    const gains = previousType ? getGraduationGains(previousType.id) : []
    return (
      <Card>
        <CardContent className="flex items-start gap-x-4 py-4">
          <ZapIcon size={16} className="mt-0.5 text-brand shrink-0" aria-hidden />
          <div className="flex-1 flex flex-col gap-y-1">
            <p className="text-sm text-foreground">Upgraded to a full project</p>
            <p className="text-sm text-foreground-light">
              {`New in the sidebar and settings: ${formatGains(gains)}`}
            </p>
          </div>
          <ButtonTooltip
            variant="text"
            icon={<XIcon />}
            className="h-6 w-6 p-0"
            aria-label="Dismiss"
            onClick={() => dismissGraduated(project.ref)}
            tooltip={{ content: { text: 'Dismiss' } }}
          />
        </CardContent>
      </Card>
    )
  }

  if (isGraduating) {
    return (
      <Card>
        <CardContent className="flex items-center gap-x-4 py-4">
          <Loader2Icon size={16} className="animate-spin text-foreground-light" aria-hidden />
          <div className="flex flex-col gap-y-0.5">
            <p className="text-sm text-foreground">Upgrading to a full project...</p>
            <p className="text-sm text-foreground-light">
              Moving to a dedicated instance. Your project stays online.
            </p>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (projectType.graduatesTo === undefined) return null

  return (
    <Card>
      <CardContent className="flex flex-col gap-4 py-4 md:flex-row md:items-center">
        <ZapIcon size={16} className="text-foreground-light shrink-0" aria-hidden />
        <div className="flex-1 flex flex-col gap-y-0.5">
          <p className="text-sm text-foreground">
            {projectType.label} project
            <span className="text-foreground-lighter"> · {SPARK_INCLUDES.join(', ')}</span>
          </p>
          <p className="text-sm text-foreground-light">
            Upgrade when you need Edge Functions, Realtime, backups or branching.
          </p>
        </div>
        <Button variant="default" onClick={() => openUpgradeDialog(project.ref)}>
          Upgrade project
        </Button>
      </CardContent>
    </Card>
  )
}
