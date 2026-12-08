import { useQuery } from '@tanstack/react-query'
import { Link, useNavigate, useParams } from '@tanstack/react-router'
import { LOCAL_STORAGE_KEYS } from 'common'
import dayjs from 'dayjs'
import { GitBranchIcon, GitMergeIcon, MoreVerticalIcon, ShieldIcon } from 'lucide-react'
import { useMemo } from 'react'
import { toast } from 'sonner'
import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from 'ui'
import { TimestampInfo } from 'ui-patterns/TimestampInfo'

import { useIsPgDeltaDiffEnabled } from '../App/FeaturePreview/FeaturePreviewContext'
import { ReviewWithAI } from '../BranchManagement/ReviewWithAI'
import { ButtonTooltip } from '@/components/ui/ButtonTooltip'
import { FeaturePreviewBadge } from '@/components/ui/FeaturePreviewBadge'
import { useBranchUpdateMutation } from '@/data/branches/branch-update-mutation'
import { branchesQueryOptions } from '@/data/branches/branches-query'
import { useProjectGitHubConnectionQuery } from '@/data/integrations/github-connections-query'
import { useProjectDetailQuery } from '@/data/projects/project-detail-query'
import { useBranchGrant } from '@/hooks/branches/useBranchGrant'
import { useBranchMergeDiff } from '@/hooks/branches/useBranchMergeDiff'
import { useSelectedProjectQuery } from '@/hooks/misc/useSelectedProject'
import { useGrant } from '@/lib/grants'
import { navigateToUrl } from '@/lib/navigation'
import { useTrack } from '@/lib/telemetry/track'

export const MergeTitle = () => {
  const ref = useParams({ from: '/project/$ref', select: (p) => p.ref })
  const { data: project } = useSelectedProjectQuery()
  const pgDeltaDiffEnabled = useIsPgDeltaDiffEnabled()

  const parentProjectRef = project?.parent_project_ref

  const branchesGrant = useGrant('GET /v1/projects/{ref}/branches', {
    projectRef: parentProjectRef,
  })
  const { data: branches } = useQuery(
    branchesQueryOptions(
      { projectRef: parentProjectRef, grant: branchesGrant.grant },
      { refetchOnMount: 'always', refetchOnWindowFocus: true, staleTime: 0 }
    )
  )
  const currentBranch = branches?.find((branch) => branch.project_ref === ref)
  const mainBranch = branches?.find((branch) => branch.is_default)

  return (
    <div className="flex items-center gap-x-4">
      <div className="flex items-center gap-x-2">
        <span>Merge</span>

        <code className="flex items-center gap-x-1.5 px-2 py-1 border border-border">
          <GitBranchIcon strokeWidth={1.5} size={14} className="text-foreground-lighter" />
          {currentBranch?.name}
        </code>

        <span>into</span>

        <Link
          to="/project/$ref"
          params={{ ref: mainBranch?.project_ref ?? '_' }}
          className="font-mono inline-flex gap-4"
        >
          <code className="flex items-center font-mono gap-x-1.5 px-2 py-1 border border-border">
            <ShieldIcon strokeWidth={1.5} size={14} className="text-warning" />
            {mainBranch?.name || <span>main</span>}
          </code>
        </Link>
      </div>

      {pgDeltaDiffEnabled && (
        <FeaturePreviewBadge featureKey={LOCAL_STORAGE_KEYS.UI_PREVIEW_PG_DELTA_DIFF} />
      )}
    </div>
  )
}

export const MergeSubtitle = () => {
  const ref = useParams({ from: '/project/$ref', select: (p) => p.ref })
  const { data: project } = useSelectedProjectQuery()
  const parentProjectRef = project?.parent_project_ref

  const branchesGrant = useGrant('GET /v1/projects/{ref}/branches', {
    projectRef: parentProjectRef,
  })
  const { data: branches } = useQuery(
    branchesQueryOptions(
      { projectRef: parentProjectRef, grant: branchesGrant.grant },
      { refetchOnMount: 'always', refetchOnWindowFocus: true, staleTime: 0 }
    )
  )
  const currentBranch = branches?.find((branch) => branch.project_ref === ref)

  const subtitle = useMemo(() => {
    if (!currentBranch?.created_at) return 'Branch information unavailable'

    if (!currentBranch?.review_requested_at) {
      return 'Not ready for review'
    }

    const reviewRequestedTime = dayjs(currentBranch.review_requested_at).fromNow()
    return (
      <>
        Request opened{' '}
        <TimestampInfo
          className="text-sm"
          utcTimestamp={currentBranch.review_requested_at}
          label={reviewRequestedTime}
        />
      </>
    )
  }, [currentBranch?.created_at, currentBranch?.review_requested_at])

  return <p className="text-foreground-lighter text-sm">{subtitle}</p>
}

