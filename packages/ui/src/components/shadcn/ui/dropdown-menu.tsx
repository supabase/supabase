'use client'

import * as MenuPrimitive from '@ui-sdk/react/menu'
import { Check, ChevronRight, Circle } from 'lucide-react'
import * as React from 'react'

import { useModalContainer } from '../../../lib/modal-container'
import { cn } from '../../../lib/utils/cn'

/*
 * Built on ui-sdk's Menu, keeping the API Studio already uses: `asChild` on the trigger and items,
 * `onSelect` on items, and checkbox and radio items that work without a `value`. Menus render in
 * place on the top layer, so there's nothing to portal.
 */

type MenuProps = React.ComponentProps<typeof MenuPrimitive.Menu>

const DropdownMenu = ({
  modal = false,
  onOpenChange,
  ...props
}: Omit<MenuProps, 'onOpenChange'> & {
  // Method syntax, as Radix declared it, so handlers that only take `open` still fit.
  onOpenChange?(open: boolean): void
}) => {
  const isBesideChat = useModalContainer() !== null
  return (
    <MenuPrimitive.Menu
      // Beside the chat, menus never trap focus or make the rest of the page inert.
      modal={isBesideChat ? false : modal}
      onOpenChange={onOpenChange ? (open) => onOpenChange(open) : undefined}
      {...props}
    />
  )
}

/** Renders the only child as the part, with the part's props, like Radix's `asChild`. */
function asChildProps(asChild: boolean | undefined, children: React.ReactNode) {
  return asChild && React.isValidElement(children)
    ? { render: children as React.ReactElement, children: undefined }
    : { children }
}

type TriggerProps = Omit<
  React.ComponentProps<typeof MenuPrimitive.MenuTrigger>,
  'render' | 'children'
> & {
  asChild?: boolean
  children?: React.ReactNode
}

const DropdownMenuTrigger = ({ asChild, children, ...props }: TriggerProps) => (
  <MenuPrimitive.MenuTrigger {...props} {...asChildProps(asChild, children)} />
)

const DropdownMenuGroup = MenuPrimitive.MenuGroup as (
  props: React.ComponentProps<typeof MenuPrimitive.MenuGroup>
) => React.JSX.Element

// Menus render in place, so the portal only passes its children through.
const DropdownMenuPortal = ({ children }: { children?: React.ReactNode; container?: unknown }) => (
  <>{children}</>
)

const DropdownMenuSub = (props: React.ComponentProps<typeof MenuPrimitive.MenuSub>) => (
  <MenuPrimitive.MenuSub {...props} />
)

const DropdownMenuRadioGroup = ({
  value,
  onValueChange,
  ...props
}: Omit<React.ComponentProps<typeof MenuPrimitive.MenuRadioGroup>, 'value' | 'onValueChange'> & {
  value?: string
  onValueChange?(value: string): void
}) => (
  <MenuPrimitive.MenuRadioGroup
    value={value === undefined ? undefined : value === '' ? null : value}
    onValueChange={onValueChange ? (next: unknown) => onValueChange(String(next)) : undefined}
    {...props}
  />
)

const itemClasses =
  'relative flex cursor-default select-none items-center rounded-item text-xs outline-hidden transition-colors data-[highlighted]:bg-overlay-hover data-[highlighted]:text-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50'

const DropdownMenuSubTrigger = ({
  className,
  inset,
  children,
  ...props
}: Omit<React.ComponentProps<typeof MenuPrimitive.MenuSubTrigger>, 'children'> & {
  inset?: boolean
  children?: React.ReactNode
}) => (
  <MenuPrimitive.MenuSubTrigger
    className={cn(
      itemClasses,
      'pl-2 pr-1 py-1.5 data-[open]:bg-overlay-hover',
      inset && 'pl-8',
      className
    )}
    {...props}
  >
    {children}
    <ChevronRight className="ml-auto! shrink-0 text-foreground-lighter" size={12} />
  </MenuPrimitive.MenuSubTrigger>
)

const contentClasses =
  'z-50 min-w-32 overflow-y-auto overflow-x-hidden rounded-md bg-overlay floating-surface-shadow-md p-1 text-foreground-light max-h-(--available-height) data-open:animate-in data-closed:animate-out data-closed:fade-out-0 data-open:fade-in-0 data-closed:zoom-out-95 data-open:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2'

// Radix positioning and focus props that ui-sdk handles on its own, accepted so callers keep working.
type RadixOnlyContentProps = {
  avoidCollisions?: boolean
  hideWhenDetached?: boolean
  sticky?: 'partial' | 'always'
  loop?: boolean
  forceMount?: true
  onCloseAutoFocus?: (event: Event) => void
  onEscapeKeyDown?: (event: KeyboardEvent) => void
  onPointerDownOutside?: (event: Event) => void
  onInteractOutside?: (event: Event) => void
  onFocusOutside?: (event: Event) => void
}

function withoutRadixOnly<T extends RadixOnlyContentProps>(props: T) {
  const {
    avoidCollisions: _avoidCollisions,
    hideWhenDetached: _hideWhenDetached,
    sticky: _sticky,
    loop: _loop,
    forceMount: _forceMount,
    onCloseAutoFocus: _onCloseAutoFocus,
    onEscapeKeyDown: _onEscapeKeyDown,
    onPointerDownOutside: _onPointerDownOutside,
    onInteractOutside: _onInteractOutside,
    onFocusOutside: _onFocusOutside,
    ...rest
  } = props
  return rest
}

