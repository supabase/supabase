import { ChevronsUpDownIcon, GitBranchIcon } from 'lucide-react'
import { forwardRef } from 'react'
import { cn, SidebarMenuButton } from 'ui'

export interface MobileProjectSwitcherTriggerProps {
  displayProjectName: string
  selectedOrgInitial: string
  isBranch: boolean
  isProductionBranch: boolean
  branchDisplayName: string
  onGoToOrganization: () => void
  onClick?: () => void
}

export const MobileProjectSwitcherTrigger = forwardRef<
  HTMLButtonElement,
  MobileProjectSwitcherTriggerProps
>(
  (
    {
      displayProjectName,
      selectedOrgInitial,
      isBranch,
      branchDisplayName,
      onClick,
    }: MobileProjectSwitcherTriggerProps,
    ref
  ) => {
    return (
      <SidebarMenuButton
        size="lg"
        className="group py-1 gap-1.5 w-full flex h-auto text-left data-open:bg-sidebar-accent data-open:text-sidebar-accent-foreground touch-manipulation gap-x-3"
        onClick={onClick}
        ref={ref}
      >
        <div className="relative flex h-8 aspect-square shrink-0 items-center bg-background-muted group-hover:border-stronger justify-center rounded-sm border border-strong text-xs">
          {selectedOrgInitial}
        </div>
        <div className="text-left grow min-w-0">
          <div className="w-full truncate text-foreground leading-tight max-w-[250px]">
            {displayProjectName}
          </div>
          <div
            className={cn(
              'flex items-center gap-0.5',
              isBranch ? 'text-foreground-lighter' : 'text-foreground'
            )}
          >
            <GitBranchIcon className="shrink-0 size-3" strokeWidth={1.5} />
            <span className="truncate min-w-0 leading-tight text-xs">{branchDisplayName}</span>
          </div>
        </div>

        <ChevronsUpDownIcon
          strokeWidth={1.5}
          className="ml-auto text-foreground-lighter w-4! h-4! md:hidden md:group-hover:flex"
        />
      </SidebarMenuButton>
    )
  }
)

MobileProjectSwitcherTrigger.displayName = 'MobileProjectSwitcherTrigger'
