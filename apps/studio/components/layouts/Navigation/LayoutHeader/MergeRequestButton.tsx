import { useQuery } from '@tanstack/react-query'
import { useNavigate, useParams } from '@tanstack/react-router'
import { GitMergeIcon } from 'lucide-react'
import { toast } from 'sonner'

import { ButtonTooltip } from '@/components/ui/ButtonTooltip'
import { useBranchUpdateMutation } from '@/data/branches/branch-update-mutation'
import { branchesQueryOptions } from '@/data/branches/branches-query'
import { useBranchGrant } from '@/hooks/branches/useBranchGrant'
import { useSelectedProjectQuery } from '@/hooks/misc/useSelectedProject'
import { useGrant } from '@/lib/grants'
import { useTrack } from '@/lib/telemetry/track'

export const MergeRequestButton = () => {
  const ref = useParams({ strict: false, shouldThrow: false, select: (p) => p?.ref })
  const navigate = useNavigate()
  const { data: projectDetails } = useSelectedProjectQuery()
  const track = useTrack()

  const projectRef = projectDetails?.parent_project_ref || ref

  const branchesGrant = useGrant('GET /v1/projects/{ref}/branches', { projectRef })
  const { data: branches } = useQuery(
    branchesQueryOptions(
      { projectRef, grant: branchesGrant.grant },
      { enabled: Boolean(projectDetails) }
    )
  )

  const { mutate: updateBranch, isPending: isUpdating } = useBranchUpdateMutation({
    onError: () => {
      toast.error(`Failed to open merge request`)
    },
  })

  const selectedBranch = branches?.find((branch) => branch.project_ref === ref)
  const updateBranchGrant = useBranchGrant('PATCH /v1/branches/{branch_id_or_ref}', {
    projectRef,
    isDefault: selectedBranch?.is_default,
  })

  if (!projectRef || !selectedBranch || selectedBranch.is_default || selectedBranch.git_branch)
    return null

  const hasReviewRequested = !!selectedBranch.review_requested_at
  const buttonLabel = hasReviewRequested ? 'Review merge request' : 'Open merge request'

  const canOpenMergeRequest = updateBranchGrant.status === 'granted'
  const isDisabled = !hasReviewRequested && !canOpenMergeRequest
  const tooltipText = isDisabled
    ? 'You need additional permissions to open merge requests'
    : buttonLabel

  const handleClick = () => {
    track('header_merge_request_button_clicked', { hasReviewRequested })
    if (hasReviewRequested) {
      void navigate({ to: '/project/$ref/merge', params: { ref: selectedBranch.project_ref } })
    } else {
      if (updateBranchGrant.status !== 'granted') return
      updateBranch(
        {
          grant: updateBranchGrant.grant,
          branchRef: selectedBranch.project_ref,
          projectRef,
          requestReview: true,
        },
        {
          onSuccess: () => {
            toast.success('Merge request created')
            void navigate({
              to: '/project/$ref/merge',
              params: { ref: selectedBranch.project_ref },
            })
            track('branch_create_merge_request_button_clicked', {
              branchType: selectedBranch.persistent ? 'persistent' : 'preview',
              origin: 'header',
            })
          },
        }
      )
    }
  }

  return (
    <ButtonTooltip
      className="rounded-full w-[26px] h-[26px]"
      onClick={handleClick}
      loading={isUpdating}
      disabled={isDisabled}
      tooltip={{
        content: {
          text: tooltipText,
          side: 'bottom',
          align: 'center',
        },
      }}
      icon={
        <div className="relative">
          {hasReviewRequested && (
            <span className="w-1 h-1 absolute top-0 right-0 rounded-full bg-primary-bright" />
          )}
          <GitMergeIcon size={16} strokeWidth={1.5} />
        </div>
      }
    />
  )
}
