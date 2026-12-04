import { FrameworkLink, type FrameworkLinkProps } from 'common'
import { ChevronRight, ChevronsDown, Loader2, Search } from 'lucide-react'
// Required to avoid issues:
// The inferred type of InnerSideMenuCollapsible cannot be named without a reference to CollapsibleProps
// The inferred type of InnerSideBarFilterSortDropdown cannot be named without a reference to DropdownMenuProps
import { Collapsible as _RadixCollapsible, DropdownMenu as _RadixDropdownMenu } from 'radix-ui'
import { ElementRef, forwardRef } from 'react'
import {
  cn,
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
  Input,
  Skeleton,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  TreeViewItemVariant,
} from 'ui'

import { ShimmeringLoader } from '../ShimmeringLoader'

const InnerSideBarTitle = forwardRef<HTMLSpanElement, React.ComponentPropsWithoutRef<'span'>>(
  (props, ref) => {
    const { className, ...restProps } = props
    return (
      <span
        ref={ref}
        {...restProps}
        className={cn(
          'w-full flex gap-1 items-center group px-3 text-sm font-normal font-mono uppercase text-lighter tracking-wide group-hover:not-disabled:text-foreground',
          className
        )}
      />
    )
  }
)

const InnerSideMenuCollapsible = forwardRef<
  ElementRef<typeof Collapsible>,
  React.ComponentPropsWithoutRef<typeof Collapsible>
>(({ ...props }, ref) => {
  return <Collapsible ref={ref} {...props} className={cn('w-full px-2 group', props.className)} />
})

const InnerSideMenuCollapsibleTrigger = forwardRef<
  ElementRef<typeof CollapsibleTrigger>,
  React.ComponentPropsWithoutRef<typeof CollapsibleTrigger>
>(({ ...props }, ref) => {
  return (
    <CollapsibleTrigger
      ref={ref}
      {...props}
      className={cn(
        'w-full flex gap-1 items-center group px-3 text-sm font-normal font-mono uppercase text-lighter tracking-wide',
        props.className
      )}
    >
      <ChevronRight
        className="transition-all text-foreground-muted group-data-[state=open]:rotate-90"
        size={16}
        strokeWidth={1.5}
      />
      <span className="group-hover:not-disabled:text-foreground">{props.title}</span>
    </CollapsibleTrigger>
  )
})

const InnerSideMenuCollapsibleContent = forwardRef<
  ElementRef<typeof CollapsibleContent>,
  React.ComponentPropsWithoutRef<typeof CollapsibleContent>
>(({ ...props }, ref) => {
  return (
    <CollapsibleContent
      ref={ref}
      {...props}
      className={cn('w-full flex flex-col gap-0', props.className)}
    />
  )
})

const InnerSideMenuSeparator = forwardRef<HTMLDivElement, React.ComponentPropsWithoutRef<'div'>>(
  (props, ref) => {
    return <div ref={ref} {...props} className={cn('h-px bg-border-muted', props.className)} />
  }
)

const InnerSideMenuItem = forwardRef<
  HTMLAnchorElement,
  FrameworkLinkProps & {
    isActive?: boolean
    forceHoverState?: boolean | null
  }
>(({ className, isActive, forceHoverState, ...props }, ref) => {
  return (
    <FrameworkLink
      ref={ref}
      {...props}
      aria-current={isActive}
      className={cn(
        'text-sm',
        'h-7 pl-3 pr-2',
        'flex items-center justify-between rounded-md group relative',
        isActive ? 'bg-selection' : 'hover:bg-surface-200',
        forceHoverState && 'bg-surface-200',
        isActive ? 'text-foreground' : 'text-foreground-light hover:text-foreground',
        className
      )}
    />
  )
})

const InnerSideMenuDataItem = forwardRef<
  HTMLAnchorElement,
  FrameworkLinkProps & {
    isActive?: boolean
    forceHoverState?: boolean | null
    isPreview?: boolean
    isOpened?: boolean
  }
>(({ isActive = true, forceHoverState, isPreview, isOpened = true, ...props }, ref) => {
  return (
    <FrameworkLink
      ref={ref}
      {...props}
      aria-current={isActive}
      className={cn(
        TreeViewItemVariant({
          isSelected: isActive && !isPreview,
          isOpened: isOpened && !isPreview,
          isPreview,
        }),
        'px-4',
        // forceHoverState && 'bg-surface-200',
        props.className
      )}
    >
      {!isPreview && isActive && <div className="absolute left-0 h-full w-0.5 bg-foreground" />}
      {props.children}
    </FrameworkLink>
  )
})

function InnerSideMenuItemLoading({
  className,
  ...props
}: React.ComponentPropsWithoutRef<typeof Skeleton>) {
  return (
    <div className="py-0.5 h-7">
      <Skeleton {...props} className={cn('h-full w-full bg-surface-200', className)} />
    </div>
  )
}

const InnerSideBarFilters = forwardRef<HTMLDivElement, React.ComponentPropsWithoutRef<'div'>>(
  (props, ref) => {
    return (
      <div ref={ref} {...props} className={cn('flex px-2 gap-2 items-center', props.className)} />
    )
  }
)

const InnerSideBarFilterSearchInput = forwardRef<
  HTMLInputElement,
  React.ComponentPropsWithoutRef<typeof Input> & {
    'aria-labelledby': string
    name: string
    isLoading?: boolean
  }
