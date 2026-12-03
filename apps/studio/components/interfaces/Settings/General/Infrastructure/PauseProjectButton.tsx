import { useNavigate } from '@tanstack/react-router'
import { CirclePauseIcon } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from 'ui'

import { ButtonTooltip } from '@/components/ui/ButtonTooltip'
import { useSetProjectStatus } from '@/data/projects/project-detail-query'
import { useProjectPauseMutation } from '@/data/projects/project-pause-mutation'
import { useCheckEntitlements } from '@/hooks/misc/useCheckEntitlements'
import { FGA_PERMISSIONS, useAsyncCheckPermissionsV2 } from '@/hooks/misc/useCheckPermissionsV2'
import { useProjectCapability, useSelectedProjectType } from '@/hooks/misc/useProjectType'
import { useSelectedOrganizationQuery } from '@/hooks/misc/useSelectedOrganization'
import { useIsProjectActive, useSelectedProjectQuery } from '@/hooks/misc/useSelectedProject'
import { PROJECT_STATUS } from '@/lib/constants'
import { useTrack } from '@/lib/telemetry/track'

export const PauseProjectButton = () => {
  const navigate = useNavigate()
  const track = useTrack()
  const { data: project } = useSelectedProjectQuery()
  const { data: organization } = useSelectedOrganizationQuery()
  const { setProjectStatus } = useSetProjectStatus()

  const isProjectActive = useIsProjectActive()
  const { isSupported: isPauseSupported } = useProjectCapability('pause')
  const { projectType } = useSelectedProjectType()
  const isProjectUnhealthy = project?.status === PROJECT_STATUS.ACTIVE_UNHEALTHY
  const [isModalOpen, setIsModalOpen] = useState(false)

  const projectRef = project?.ref ?? ''
  const isPaused = project?.status === PROJECT_STATUS.INACTIVE
  const { can: canPauseProject } = useAsyncCheckPermissionsV2([FGA_PERMISSIONS.PROJECT.ADMIN_WRITE])

  const isFreePlan = organization?.plan.id === 'free'
  const isBranch = Boolean(project?.parent_project_ref)
  const entityLabel = isBranch ? 'branch' : 'project'
  const { hasAccess: projectPausingAllowedInOrg } = useCheckEntitlements(
    'project_pausing',
    organization?.slug
  )

  const { mutate: pauseProject, isPending: isPausing } = useProjectPauseMutation({
    onSuccess: (_, variables) => {
      setProjectStatus({ ref: variables.ref, status: PROJECT_STATUS.PAUSING })
      toast.success('Pausing project...')
      navigate({ to: '/project/$ref', params: { ref: projectRef } })
    },
  })

  const requestPauseProject = () => {
    if (!canPauseProject) {
      return toast.error(`You do not have the required permissions to pause this ${entityLabel}`)
    }
    track('project_lifecycle_action_submitted', { action: 'pause', source: 'settings_general' })
    pauseProject({ ref: projectRef })
  }

  const buttonDisabled =
    (!isBranch && !projectPausingAllowedInOrg) ||
    project === undefined ||
    isPaused ||
    !canPauseProject ||
    !isProjectActive ||
    !isPauseSupported

  function getTooltipText() {
    if (isPaused) {
      return `Your ${entityLabel} is already paused`
    } else if (!isPauseSupported) {
      return `Pausing is unavailable on ${projectType.label} projects`
    } else if (!canPauseProject) {
      return `You need additional permissions to pause this ${entityLabel}`
    } else if (isProjectUnhealthy) {
      return `Your ${entityLabel} is unhealthy — restart it instead to restore normal operation`
    } else if (!isProjectActive) {
      return `Unable to pause ${entityLabel} as ${entityLabel} is not active`
    } else if (!isBranch && !projectPausingAllowedInOrg && !isFreePlan) {
      return 'Projects on a paid plan will always be running'
    } else {
      return undefined
    }
  }

  return (
    <>
      <ButtonTooltip
        icon={<CirclePauseIcon />}
        onClick={() => setIsModalOpen(true)}
        loading={isPausing}
        disabled={buttonDisabled}
        tooltip={{
          content: {
            side: 'bottom',
            text: getTooltipText(),
          },
        }}
      >
        Pause {entityLabel}
      </ButtonTooltip>

      <AlertDialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Pause {entityLabel}?</AlertDialogTitle>
            <AlertDialogDescription>
              This {entityLabel} will be unavailable while paused. Paused {entityLabel} can be
              resumed for up to 1 year. After that, backups remain available to download.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isPausing}>Cancel</AlertDialogCancel>
            <AlertDialogAction disabled={isPausing} onClick={requestPauseProject} variant="danger">
              {isPausing ? `Pausing ${entityLabel}...` : `Pause ${entityLabel}`}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
