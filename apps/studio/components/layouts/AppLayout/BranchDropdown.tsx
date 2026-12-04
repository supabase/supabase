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
import { useProjectBranches } from './useProjectBranches'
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
  const {
    isLoading,
    isError,
    isSuccess,
    isBranchingEnabled,
    branchList,
    selectedBranch,
    branchesCount,
  } = useProjectBranches()

  const [open, setOpen] = useState(false)
  const close = useEmbeddedCloseHandler(embedded, onClose, setOpen)

  const commandContent = (
    <BranchDropdownCommandContent
      embedded={embedded}
      className={className}
      branchList={branchList}
      selectedBranch={selectedBranch}
      branchesCount={branchesCount}
      isBranchingEnabled={isBranchingEnabled}
      projectRef={ref}
      onClose={close}
      onCreateBranch={() => snap.setShowCreateBranchModal(true)}
    />
  )

  if (isLoading) return <ShimmeringLoader className="p-2 md:w-[90px]" />

  if (isError) return <AppLayoutDropdownError message="Failed to load branches" />

  if (!isSuccess) return null

  if (embedded) return commandContent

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
          <BranchBadge branch={selectedBranch} isBranchingEnabled={isBranchingEnabled} />
        </>
      }
      linkClassName="flex items-center gap-2 shrink-0"
      commandContent={commandContent}
      open={open}
      onOpenChange={setOpen}
      triggerButton={<AppLayoutDropdownTriggerButton aria-label="Show project branches" />}
    />
  )
}