const DropdownMenuSubContent = ({
  className,
  ...props
}: React.ComponentProps<typeof MenuPrimitive.MenuSubContent> & RadixOnlyContentProps) => (
  <MenuPrimitive.MenuSubContent
    className={cn(contentClasses, className)}
    {...withoutRadixOnly(props)}
  />
)

const DropdownMenuContent = ({
  className,
  sideOffset = 4,
  ...props
}: React.ComponentProps<typeof MenuPrimitive.MenuContent> & RadixOnlyContentProps) => (
  <MenuPrimitive.MenuContent
    sideOffset={sideOffset}
    className={cn(contentClasses, 'w-64', className)}
    {...withoutRadixOnly(props)}
  />
)

type ItemProps = Omit<
  React.ComponentProps<typeof MenuPrimitive.MenuItem>,
  'render' | 'children'
> & {
  inset?: boolean
  asChild?: boolean
  children?: React.ReactNode
}

const DropdownMenuItem = ({ className, inset, asChild, children, ...props }: ItemProps) => (
  <MenuPrimitive.MenuItem
    className={cn(itemClasses, 'px-2 py-1.5', inset && 'pl-8', className)}
    {...props}
    {...asChildProps(asChild, children)}
  />
)

type DropdownMenuCheckboxItemProps = Omit<
  React.ComponentProps<typeof MenuPrimitive.MenuCheckboxItem>,
  'value' | 'checked' | 'onCheckedChange' | 'children'
> & {
  children?: React.ReactNode
  value?: string
  checked?: boolean | 'indeterminate'
  onCheckedChange?(checked: boolean): void
  /** Runs on toggle. Studio passes it to keep the menu open, so an item with it stays open. */
  onSelect?(event: Event): void
}

const DropdownMenuCheckboxItem = ({
  className,
  children,
  checked,
  value,
  onCheckedChange,
  onSelect,
  closeOnSelect,
  ...props
}: DropdownMenuCheckboxItemProps) => {
  // ui-sdk names each checkbox item; Studio's items are each controlled on their own.
  const fallbackValue = React.useId()
  return (
    <MenuPrimitive.MenuCheckboxItem
      className={cn(itemClasses, 'py-1.5 pl-8 pr-2', className)}
      value={value ?? fallbackValue}
      checked={checked === undefined ? undefined : checked === true}
      // Radix closed the menu on select unless `onSelect` prevented it; ui-sdk keeps it open.
      closeOnSelect={closeOnSelect ?? !onSelect}
      onCheckedChange={(next) => {
        onSelect?.(new Event('select', { cancelable: true }))
        onCheckedChange?.(next)
      }}
      {...props}
    >
      <span className="absolute left-2 flex h-3.5 w-3.5 items-center justify-center">
        <MenuPrimitive.MenuItemIndicator>
          <Check className="h-4 w-4" />
        </MenuPrimitive.MenuItemIndicator>
      </span>
      {children}
    </MenuPrimitive.MenuCheckboxItem>
  )
}

const DropdownMenuRadioItem = ({
  className,
  children,
  // Radix closed the menu on select; ui-sdk keeps it open unless told otherwise.
  closeOnSelect = true,
  ...props
}: Omit<React.ComponentProps<typeof MenuPrimitive.MenuRadioItem>, 'children'> & {
  children?: React.ReactNode
}) => (
  <MenuPrimitive.MenuRadioItem
    className={cn(itemClasses, 'py-1.5 pl-8 pr-2', className)}
    closeOnSelect={closeOnSelect}
    {...props}
  >
    <span className="absolute left-2 flex h-3.5 w-3.5 items-center justify-center">
      <MenuPrimitive.MenuItemIndicator>
        <Circle className="h-2 w-2 fill-current" />
      </MenuPrimitive.MenuItemIndicator>
    </span>
    {children}
  </MenuPrimitive.MenuRadioItem>
)

// A heading inside the menu. It isn't an item, so it stays a plain element.
const DropdownMenuLabel = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement> & { inset?: boolean; asChild?: boolean }
>(({ className, inset, asChild: _asChild, ...props }, ref) => (
  <div
    ref={ref}
    className={cn('px-2 py-1.5 text-xs text-foreground-lighter', inset && 'pl-8', className)}
    {...props}
  />
))
DropdownMenuLabel.displayName = 'DropdownMenuLabel'

const DropdownMenuSeparator = ({
  className,
  ...props
}: React.ComponentProps<typeof MenuPrimitive.MenuSeparator>) => (
  <MenuPrimitive.MenuSeparator
    className={cn('-mx-1 my-1 h-px bg-border-overlay', className)}
    {...props}
  />
)

const DropdownMenuShortcut = ({ className, ...props }: React.HTMLAttributes<HTMLSpanElement>) => {
  return <span className={cn('ml-auto text-xs tracking-widest opacity-60', className)} {...props} />
}
DropdownMenuShortcut.displayName = 'DropdownMenuShortcut'

type DropdownMenuTriggerProps = TriggerProps

export {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuPortal,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
  type DropdownMenuCheckboxItemProps,
  type DropdownMenuTriggerProps,
}