export const MergeActions = ({
  isWorkflowRunning,
  isSubmitting,
  canMerge,
  onSelectMerge,
}: {
  isWorkflowRunning: boolean
  isSubmitting: boolean
  canMerge: boolean
  onSelectMerge: () => void
}) => {
  const navigate = useNavigate()
  const ref = useParams({ from: '/project/$ref', select: (p) => p.ref })
  const { data: project } = useSelectedProjectQuery()
  const track = useTrack()

  const { mutate: updateBranch, isPending: isUpdating } = useBranchUpdateMutation({
    onError: (error) => {
      toast.error(`Failed to update branch: ${error.message}`)
    },
  })

  const parentProjectRef = project?.parent_project_ref
  const { data: parentProject } = useProjectDetailQuery({
    ref: parentProjectRef,
  })
  const { data: ghConnection } = useProjectGitHubConnectionQuery({
    ref: parentProjectRef,
  })

  const branchesGrant = useGrant('GET /v1/projects/{ref}/branches', {
    projectRef: parentProjectRef,
  })
  const { data: branches } = useQuery(
    branchesQueryOptions(
      { projectRef: parentProjectRef, grant: branchesGrant.grant },
      { refetchOnMount: 'always', refetchOnWindowFocus: true, staleTime: 0 }
    )
  )
  const currentBranch = branches?.find((branch) => branch.project_ref === ref)
  const mainBranch = branches?.find((branch) => branch.is_default)
  const updateBranchGrant = useBranchGrant('PATCH /v1/branches/{branch_id_or_ref}', {
    projectRef: parentProjectRef,
    isDefault: currentBranch?.is_default,
  })

  const {
    diffContent,
    isBranchOutOfDateOverall,
    isLoading: isCombinedDiffLoading,
    hasChanges: combinedHasChanges,
  } = useBranchMergeDiff({
    currentBranchRef: ref,
    isCurrentBranchDefault: currentBranch?.is_default,
    parentProjectRef,
    currentBranchConnectionString: project?.connectionString || undefined,
    parentBranchConnectionString: parentProject?.connectionString || undefined,
    currentBranchCreatedAt: currentBranch?.created_at,
  })

  const isMergeDisabled =
    !canMerge ||
    !combinedHasChanges ||
    isCombinedDiffLoading ||
    isBranchOutOfDateOverall ||
    isWorkflowRunning ||
    (!!ghConnection && Boolean(mainBranch?.git_branch))

  return (
    <div className="flex items-end gap-2">
      <ReviewWithAI
        currentBranch={currentBranch}
        mainBranch={mainBranch}
        parentProjectRef={parentProjectRef}
        diffContent={diffContent}
        disabled={!currentBranch || !mainBranch || isCombinedDiffLoading}
      />
      {isMergeDisabled ? (
        <ButtonTooltip
          tooltip={{
            content: {
              side: 'bottom',
              text: !canMerge
                ? 'You need additional permissions to merge branches'
                : !combinedHasChanges
                  ? 'No changes to merge'
                  : isWorkflowRunning
                    ? 'Workflow is currently running'
                    : !!ghConnection && Boolean(mainBranch?.git_branch)
                      ? 'Deploy to production from GitHub is enabled'
                      : 'Unable to merge at this time',
            },
          }}
          variant="primary"
          loading={isSubmitting}
          disabled={isMergeDisabled}
          onClick={onSelectMerge}
          icon={<GitMergeIcon size={16} strokeWidth={1.5} className="text-primary" />}
        >
          Merge branch
        </ButtonTooltip>
      ) : (
        <Button
          variant="primary"
          loading={isSubmitting}
          onClick={onSelectMerge}
          icon={<GitMergeIcon size={16} strokeWidth={1.5} className="text-primary" />}
        >
          Merge branch
        </Button>
      )}

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button loading={isUpdating} className="px-1.5" icon={<MoreVerticalIcon />} />
        </DropdownMenuTrigger>
        <DropdownMenuContent side="bottom" align="end" className="w-52">
          <DropdownMenuItem
            className="gap-x-2"
            disabled={updateBranchGrant.status !== 'granted'}
            onClick={() => {
              if (!parentProjectRef || updateBranchGrant.status !== 'granted') return
              updateBranch(
                {
                  grant: updateBranchGrant.grant,
                  branchRef: ref,
                  projectRef: parentProjectRef,
                  requestReview: false,
                },
                {
                  onSuccess: () => {
                    toast.success('Successfully closed merge request')
                    void navigateToUrl(navigate, `/project/${project?.ref}/branches?tab=prs`)
                    track('branch_close_merge_request_button_clicked', undefined, {
                      project: parentProjectRef,
                    })
                  },
                }
              )
            }}
          >
            Close this merge request
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}
