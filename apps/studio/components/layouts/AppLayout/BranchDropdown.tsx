import { useQuery } from '@tanstack/react-query'
import { useParams } from 'common'
import { useState } from 'react'
import { ShimmeringLoader } from 'ui-patterns/ShimmeringLoader'

import {
  AppLayoutDropdownError,
  AppLayoutDropdownTriggerButton,
  AppLayoutDropdownWithPopover,
} from './AppLayoutDropdown'
import { BranchBadge } from './BranchBadge'
import { BranchDropdownCommandContent } from './BranchDropdownCommandContent'
import { useEmbeddedCloseHandler } from './useEmbeddedCloseHandler'
import { NoticeBadge } from '@/components/interfaces/Notices/NoticeBadge'
import { useStatusNotices } from '@/components/interfaces/Notices/useStatusNotices'
import { DynamicLink } from '@/components/ui/DynamicLink'
import { branchesQueryOptions } from '@/data/branches/branches-query'
import type { Branch } from '@/data/branches/branches-query'
import { useSelectedProjectQuery } from '@/hooks/misc/useSelectedProject'
import { useGrant } from '@/lib/grants'
import { useAppStateSnapshot } from '@/state/app-state'

interface BranchDropdownProps {
  embedded?: boolean
  className?: string
  onClose?: () => void
}

export const BranchDropdown = ({
  embedded = false,
  className,
  onClose,
}: BranchDropdownProps = {}) => {
  const { ref } = useParams()
  const snap = useAppStateSnapshot()
  const { data: projectDetails } = useSelectedProjectQuery()

  const notices = useStatusNotices()
  const [open, setOpen] = useState(false)
  const close = useEmbeddedCloseHandler(embedded, onClose, setOpen)

  const projectRef = projectDetails?.parent_project_ref || ref

  const branchesGrant = useGrant('GET /v1/projects/{ref}/branches', { projectRef })
  const {
    data: branches,
    isPending: isPendingBranches,
    isError: isBranchesError,
    isSuccess: isBranchesSuccess,
  } = useQuery(
    branchesQueryOptions(
      { projectRef, grant: branchesGrant.grant },
      { enabled: Boolean(projectDetails) }
    )
  )

  const isDenied = branchesGrant.status === 'denied' && Boolean(projectDetails)
  const isLoading =
    branchesGrant.status === 'loading' ||
    (branchesGrant.status === 'granted' && isPendingBranches) ||
    (branchesGrant.status === 'denied' && !projectDetails)
  const isError = isBranchesError || branchesGrant.status === 'error'
  const isSuccess = isBranchesSuccess || isDenied

  const isBranchingEnabled = projectDetails?.is_branch_enabled === true
  const selectedBranch = branches?.find((branch) => branch.project_ref === ref)

  const defaultMainBranch = {
    id: 'main',
    name: 'main',
    project_ref: projectRef ?? ref ?? '',
    is_default: true,
  } as unknown as Branch

  const mainBranch = branches?.find((branch) => branch.is_default)
  const restOfBranches = branches
    ?.filter((branch) => !branch.is_default)
    ?.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())

  const sortedBranches =
    branches && branches.length > 0
      ? mainBranch
        ? [mainBranch].concat(restOfBranches ?? [])
        : (restOfBranches ?? [])
      : [defaultMainBranch]
  const branchList = isBranchingEnabled ? (sortedBranches ?? []) : [defaultMainBranch]

  const commandContent = (
    <BranchDropdownCommandContent
      embedded={embedded}
      className={className}
      branchList={branchList}
      selectedBranch={selectedBranch}
      branchesCount={branches?.length ?? 0}
      isBranchingEnabled={isBranchingEnabled}
      projectRef={ref}
      onClose={close}
      onCreateBranch={() => snap.setShowCreateBranchModal(true)}
    />
  )

  if (isLoading || isError)
    return (
      <div className="flex items-center gap-2">
        {isLoading ? (
          <ShimmeringLoader className="w-full p-2 md:w-[90px]" />
        ) : (
          <AppLayoutDropdownError message="Failed to load branches" />
        )}
        {notices.length > 0 && !embedded ? (
          <NoticeBadge notices={notices} label="System status" />
        ) : null}
      </div>
    )

  if (!isSuccess) return null

  if (embedded) return commandContent

  const badge = <BranchBadge branch={selectedBranch} isBranchingEnabled={isBranchingEnabled} />

  return (
    <AppLayoutDropdownWithPopover
      linkHref={`/project/${ref}`}
      linkContent={
        <>
          <span
            title={isBranchingEnabled ? selectedBranch?.name : 'main'}
            className="text-sm text-foreground max-w-32 lg:max-w-64 truncate"
          >
            {isBranchingEnabled ? selectedBranch?.name : 'main'}
          </span>
          {notices.length === 0 ? badge : null}
        </>
      }
      trailingContent={
        notices.length > 0 ? (
          <NoticeBadge notices={notices} label="System status" className="ml-2">
            <DynamicLink href={`/project/${ref}`}>{badge}</DynamicLink>
          </NoticeBadge>
        ) : undefined
      }
      linkClassName="flex items-center gap-2 shrink-0"
      commandContent={commandContent}
      open={open}
      onOpenChange={setOpen}
      triggerButton={<AppLayoutDropdownTriggerButton aria-label="Show project branches" />}
    />
  )
}
