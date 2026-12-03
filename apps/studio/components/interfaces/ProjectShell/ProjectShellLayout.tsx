import { PlusIcon } from 'lucide-react'
import { forwardRef, type ComponentProps, type ReactNode } from 'react'
import { Button, cn } from 'ui'

import { SidebarBreadcrumb } from '@/components/layouts/Navigation/SidebarBreadcrumb'
import { ProjectLayoutWithAuth } from '@/components/layouts/ProjectLayout'
import { ButtonTooltip } from '@/components/ui/ButtonTooltip'

/**
 * The shape every page of a lightweight project shares: what there is, listed in the product menu
 * the way the Explorer lists it, and the one that's open beside it. Data, Files, Users and Logs
 * differ only in the list and what an item opens.
 */
export const ProjectShellLayout = ({
  product,
  action,
  sidebar,
  children,
}: {
  product: string
  /** The header's create action, as the Explorer has for notebooks and chats */
  action?: ReactNode
  /** An `ExplorerNavPanel`, so every page's list looks and searches the same */
  sidebar: ReactNode
  children: ReactNode
}) => (
  <ProjectLayoutWithAuth
    product={product}
    browserTitle={{ section: product }}
    productMenuHeader={
      <SidebarBreadcrumb aria-label={`${product} navigation`} label={product} action={action} />
    }
    productMenu={<div className="relative h-full overflow-hidden">{sidebar}</div>}
  >
    {children}
  </ProjectLayoutWithAuth>
)

/** What the content area shows before anything in the list is opened */
export const NothingOpen = ({ icon, children }: { icon: ReactNode; children: ReactNode }) => (
  <div className="flex h-full flex-col items-center justify-center gap-2 p-6 text-center">
    <span className="text-foreground-muted">{icon}</span>
    <p className="text-sm text-foreground-lighter">{children}</p>
  </div>
)

export const ListEmpty = ({ children }: { children: ReactNode }) => (
  <p className="px-2 py-1 text-xs text-foreground-lighter">{children}</p>
)

const ADD_BUTTON_CLASSNAME = 'size-7 shrink-0 px-0'

/** The header's + button, styled as the Explorer's New notebook and New chat */
export const ProjectShellAddButton = ({
  label,
  disabledReason,
  onClick,
}: {
  label: string
  /** Why it can't be used, such as missing permissions. Disables the button when given. */
  disabledReason?: string
  onClick: () => void
}) => (
  <ButtonTooltip
    size="tiny"
    variant="outline"
    aria-label={label}
    className={ADD_BUTTON_CLASSNAME}
    icon={<PlusIcon />}
    disabled={disabledReason !== undefined}
    tooltip={{ content: { side: 'bottom', text: disabledReason ?? label } }}
    onClick={onClick}
  />
)

/** The same + button as a menu trigger, for actions with more than one option */
export const ProjectShellAddMenuTrigger = forwardRef<
  HTMLButtonElement,
  Omit<ComponentProps<typeof Button>, 'icon' | 'size' | 'variant'> & { label: string }
>(({ label, className, ...props }, ref) => (
  <Button
    ref={ref}
    size="tiny"
    variant="outline"
    aria-label={label}
    title={label}
    className={cn(ADD_BUTTON_CLASSNAME, className)}
    icon={<PlusIcon />}
    {...props}
  />
))
ProjectShellAddMenuTrigger.displayName = 'ProjectShellAddMenuTrigger'