>(({ children, isLoading = false, ...props }, ref) => {
  return (
    <label htmlFor={props.name} className="relative w-full">
      <span className="sr-only">{props['aria-labelledby']}</span>
      <Input
        ref={ref}
        type="text"
        className={cn(
          'h-[32px] md:h-[28px] w-full',
          'text-base md:text-xs',
          'pl-7',
          'pr-7',
          'w-full',
          'rounded-sm',
          // 'bg-transparent',
          // 'border',
          // 'border-control',
          props.className
        )}
        {...props}
      />
      {children}
      {isLoading ? (
        <Loader2
          className="animate-spin absolute left-2 text-foreground-muted"
          style={{ top: 7 }}
          size={14}
          strokeWidth={1.5}
        />
      ) : (
        <Search
          className="absolute left-2 top-0 bottom-0 my-auto text-foreground-muted"
          size={14}
          strokeWidth={1.5}
        />
      )}
    </label>
  )
})

type InnerSideBarFilterSortDropdownProps = React.ComponentPropsWithoutRef<typeof DropdownMenu> & {
  value: string
  onValueChange: (value: string) => void
  contentClassName?: string
  triggerClassName?: string
}

// Named so its type doesn't expand into ui-sdk types this package can't refer to.
const InnerSideBarFilterSortDropdown: React.ForwardRefExoticComponent<
  InnerSideBarFilterSortDropdownProps & React.RefAttributes<ElementRef<typeof DropdownMenu>>
> = forwardRef<ElementRef<typeof DropdownMenu>, InnerSideBarFilterSortDropdownProps>(
  ({ value, onValueChange, contentClassName, triggerClassName, ...props }, _ref) => {
    return (
      <DropdownMenu modal={false}>
        <Tooltip delayDuration={0}>
          <DropdownMenuTrigger
            asChild
            className={cn(
              'absolute right-1 top-[.4rem] md:top-[.3rem]',
              'text-foreground transition-colors hover:text-foreground data-[state=open]:text-foreground',
              triggerClassName
            )}
          >
            <TooltipTrigger>
              <ChevronsDown size={18} strokeWidth={1} />
            </TooltipTrigger>
          </DropdownMenuTrigger>
          <TooltipContent side="bottom">Sort By</TooltipContent>
        </Tooltip>
        <DropdownMenuContent side="bottom" align="end" className={cn('w-48', contentClassName)}>
          <DropdownMenuRadioGroup value={value} onValueChange={onValueChange}>
            {props.children}
          </DropdownMenuRadioGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    )
  }
)

type InnerSideBarFilterSortDropdownItemProps = React.ComponentPropsWithoutRef<
  typeof DropdownMenuRadioItem
>

// Named so its type doesn't expand into ui-sdk types this package can't refer to.
const InnerSideBarFilterSortDropdownItem: React.ForwardRefExoticComponent<
  InnerSideBarFilterSortDropdownItemProps &
    React.RefAttributes<ElementRef<typeof DropdownMenuRadioItem>>
> = forwardRef<ElementRef<typeof DropdownMenuRadioItem>, InnerSideBarFilterSortDropdownItemProps>(
  (props, ref) => {
    return <DropdownMenuRadioItem ref={ref} {...props} />
  }
)

const InnerSideBarShimmeringLoaders = forwardRef<
  HTMLDivElement,
  React.ComponentPropsWithoutRef<'div'>
>((props, ref) => {
  return (
    <div ref={ref} {...props} className={cn('flex flex-col px-2 gap-1 pb-4', props.className)}>
      <ShimmeringLoader className="w-full h-7 rounded-md" delayIndex={0} />
      <ShimmeringLoader className="w-full h-7 rounded-md" delayIndex={1} />
      <ShimmeringLoader className="w-full h-7 rounded-md" delayIndex={2} />
    </div>
  )
})

const InnerSideBarEmptyPanel = forwardRef<
  HTMLDivElement,
  React.ComponentPropsWithoutRef<'div'> & {
    title: string
    description?: string | React.ReactNode
    illustration?: React.ReactNode
    actions?: React.ReactNode
  }
>(({ illustration, title, description, actions, ...props }, ref) => {
  return (
    <div
      ref={ref}
      {...props}
      className={cn(
        'border border-muted bg-surface-100 dark:bg-surface-75 flex flex-col gap-y-3 items-center justify-center rounded-md px-5 py-4',
        props.className
      )}
    >
      <div className="w-full flex flex-col gap-y-1 items-center">
        {illustration}
        {title && <p className="text-xs text-foreground-light">{title}</p>}
        {description && (
          <p className="text-xs text-foreground-lighter text-center">{description}</p>
        )}
        {actions && <div className="mt-2">{actions}</div>}
        {props.children}
      </div>
    </div>
  )
})

export {
  InnerSideBarEmptyPanel,
  InnerSideBarFilterSearchInput,
  InnerSideBarFilterSortDropdown,
  InnerSideBarFilterSortDropdownItem,
  InnerSideBarFilters,
  InnerSideBarShimmeringLoaders,
  InnerSideBarTitle,
  InnerSideMenuCollapsible,
  InnerSideMenuCollapsibleContent,
  InnerSideMenuCollapsibleTrigger,
  InnerSideMenuDataItem,
  InnerSideMenuItem,
  InnerSideMenuItemLoading,
  InnerSideMenuSeparator,
}
