import { useParams } from 'common'
import { ChevronDownIcon, GitBranchIcon } from 'lucide-react'
import { useState } from 'react'
import {
  cn,
  Popover,
  PopoverContent,
  PopoverTrigger,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from 'ui'

import { BranchDropdownCommandContent } from './BranchDropdownCommandContent'
import { useProjectBranches } from './useProjectBranches'
import { ConnectNavButton } from '@/components/interfaces/ConnectButton/ConnectNavButton'
import { ICON_STROKE_WIDTH } from '@/components/interfaces/Sidebar'
import { IS_PLATFORM } from '@/lib/constants'
import { useAppStateSnapshot } from '@/state/app-state'

/**
 * The branch the user is on, at the top of the project sidebar, with Connect beside it.
 * Everything below it in the sidebar belongs to this branch.
 *
 * Both are sidebar menu buttons with the default button's surface, so they share the nav
 * items' size and icon column, and the collapsed sidebar shows the branch as an icon like
 * any other item.
 */
export const BranchNav = () => {
  const { ref } = useParams()
  const { setShowCreateBranchModal } = useAppStateSnapshot()
  const { isLoading, isBranchingEnabled, branchList, selectedBranch, branchesCount } =
    useProjectBranches()
  const [isOpen, setIsOpen] = useState(false)
  const { state } = useSidebar()
  const isExpanded = state === 'expanded'

  const branchName = isBranchingEnabled ? (selectedBranch?.name ?? 'main') : 'main'

  return (
    <SidebarMenu className="flex-row items-center gap-1.5">
      <SidebarMenuItem className="min-w-0 flex-1">
        <Popover open={isOpen} onOpenChange={setIsOpen} modal={false}>
          <PopoverTrigger asChild>
            <SidebarMenuButton
              // Collapsed, it is a plain icon like the nav items. Expanded, it takes the
              // default button's surface, which eases in as the sidebar opens.
              className={cn(
                'text-sm text-foreground transition-all',
                isExpanded && 'control-surface-shadows raised-control-surface'
              )}
              isLoading={isLoading}
              // Self-hosted projects have a single branch, so there is nothing to switch to.
              disabled={isLoading || !IS_PLATFORM}
              aria-label={`Branch: ${branchName}`}
            >
              {/* A smaller glyph, centered in the column the nav icons sit in. */}
              <span className="flex size-5 shrink-0 items-center justify-center">
                <GitBranchIcon size={16} strokeWidth={ICON_STROKE_WIDTH} />
              </span>
              <span className="min-w-0 flex-1 truncate" title={branchName}>
                {branchName}
              </span>
              <span className="shrink-0 text-foreground-lighter">
                <ChevronDownIcon size={14} strokeWidth={ICON_STROKE_WIDTH} />
              </span>
            </SidebarMenuButton>
          </PopoverTrigger>
          <PopoverContent side="bottom" align="start" className="p-0">
            <BranchDropdownCommandContent
              embedded={false}
              branchList={branchList}
              selectedBranch={selectedBranch}
              branchesCount={branchesCount}
              isBranchingEnabled={isBranchingEnabled}
              projectRef={ref}
              onClose={() => setIsOpen(false)}
              onCreateBranch={() => setShowCreateBranchModal(true)}
            />
          </PopoverContent>
        </Popover>
      </SidebarMenuItem>
      {/* The collapsed sidebar only has room for the branch. */}
      <SidebarMenuItem className="group-data-[collapsible=icon]:hidden">
        <ConnectNavButton />
      </SidebarMenuItem>
    </SidebarMenu>
  )
}
