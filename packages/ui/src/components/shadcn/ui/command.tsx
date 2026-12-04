'use client'

import * as CommandPrimitive from '@ui-sdk/react/command'
import { X as RemoveIcon, Search } from 'lucide-react'
import * as React from 'react'

import { cn } from '../../../lib/utils/cn'
import { Dialog, DialogContent } from './dialog'

/*
 * Built on ui-sdk's Command, keeping the cmdk API Studio already uses: the search text on
 * CommandInput, `onSelect(value)` on items, `heading` on groups, `shouldFilter` and cmdk-style
 * `filter` functions on the root. Each part also carries cmdk's attribute, like `cmdk-item`,
 * since styles and code across the apps select on them. As in cmdk, an item's `onSelect`
 * replaces its `onClick`, so callers that pass both don't run their handler twice.
 */

type SearchBinding = {
  value?: string
  onValueChange?: (search: string) => void
}

/** CommandInput hands its search text up to the root, where ui-sdk keeps it. */
const SearchBindingContext = React.createContext<((binding: SearchBinding | null) => void) | null>(
  null
)

type CommandProps = Omit<
  React.ComponentProps<typeof CommandPrimitive.Command>,
  'filter' | 'value' | 'onValueChange'
> & {
  /** Whether typing narrows the list. With `false`, the caller filters the items itself. */
  shouldFilter?: boolean
  /** cmdk's filter: a score for each item, where 0 hides it. */
  filter?: (value: string, search: string, keywords?: string[]) => number
  value?: string
  onValueChange?(value: string): void
  label?: string
}

const Command = React.forwardRef<HTMLDivElement, CommandProps>(
  ({ className, shouldFilter = true, filter, value, onValueChange, label, ...props }, ref) => {
    const [binding, setBinding] = React.useState<SearchBinding | null>(null)
    return (
      <SearchBindingContext.Provider value={setBinding}>
        <CommandPrimitive.Command
          ref={ref}
          cmdk-root=""
          aria-label={label}
          className={cn(
            'flex h-full w-full flex-col overflow-hidden rounded-md bg-overlay text-foreground-light',
            className
          )}
          filter={
            !shouldFilter
              ? false
              : filter
                ? (item, search) => filter(String(item.value), search, item.keywords)
                : undefined
          }
          value={value}
          onValueChange={onValueChange ? (next) => onValueChange(next ?? '') : undefined}
          query={binding?.value}
          onQueryChange={
            binding?.onValueChange ? (next) => binding.onValueChange?.(next) : undefined
          }
          {...props}
        />
      </SearchBindingContext.Provider>
    )
  }
)
Command.displayName = 'Command'

interface CommandDialogProps extends React.ComponentProps<typeof Dialog> {}

const CommandDialog = ({ children, ...props }: CommandDialogProps) => {
  return (
    <Dialog {...props}>
      <DialogContent className="overflow-hidden p-0">
        <Command>{children}</Command>
      </DialogContent>
    </Dialog>
  )
}

type CommandInputProps = Omit<
  React.ComponentProps<typeof CommandPrimitive.CommandInput>,
  'value'
> & {
  value?: string
  onValueChange?: (search: string) => void
  wrapperClassName?: string
  showResetIcon?: boolean
  showSearchIcon?: boolean
  handleReset?: () => void
}

const CommandInput = React.forwardRef<HTMLInputElement, CommandInputProps>(
  (
    {
      className,
      wrapperClassName,
      showResetIcon = false,
      showSearchIcon = true,
      handleReset,
      value,
      onValueChange,
      ...props
    },
    ref
  ) => {
    const setBinding = React.useContext(SearchBindingContext)
    const onValueChangeRef = React.useRef(onValueChange)
    onValueChangeRef.current = onValueChange
    const isControlled = value !== undefined || onValueChange !== undefined

    React.useEffect(() => {
      if (!setBinding || !isControlled) return
      setBinding({ value, onValueChange: (search) => onValueChangeRef.current?.(search) })
    }, [setBinding, isControlled, value])

    React.useEffect(() => () => setBinding?.(null), [setBinding])

    return (
      <div
        className={cn('flex items-center border-b px-3', wrapperClassName)}
        cmdk-input-wrapper=""
      >
        {showSearchIcon && <Search className="h-4 w-4 shrink-0 opacity-50" aria-hidden />}
        <CommandPrimitive.CommandInput
          ref={ref}
          cmdk-input=""
          className={cn(
            'flex h-9 w-full rounded-md bg-transparent py-3 pl-2 text-sm outline-hidden placeholder:text-muted disabled:cursor-not-allowed disabled:opacity-50 border-none focus:ring-0',
            className
          )}
          {...props}
        />
        {showResetIcon && (
          <button
            type="button"
            tabIndex={props.disabled || !value?.length ? -1 : 0}
            disabled={props.disabled || !value?.length}
            onClick={handleReset}
            aria-label="Clear search"
            className={cn(
              'text-foreground-lighter hover:text-foreground-light hover:cursor-pointer transition-all opacity-0 duration-100',
              !!value?.length && 'opacity-100'
            )}
          >
            <RemoveIcon size={14} aria-hidden />
          </button>
        )}
      </div>
    )
  }
)
CommandInput.displayName = 'CommandInput'

export type CommandListProps = Omit<
  React.ComponentProps<typeof CommandPrimitive.CommandList>,
  'children'
> & {
  children?: React.ReactNode
  /** cmdk's accessible name for the list. */
  label?: string
}

const CommandList: React.ForwardRefExoticComponent<
  CommandListProps & React.RefAttributes<HTMLDivElement>
