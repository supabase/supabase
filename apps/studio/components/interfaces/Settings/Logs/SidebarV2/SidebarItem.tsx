import { MoreHorizontalIcon } from 'lucide-react'
import { type MouseEventHandler } from 'react'
import { Button, cn, DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from 'ui'

import { DynamicLink } from '@/components/ui/DynamicLink'

type Props = {
  label: string
  icon?: React.ReactNode
  dropdownItems?: React.ReactNode
  href: string
  isActive: boolean
  onClick?: MouseEventHandler<HTMLAnchorElement>
}
export function LogsSidebarItem({ label, icon, dropdownItems, href, isActive, onClick }: Props) {
  return (
    <div
      className={cn(
        {
          'bg-foreground-lighter/10': isActive,
        },
        'relative flex [&:has([data-state=open])]:bg-foreground-lighter/10 [&:has([data-state=open])]:text-foreground hover:text-foreground hover:bg-foreground-lighter/10 transition-all text-foreground-light group'
      )}
    >
      <DynamicLink
        onClick={onClick}
        href={href}
        className={'h-7 flex-1 text-sm px-4 flex items-center gap-2 truncate'}
      >
        {icon && <span>{icon}</span>}
        <span className="truncate">{label}</span>
      </DynamicLink>
      {dropdownItems && (
        <DropdownMenu>
          <DropdownMenuTrigger
            asChild
            onClick={(e) => {
              // Prevents clicking the dropdown from also clicking the parent link and navigating to it
              e.preventDefault()
            }}
          >
            <Button
              variant="text"
              title="Actions"
              className="space-x-0 h-7 px-1.5 opacity-0 group-hover:opacity-100 bg-transparent! data-open:opacity-100"
              icon={<MoreHorizontalIcon size={14} />}
            >
              <div className="sr-only">Actions</div>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-48" align="end">
            {dropdownItems}
          </DropdownMenuContent>
        </DropdownMenu>
      )}
    </div>
  )
}
