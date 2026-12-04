'use client'

import * as SelectPrimitive from '@ui-sdk/react/select'
import { type VariantProps } from 'class-variance-authority'
import { Check, ChevronDown } from 'lucide-react'
import * as React from 'react'

import { useOwnName } from '../../../lib/own-name'
import { cn } from '../../../lib/utils/cn'
import { ComboboxTrigger } from './combobox-trigger'
import { selectTriggerVariants } from './select-trigger'

type SelectPrimitiveProps = SelectPrimitive.SelectProps<string, false>

/*
 * Built on ui-sdk's Select, keeping the API Studio already uses: string values where '' means
 * nothing is selected, `onValueChange` with the value alone, and `placeholder` on SelectValue.
 */
type SelectProps = Omit<
  SelectPrimitiveProps,
  'value' | 'defaultValue' | 'onValueChange' | 'multiple'
> & {
  value?: string
  defaultValue?: string
  // Method syntax, as Radix declared it, so handlers typed with a narrower union still fit.
  onValueChange?(value: string): void
}

const toSelectValue = (value: string | undefined) =>
  value === undefined ? undefined : value === '' ? null : value

/**
 * Each item's rendered content, by value. Radix showed the selected item's content in the
 * trigger, like a badge beside the name; ui-sdk shows its text label, so the value reads it here.
 */
type ItemContentRegistry = {
  get: (value: unknown) => React.ReactNode
  set: (value: string, content: React.ReactNode) => void
}

const ItemContentContext = React.createContext<ItemContentRegistry | null>(null)

const Select = ({ value, defaultValue, onValueChange, ...props }: SelectProps) => {
  const contentByValue = React.useRef(new Map<string, React.ReactNode>())
  const [, rerender] = React.useReducer((count: number) => count + 1, 0)
  const registry = React.useMemo<ItemContentRegistry>(
    () => ({
      get: (itemValue) =>
        typeof itemValue === 'string' ? contentByValue.current.get(itemValue) : undefined,
      set: (itemValue, content) => {
        const isNew = !contentByValue.current.has(itemValue)
        contentByValue.current.set(itemValue, content)
        if (isNew) rerender()
      },
    }),
    []
  )

  return (
    <ItemContentContext.Provider value={registry}>
      <SelectPrimitive.Select
        value={toSelectValue(value)}
        defaultValue={toSelectValue(defaultValue)}
        onValueChange={(next) => {
          if (typeof next === 'string') onValueChange?.(next)
        }}
        {...props}
      />
    </ItemContentContext.Provider>
  )
}

const SelectGroup = (props: React.ComponentProps<typeof SelectPrimitive.SelectGroup>) => (
  <SelectPrimitive.SelectGroup {...props} />
)

type SelectValueProps = Omit<
  React.ComponentProps<typeof SelectPrimitive.SelectValue>,
  'placeholder' | 'children'
> & {
  placeholder?: React.ReactNode
  children?: React.ReactNode
  /** Renders the child element as the value, which shows its own content. */
  asChild?: boolean
}

// A string placeholder goes to ui-sdk as is. Anything else, and any children, render through the
// value's state, so the placeholder shows while nothing is selected and children replace the label.
const SelectValue = ({ placeholder, children, asChild, ...props }: SelectValueProps) => {
  const registry = React.useContext(ItemContentContext)
  return asChild && React.isValidElement(children) ? (
    <SelectPrimitive.SelectValue
      placeholder={typeof placeholder === 'string' ? placeholder : undefined}
      render={children}
      {...props}
    />
  ) : (
    <SelectPrimitive.SelectValue
      placeholder={typeof placeholder === 'string' ? placeholder : undefined}
      {...props}
    >
      {(state: { placeholder: boolean; label: string; value: unknown }) =>
        state.placeholder ? (
          typeof placeholder === 'string' ? (
            <span>{placeholder}</span>
          ) : (
            placeholder
          )
        ) : (
          (children ?? registry?.get(state.value) ?? <span>{state.label}</span>)
        )
      }
    </SelectPrimitive.SelectValue>
  )
}

type SelectTriggerSize = NonNullable<VariantProps<typeof selectTriggerVariants>['size']>