> = React.forwardRef<HTMLDivElement, CommandListProps>(
  ({ className, label, onWheel, onTouchMove, ...props }, ref) => (
    <CommandPrimitive.CommandList
      ref={ref}
      cmdk-list=""
      aria-label={label}
      className={cn('max-h-full overflow-y-auto overflow-x-hidden', className)}
      // A dialog or sheet locks scrolling by cancelling wheel and touch events that land outside
      // it. Keeping both off the document is what lets the list scroll while an overlay is open.
      onWheel={(event) => {
        event.stopPropagation()
        onWheel?.(event)
      }}
      onTouchMove={(event) => {
        event.stopPropagation()
        onTouchMove?.(event)
      }}
      {...props}
    />
  )
)
CommandList.displayName = 'CommandList'

export type CommandEmptyProps = Omit<
  React.ComponentProps<typeof CommandPrimitive.CommandEmpty>,
  'children'
> & {
  children?: React.ReactNode
}

const CommandEmpty: React.ForwardRefExoticComponent<
  CommandEmptyProps & React.RefAttributes<HTMLDivElement>
> = React.forwardRef<HTMLDivElement, CommandEmptyProps>(({ className, ...props }, ref) => (
  <CommandPrimitive.CommandEmpty
    ref={ref}
    cmdk-empty=""
    // ui-sdk keeps this in the page with no content while there are results, so hide it then.
    className={cn('py-6 text-center text-xs empty:hidden', className)}
    {...props}
  />
))
CommandEmpty.displayName = 'CommandEmpty'

export type CommandGroupProps = Omit<
  React.ComponentProps<typeof CommandPrimitive.CommandGroup>,
  'children'
> & {
  children?: React.ReactNode
  /** cmdk's group title, shown as the group's label. */
  heading?: React.ReactNode
  forceMount?: boolean
  /** cmdk's group value, which ui-sdk doesn't need. */
  value?: string
}

const CommandGroup: React.ForwardRefExoticComponent<
  CommandGroupProps & React.RefAttributes<HTMLDivElement>
> = React.forwardRef<HTMLDivElement, CommandGroupProps>(
  ({ className, heading, forceMount: _forceMount, value: _value, children, ...props }, ref) => (
    <CommandPrimitive.CommandGroup
      ref={ref}
      cmdk-group=""
      className={cn('overflow-hidden p-1 text-foreground-light', className)}
      {...props}
    >
      {heading !== undefined && (
        <CommandPrimitive.CommandGroupLabel
          cmdk-group-heading=""
          className="px-2 py-1.5 text-xs font-normal text-foreground-muted font-mono uppercase tracking-wider"
        >
          {heading}
        </CommandPrimitive.CommandGroupLabel>
      )}
      {children}
    </CommandPrimitive.CommandGroup>
  )
)
CommandGroup.displayName = 'CommandGroup'

export type CommandSeparatorProps = Omit<
  React.ComponentProps<typeof CommandPrimitive.CommandSeparator>,
  'children'
> & {
  children?: React.ReactNode
}

const CommandSeparator: React.ForwardRefExoticComponent<
  CommandSeparatorProps & React.RefAttributes<HTMLDivElement>
> = React.forwardRef<HTMLDivElement, CommandSeparatorProps>(({ className, ...props }, ref) => (
  <CommandPrimitive.CommandSeparator
    ref={ref}
    cmdk-separator=""
    className={cn('-mx-1 h-px bg-border-overlay', className)}
    {...props}
  />
))
CommandSeparator.displayName = 'CommandSeparator'

type CommandItemProps = Omit<
  React.ComponentProps<typeof CommandPrimitive.CommandItem>,
  'onSelect' | 'children'
> & {
  children?: React.ReactNode
  /** As in cmdk: runs with the item's value, or its text when it has none. */
  onSelect?(value: string): void
  forceMount?: boolean
  /** Renders the item as its only child, like a link. */
  asChild?: boolean
}

const CommandItem = React.forwardRef<HTMLDivElement, CommandItemProps>(
  (
    {
      className,
      onSelect,
      onClick: _onClick,
      forceMount: _forceMount,
      asChild,
      value,
      keywords,
      children,
      ...props
    },
    ref
  ) => (
    <CommandPrimitive.CommandItem
      ref={ref}
      cmdk-item=""
      value={value}
      // cmdk searched an item's value as well as its text; ui-sdk searches its text and keywords.
      keywords={value !== undefined ? [String(value), ...(keywords ?? [])] : keywords}
      render={asChild && React.isValidElement(children) ? children : undefined}
      className={cn(
        'relative flex cursor-default select-none items-center rounded-item px-2 py-1.5 text-xs outline-hidden data-[highlighted]:bg-overlay-hover data-[disabled]:pointer-events-none data-[disabled]:opacity-50',
        className
      )}
      onSelect={
        onSelect
          ? (event) => {
              const target = event.currentTarget
              const text = target instanceof HTMLElement ? target.textContent?.trim() : undefined
              onSelect(value ?? text ?? '')
            }
          : undefined
      }
      {...props}
    >
      {asChild ? undefined : children}
    </CommandPrimitive.CommandItem>
  )
)
CommandItem.displayName = 'CommandItem'

const CommandShortcut = ({ className, ...props }: React.HTMLAttributes<HTMLSpanElement>) => {
  return (
    <span
      className={cn('ml-auto text-xs tracking-widest text-foreground-muted', className)}
      {...props}
    />
  )
}
CommandShortcut.displayName = 'CommandShortcut'

export {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
}
