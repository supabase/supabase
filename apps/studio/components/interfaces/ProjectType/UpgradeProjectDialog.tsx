import { CheckIcon } from 'lucide-react'
import { toast } from 'sonner'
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

import { useProjectTypeResolver } from '@/hooks/misc/useProjectType'
import { useSelectedProjectQuery } from '@/hooks/misc/useSelectedProject'
import {
  CAPABILITY_LABELS,
  getGraduationGains,
  PROJECT_TYPES,
} from '@/lib/project-types/project-types'
import {
  closeUpgradeDialog,
  startGraduation,
  useSparkProjectsMock,
} from '@/state/spark-projects-mock'

/**
 * Upgrades a project to the type it graduates to. Mounted once in ProjectLayout and opened with
 * `openUpgradeDialog(ref)` from anywhere that hits a missing capability.
 *
 * PROTOTYPE: the upgrade is faked by the Spark mock store. What carries over (data, URL, keys,
 * users) is an assumption to confirm with the Spark team.
 */
export function UpgradeProjectDialog() {
  const { upgradeDialogRef } = useSparkProjectsMock()
  const { data: project } = useSelectedProjectQuery()
  const { getProjectType } = useProjectTypeResolver()

  const projectType = getProjectType(project)
  const targetType = projectType.graduatesTo ? PROJECT_TYPES[projectType.graduatesTo] : undefined
  const gains = getGraduationGains(projectType.id)
  const isOpen = upgradeDialogRef !== null && upgradeDialogRef === project?.ref

  const handleUpgrade = () => {
    if (!project) return
    startGraduation(project.ref)
    closeUpgradeDialog()
    toast.success(`Upgrading ${project.name}`, {
      description: 'Your project stays online while it moves to a dedicated instance.',
    })
  }

  if (targetType === undefined) return null

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && closeUpgradeDialog()}>
      <DialogContent size="medium">
        <DialogHeader>
          <DialogTitle>Upgrade to Dedicated</DialogTitle>
          <DialogDescription>
            {`Moves ${project?.name ?? 'this project'} from ${projectType.label} to a dedicated Postgres instance. Your data, API URL, API keys and users stay the same.`}
          </DialogDescription>
        </DialogHeader>
        <DialogSectionSeparator />
        <DialogSection className="flex flex-col gap-y-3">
          <p className="text-sm text-foreground">Adds to this project</p>
          <ul className="grid grid-cols-2 gap-x-4 gap-y-2">
            {gains.map((capability) => (
              <li key={capability} className="flex items-center gap-x-2 text-sm">
                <CheckIcon size={14} className="text-brand shrink-0" aria-hidden />
                <span className="text-foreground-light">{CAPABILITY_LABELS[capability]}</span>
              </li>
            ))}
          </ul>
        </DialogSection>
        <DialogSectionSeparator />
        <DialogSection>
          <p className="text-sm text-foreground-lighter">
            Billed as a Dedicated project once the upgrade finishes. You can't move back to{' '}
            {projectType.label}.
          </p>
        </DialogSection>
        <DialogFooter>
          <Button variant="default" onClick={() => closeUpgradeDialog()}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleUpgrade}>
            Upgrade project
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