const SelectTrigger = ({
  className,
  children,
  size,
  ...props
}: Omit<React.ComponentProps<typeof SelectPrimitive.SelectTrigger>, 'children'> & {
  children?: React.ReactNode
  size?: SelectTriggerSize
}) => (
  <SelectPrimitive.SelectTrigger
    className={cn(selectTriggerVariants({ size }), className)}
    {...props}
    {...useOwnName(props)}
  >
    {children}
    <ChevronDown
      aria-hidden
      className="h-4 w-4 text-foreground-lighter shrink-0"
      strokeWidth={1.5}
    />
  </SelectPrimitive.SelectTrigger>
)

// ui-sdk's list scrolls on its own, so these stay only to keep existing imports working.
const SelectScrollUpButton = (_props: { className?: string }) => null
const SelectScrollDownButton = (_props: { className?: string }) => null

type SelectContentProps = React.ComponentProps<typeof SelectPrimitive.SelectContent> & {
  /** `item-aligned` places the selected item over the trigger, like a native select. */
  position?: 'popper' | 'item-aligned'
}

const SelectContent = ({
  className,
  children,
  position = 'popper',
  sideOffset = 4,
  // Kept in the page while closed, so each item's content is there for the trigger to show.
  keepMounted = true,
  ...props
}: SelectContentProps) => (
  <SelectPrimitive.SelectContent
    keepMounted={keepMounted}
    alignItemWithTrigger={position === 'item-aligned'}
    sideOffset={sideOffset}
    className={cn(
      'relative z-50 max-h-96 min-w-32 overflow-y-auto overflow-x-hidden rounded-md bg-overlay floating-surface-shadow-md text-foreground p-1',
      'max-h-(--available-height) min-w-(--anchor-width)',
      'data-open:animate-in data-closed:animate-out data-closed:fade-out-0 data-open:fade-in-0 data-closed:zoom-out-95 data-open:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2',
      className
    )}
    {...props}
  >
    {children}
  </SelectPrimitive.SelectContent>
)

const SelectLabel = ({
  className,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.SelectGroupLabel>) => (
  <SelectPrimitive.SelectGroupLabel
    className={cn(
      'py-1.5 pl-8 pr-2 text-xs text-foreground-lighter/75 uppercase tracking-wider font-mono',
      className
    )}
    {...props}
  />
)

// If children is a string, wrap it in a span. This is to avoid page crashes when using Google Translate.
const SelectItem = ({
  className,
  children,
  ...props
}: Omit<React.ComponentProps<typeof SelectPrimitive.SelectItem>, 'children'> & {
  children?: React.ReactNode
}) => {
  const registry = React.useContext(ItemContentContext)
  const content = typeof children === 'string' ? <span>{children}</span> : children
  React.useLayoutEffect(() => {
    if (typeof props.value === 'string') registry?.set(props.value, content)
  })

  return (
    <SelectPrimitive.SelectItem
      className={cn(
        'group',
        'relative flex w-full cursor-default select-none items-center rounded-item py-1.5 pl-8 pr-2 text-sm outline-hidden data-[highlighted]:bg-overlay-hover text-foreground-light data-[highlighted]:text-foreground data-[selected]:text-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50',
        className
      )}
      {...props}
    >
      <span className="absolute left-2 flex h-3.5 w-3.5 items-center justify-center">
        <SelectPrimitive.SelectItemIndicator className="h-3.5 w-3.5 bg-foreground rounded-full flex justify-center items-center">
          <Check className="h-2 w-2 text-background-overlay" strokeWidth={6} />
        </SelectPrimitive.SelectItemIndicator>
      </span>

      {/* ui-sdk shows plain text itself and falls back to the value for anything else, so
          richer content is handed over as a render function. */}
      <SelectPrimitive.SelectItemText>
        {typeof children === 'string' ? children : () => content}
      </SelectPrimitive.SelectItemText>
    </SelectPrimitive.SelectItem>
  )
}

const SelectSeparator = ({
  className,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.SelectSeparator>) => (
  <SelectPrimitive.SelectSeparator
    className={cn('-mx-1 my-1 h-px bg-border-overlay', className)}
    {...props}
  />
)

export {
  ComboboxTrigger,
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectScrollDownButton,
  SelectScrollUpButton,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
}
