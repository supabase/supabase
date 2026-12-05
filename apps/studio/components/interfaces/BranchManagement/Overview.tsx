import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { useParams } from 'common'
import { partition } from 'lodash'
import {
  ClockIcon,
  ExternalLinkIcon,
  InfinityIcon,
  MoreVerticalIcon,
  PencilIcon,
  RedoIcon,
  RefreshCwIcon,
  ShieldIcon,
  Trash2Icon,
} from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from 'ui'
import { ConfirmationModal } from 'ui-patterns/Dialogs/ConfirmationModal'

import { BranchingEmptyState } from './BranchingEmptyState'
import { BranchLoader, BranchManagementSection, BranchRow, BranchRowLoader } from './BranchPanels'
import { EditBranchModal } from './EditBranchModal'
import { PreviewBranchesEmptyState } from './EmptyStates'
import { SwitchToPreviewModal } from './SwitchToPreviewModal'
import { ButtonTooltip } from '@/components/ui/ButtonTooltip'
import { DropdownMenuItemTooltip } from '@/components/ui/DropdownMenuItemTooltip'
import { TextConfirmModal } from '@/components/ui/TextConfirmModalWrapper'
import { useBranchPushMutation } from '@/data/branches/branch-push-mutation'
import { branchQueryOptions } from '@/data/branches/branch-query'
import { useBranchResetMutation } from '@/data/branches/branch-reset-mutation'
import { useBranchRestoreMutation } from '@/data/branches/branch-restore-mutation'
import { useBranchUpdateMutation } from '@/data/branches/branch-update-mutation'
import type { Branch } from '@/data/branches/branches-query'
import { branchKeys } from '@/data/branches/keys'
import { useBranchGrant } from '@/hooks/branches/useBranchGrant'
import { useCheckEntitlements } from '@/hooks/misc/useCheckEntitlements'
import { useSelectedOrganizationQuery } from '@/hooks/misc/useSelectedOrganization'
import { IS_PLATFORM } from '@/lib/constants'

interface OverviewProps {
  isGithubConnected: boolean
  isLoading: boolean
  isSuccess: boolean
  repo: string
  mainBranch: Branch
  previewBranches: Branch[]
  onSelectCreateBranch: () => void
  onSelectDeleteBranch: (branch: Branch) => void
  generateCreatePullRequestURL: (branchName?: string) => string
}

