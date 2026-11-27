import { Link } from '@tanstack/react-router'
import { AlertCircleIcon, ChevronsUpDownIcon } from 'lucide-react'
import { forwardRef, type ReactNode } from 'react'
import { Button, cn, Popover, PopoverContent, PopoverTrigger } from 'ui'

import { splitInternalUrl } from '@/lib/internal-url'

interface AppLayoutDropdownErrorProps {
  message: string
}

export function AppLayoutDropdownError({ message }: AppLayoutDropdownErrorProps) {
  return (
    <div className="flex items-center space-x-2 text-amber-900">
      <AlertCircleIcon size={16} strokeWidth={1.5} />
      <p className="text-sm">{message}</p>
    </div>
  )
}

interface AppLayoutDropdownTriggerButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  className?: string
}

export const AppLayoutDropdownTriggerButton = forwardRef<
  HTMLButtonElement,
  AppLayoutDropdownTriggerButtonProps
>(({ className, ...props }, ref) => (
  <Button
    ref={ref}
    size="tiny"
    className={cn('px-1.5 py-4 [&_svg]:w-5 [&_svg]:h-5 ml-1', className)}
    iconRight={<ChevronsUpDownIcon strokeWidth={1.5} />}
    {...props}
    variant="text"
  />
))
AppLayoutDropdownTriggerButton.displayName = 'AppLayoutDropdownTriggerButton'

export interface AppLayoutDropdownWithPopoverProps {
  linkHref: string
  linkContent: ReactNode
  linkClassName?: string
  /**
   * Optional content rendered as a sibling of (i.e. outside) the navigation link. Use this
   * for interactive elements that need their own link/handler, since nesting them inside
   * `linkContent` would render an `<a>` within an `<a>` (invalid markup).
   */
  trailingContent?: ReactNode
  commandContent: ReactNode
  open: boolean
  onOpenChange: (open: boolean) => void
  triggerButton?: ReactNode
}

export function AppLayoutDropdownWithPopover({
  linkHref,
  linkContent,
  linkClassName = 'flex items-center gap-2 shrink-0 text-sm',
  trailingContent,
  commandContent,
  open,
  onOpenChange,
  triggerButton,
}: AppLayoutDropdownWithPopoverProps) {
  return (
    <Popover open={open} onOpenChange={onOpenChange} modal={false}>
      <div className="flex items-center shrink-0">
        <Link {...splitInternalUrl(linkHref)} className={linkClassName}>
          {linkContent}
        </Link>
        {trailingContent}
        <PopoverTrigger asChild>{triggerButton}</PopoverTrigger>
      </div>
      <PopoverContent className="p-0" side="bottom" align="start">
        {commandContent}
      </PopoverContent>
    </Popover>
  )
}