export const Overview = ({
  isGithubConnected,
  isLoading,
  isSuccess,
  repo,
  mainBranch,
  previewBranches,
  onSelectCreateBranch,
  onSelectDeleteBranch,
  generateCreatePullRequestURL,
}: OverviewProps) => {
  const [scheduledForDeletionBranches, aliveBranches] = partition(
    previewBranches,
    (branch) => branch.deletion_scheduled_at !== undefined
  )
  const [persistentBranches, ephemeralBranches] = partition(
    aliveBranches,
    (branch) => branch.persistent
  )
  const { ref: projectRef } = useParams()
  const { data: selectedOrg } = useSelectedOrganizationQuery()

  const { hasAccess: hasAccessToPersistentBranching, isLoading: isLoadingEntitlement } =
    useCheckEntitlements('branching_persistent')

  const showEmptyState = isSuccess && previewBranches.length === 0

  return (
    <>
      <BranchManagementSection header="Production branch">
        {isLoading && <BranchRowLoader />}
        {isSuccess && mainBranch !== undefined && (
          <BranchRow
            branch={mainBranch}
            isGithubConnected={isGithubConnected}
            label={
              <div className="flex items-center gap-x-2">
                <ShieldIcon size={14} strokeWidth={1.5} className="text-warning" />
                {mainBranch.name}
              </div>
            }
            repo={repo}
            rowActions={<MainBranchActions branch={mainBranch} repo={repo} />}
          />
        )}
        {isSuccess && mainBranch === undefined && (
          <div className="w-full flex items-center justify-between px-4 py-2.5 hover:bg-surface-100">
            <Link
              to="/project/$ref"
              params={{ ref: projectRef ?? '_' }}
              className="text-foreground block w-full"
            >
              <div className="flex items-center gap-x-3">
                <ShieldIcon size={14} strokeWidth={1.5} className="text-warning" />
                main
              </div>
            </Link>
          </div>
        )}
      </BranchManagementSection>

      {showEmptyState ? (
        <BranchingEmptyState isGithubConnected={isGithubConnected} />
      ) : (
        <>
          {/* Persistent Branches Section */}
          <BranchManagementSection header="Persistent branches">
            {(isLoading || isLoadingEntitlement) && <BranchLoader />}
            {isSuccess &&
              !isLoadingEntitlement &&
              !hasAccessToPersistentBranching &&
              IS_PLATFORM &&
              persistentBranches.length === 0 && (
                <div className="px-6 py-10 flex items-center justify-between">
                  <div className="flex flex-col gap-0.5">
                    <p className="text-sm">Upgrade to unlock persistent branches</p>
                    <p className="text-sm text-foreground-lighter text-balance">
                      Persistent branches are long-lived, cannot be reset, and are ideal for staging
                      environments.
                    </p>
                  </div>
                  <Button variant="primary" asChild>
                    <Link
                      to="/org/$slug/billing"
                      params={{ slug: selectedOrg?.slug ?? '_' }}
                      search={{ panel: 'subscriptionPlan' }}
                    >
                      Upgrade
                    </Link>
                  </Button>
                </div>
              )}
            {isSuccess &&
              !isLoadingEntitlement &&
              hasAccessToPersistentBranching &&
              persistentBranches.length === 0 && (
                <div className="flex items-center flex-col gap-0.5 justify-center w-full py-10">
                  <p>No persistent branches</p>
                  <p className="text-foreground-lighter text-center text-balance">
                    Persistent branches are long-lived, cannot be reset, and are ideal for staging
                    environments.
                  </p>
                </div>
              )}
            {isSuccess &&
              !isLoadingEntitlement &&
              persistentBranches.map((branch) => {
                return (
                  <BranchRow
                    isGithubConnected={isGithubConnected}
                    key={branch.id}
                    repo={repo}
                    branch={branch}
                    rowActions={
                      <PreviewBranchActions
                        branch={branch}
                        repo={repo}
                        onSelectDeleteBranch={() => onSelectDeleteBranch(branch)}
                        generateCreatePullRequestURL={generateCreatePullRequestURL}
                      />
                    }
                  />
                )
              })}
          </BranchManagementSection>

          {/* Ephemeral/Preview Branches Section */}
          <BranchManagementSection header="Preview branches">
            {isLoading && <BranchLoader />}
            {isSuccess && ephemeralBranches.length === 0 && (
              <PreviewBranchesEmptyState onSelectCreateBranch={onSelectCreateBranch} />
            )}
            {isSuccess &&
              ephemeralBranches.map((branch) => {
                return (
                  <BranchRow
                    isGithubConnected={isGithubConnected}
                    key={branch.id}
                    repo={repo}
                    branch={branch}
                    rowActions={
                      <PreviewBranchActions
                        branch={branch}
                        repo={repo}
                        onSelectDeleteBranch={() => onSelectDeleteBranch(branch)}
                        generateCreatePullRequestURL={generateCreatePullRequestURL}
                      />
                    }
                  />
                )
              })}
          </BranchManagementSection>

          {/* Scheduled for deletion branches section */}
          <BranchManagementSection header="Scheduled for deletion branches">
            {isLoading && <BranchLoader />}
            {isSuccess && scheduledForDeletionBranches.length === 0 && (
              <div className="flex items-center flex-col gap-0.5 justify-center w-full py-10">
                <p className="text-foreground-lighter">No branches scheduled for deletion</p>
              </div>
            )}
            {isSuccess &&
              scheduledForDeletionBranches.map((branch) => {
                return (
                  <BranchRow
                    isGithubConnected={isGithubConnected}
                    key={branch.id}
                    repo={repo}
                    branch={branch}
                    rowActions={
                      <PreviewBranchActions
                        branch={branch}
                        repo={repo}
                        // If a scheduled for deletion branch is deleted, we force the deletion
                        onSelectDeleteBranch={() => onSelectDeleteBranch(branch)}
                        generateCreatePullRequestURL={generateCreatePullRequestURL}
                      />
                    }
                  />
                )
              })}
          </BranchManagementSection>
        </>
      )}
    </>
  )
}

// Row actions for preview branches (non-main)
const PreviewBranchActions = ({
  branch,
  onSelectDeleteBranch,
  generateCreatePullRequestURL,
}: {
  branch: Branch
  repo: string
  onSelectDeleteBranch: () => void
  generateCreatePullRequestURL: (branchName?: string) => string
}) => {
  const queryClient = useQueryClient()
  const { project_ref: branchRef, parent_project_ref: projectRef } = branch

  const branchGrant = useBranchGrant('GET /v1/branches/{branch_id_or_ref}', {
    projectRef,
    isDefault: branch.is_default,
  })
  const updateBranchGrant = useBranchGrant('PATCH /v1/branches/{branch_id_or_ref}', {
    projectRef,
    isDefault: branch.is_default,
  })
  const pushBranchGrant = useBranchGrant('POST /v1/branches/{branch_id_or_ref}/push', {
    projectRef,
