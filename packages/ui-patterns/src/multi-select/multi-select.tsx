'use client'

import { cva, VariantProps } from 'class-variance-authority'
import { Check, ChevronDown, X as RemoveIcon } from 'lucide-react'
// @ts-ignore Required to avoid TS error: The inferred type of MultiSelectorContent cannot be named without a reference to @radix-ui
import type { Popover as PopoverPrimitive } from 'radix-ui'
import React, { Children, useEffect } from 'react'
import {
  Badge,
  cn,
  Command,
  CommandEmpty,
  CommandInput,
  CommandItem,
  CommandList,
  controlRadiusBySize,
  Popover,
  PopoverAnchor,
  PopoverContent,
  PopoverContentProps,
  SIZE,
  SIZE_VARIANTS,
  SIZE_VARIANTS_DEFAULT,
} from 'ui'

import { SelectionListState } from '../SelectionListState'

interface MultiSelectContextProps {
  id: string
  values: string[]
  onValuesChange: (value: string[]) => void
  toggleValue: (values: string) => void
  commitTypedValue: () => boolean
  shouldCommitTypedValue: boolean
  open: boolean
  setOpen: (open: boolean) => void
  inputValue: string
  setInputValue: (value: string) => void
  activeIndex: number
  setActiveIndex: React.Dispatch<React.SetStateAction<number>>
  size: MultiSelectorProps['size']
  disabled?: boolean
  dropdownMaxHeight: number
}

const MultiSelectContext = React.createContext<MultiSelectContextProps | null>(null)

const DROPDOWN_MAX_HEIGHT = 300
const DROPDOWN_GAP = 8
const DROPDOWN_BORDER_HEIGHT = 2

const commandItemClass = cn(
  'relative text-foreground-light text-left px-2 py-1.5 rounded-item',
  'hover:text-foreground hover:!bg-overlay-hover w-full flex items-center space-x-2',
  'peer-data-[value=true]:bg-overlay-hover'
)

function useMultiSelect() {
  const context = React.useContext(MultiSelectContext)
  if (!context) {
    throw new Error('useMultiSelect must be used within a MultiSelectProvider')
  }
  return context
}

const MultiSelectorVariants = cva('', {
  variants: {
    size: {
      ...SIZE_VARIANTS,
    },
  },
  defaultVariants: {
    size: SIZE_VARIANTS_DEFAULT,
  },
})

type MultiSelectorMode = 'combobox' | 'inline-combobox'

type MultiSelectorProps = {
  mode?: MultiSelectorMode
  values: string[]
  onValuesChange: (value: string[]) => void
  onOpenChange?: (open: boolean) => void
  onSearchChange?: (value: string) => void
  disabled?: boolean
  /**
   * Adds the typed text as a value on Enter, comma, or when the input loses focus,
   * so free-form entries aren't silently dropped.
   */
  commitTypedValue?: boolean
} & React.ComponentPropsWithoutRef<typeof Command> &
  VariantProps<typeof MultiSelectorVariants>

function MultiSelector({
  values = [],
  onValuesChange,
  onOpenChange,
  onSearchChange,
  disabled,
  commitTypedValue: shouldCommitTypedValue = false,
  dir,
  size,
  className,
  children,
  id: idProp,
  ...props
}: MultiSelectorProps) {
  const ref = React.useRef(null)
  const [open, setOpenState] = React.useState<boolean>(false)
  const [inputValue, setInputValue] = React.useState<string>('')
  const [activeIndex, setActiveIndex] = React.useState<number>(-1)
  const [announcement, setAnnouncement] = React.useState('')
  const [dropdownMaxHeight, setDropdownMaxHeight] = React.useState<number>(DROPDOWN_MAX_HEIGHT)
  const openRef = React.useRef(false)
  const generatedId = React.useId()
  const id = idProp ?? generatedId

  const handleOpenChange = React.useCallback(
    (nextOpen: boolean) => {
      if (openRef.current === nextOpen) return
      openRef.current = nextOpen
      setOpenState(nextOpen)
      onOpenChange?.(nextOpen)
    },
    [onOpenChange]
  )

  const toggleValue = React.useCallback(
    (toggledValue: string) => {
      if (values.includes(toggledValue)) {
        onValuesChange(values.filter((value) => value !== toggledValue) || [])
      } else {
        onValuesChange([...values, toggledValue])
      }
    },
    [onValuesChange, values]
  )

  const commitTypedValue = React.useCallback(() => {
    if (!shouldCommitTypedValue) return false
    const nextValue = inputValue.trim()
    if (nextValue.length === 0) return false
    if (!values.includes(nextValue)) {
      onValuesChange([...values, nextValue])
      setAnnouncement(`Added ${nextValue}`)
    }
    setInputValue('')
    return true
  }, [shouldCommitTypedValue, inputValue, values, onValuesChange])

  useEffect(() => {
    if (!open) return
    const controller = new AbortController()
    const { signal } = controller

    const updateDropdownMetrics = () => {
      if (typeof window === 'undefined') return
      const triggerEl = ref.current as HTMLDivElement | null
      if (!triggerEl) return

      const rect = triggerEl.getBoundingClientRect()
      const viewportHeight = window.innerHeight
      const spaceBelow = viewportHeight - rect.bottom - DROPDOWN_GAP
      const spaceAbove = rect.top - DROPDOWN_GAP
      const shouldDropUp = spaceBelow < DROPDOWN_MAX_HEIGHT && spaceAbove > spaceBelow
      const placement = shouldDropUp ? 'top' : 'bottom'
      const availableSpace = Math.max(placement === 'top' ? spaceAbove : spaceBelow, 0)
      const nextHeight =
        availableSpace > 0 ? Math.min(DROPDOWN_MAX_HEIGHT, availableSpace) : DROPDOWN_MAX_HEIGHT

      setDropdownMaxHeight(nextHeight)
    }

    const handleUpdate = updateDropdownMetrics
    handleUpdate()
    window.addEventListener('resize', handleUpdate, { signal })
    window.addEventListener('scroll', handleUpdate, { capture: true, passive: true, signal })

    return () => controller.abort()
  }, [open])

  const handleKeyDown = React.useCallback(
    (e: React.KeyboardEvent<HTMLDivElement>) => {
      switch (e.key) {
        case 'Backspace':
        case 'Delete':
          if (values.length > 0 && inputValue.length === 0) {
            if (activeIndex !== -1 && activeIndex < values.length) {
              onValuesChange(values.filter((item) => item !== values[activeIndex]))
              const newIndex = activeIndex - 1 < 0 ? 0 : activeIndex - 1
              setActiveIndex(newIndex)
            } else {
              onValuesChange(values.filter((item) => item !== values[values.length - 1]))
            }
          }
          break
        case 'Escape':
          activeIndex !== -1 ? setActiveIndex(-1) : handleOpenChange(false)
          if (ref.current) {
            const button = (ref.current as HTMLDivElement).querySelector('button[role="combobox"]')
            button && (button as HTMLButtonElement).focus()
          }
          break
        case 'Enter':
        case ',':
          // Enter/comma can confirm an IME composition (e.g. CJK input); don't treat it as a commit
          if (e.nativeEvent.isComposing || e.keyCode === 229) break
          if (shouldCommitTypedValue && activeIndex === -1 && commitTypedValue()) {
            // Stops cmdk from also selecting the highlighted "Create" item (which would toggle it off)
            e.preventDefault()
            break
          }
          if (e.key === 'Enter') handleOpenChange(true)
          break
      }
    },
    [values, inputValue, activeIndex, handleOpenChange, shouldCommitTypedValue, commitTypedValue]
  )

  const handleSearchChange = React.useCallback(
    (value: string) => {
      setInputValue(value)
      if (onSearchChange) onSearchChange(value)
    },
    [onSearchChange]
  )

  return (
    <MultiSelectContext.Provider
      value={{
        id,
        values,
        toggleValue,
        commitTypedValue,
        shouldCommitTypedValue,
        onValuesChange,
        open,
        setOpen: handleOpenChange,
        inputValue,
        setInputValue: handleSearchChange,
        activeIndex,
        setActiveIndex,
        size: size || 'small',
        disabled,
        dropdownMaxHeight,
      }}
    >
      <Popover open={open} onOpenChange={handleOpenChange}>
        <Command
          id={id}
          ref={ref}
          onKeyDown={handleKeyDown}
          className={cn('relative w-auto overflow-visible bg-transparent flex flex-col', className)}
          dir={dir}
          {...props}
        >
          {children}
          <div role="status" aria-live="polite" className="sr-only">
            {announcement}
          </div>
        </Command>
      </Popover>
    </MultiSelectContext.Provider>
  )
}

export interface MultiSelectorTriggerProps extends React.HTMLAttributes<HTMLButtonElement> {
  label?: string
  persistLabel?: boolean
  className?: string
  badgeLimit?: number | 'wrap'
  wrapBadges?: boolean
  deletableBadge?: boolean
  showIcon?: boolean
  mode?: MultiSelectorMode
  renderValue?: (value: string) => React.ReactNode
}

// The tiny control has no vertical padding to spare, so its children stretch to the
// control height and drop their line-height; the larger sizes center normally.
const MultiSelectorTriggerVariants = cva('', {
  variants: {
    size: {
      tiny: `${SIZE.text.tiny} ${SIZE.height.tiny} pl-0.5 pr-2.5 py-0.5 items-stretch ${controlRadiusBySize.tiny}`,
      small: `${SIZE.text.small} ${SIZE.minHeight.small} pl-1.5 pr-3 py-1.5 items-center ${controlRadiusBySize.small}`,
      medium: `${SIZE.text.medium} ${SIZE.minHeight.medium} ${SIZE.padding.medium} items-center ${controlRadiusBySize.medium}`,
      large: `${SIZE.text.large} ${SIZE.minHeight.large} ${SIZE.padding.large} items-center ${controlRadiusBySize.large}`,
      xlarge: `${SIZE.text.xlarge} ${SIZE.minHeight.xlarge} ${SIZE.padding.xlarge} items-center ${controlRadiusBySize.xlarge}`,
    },
  },
  defaultVariants: {
    size: SIZE_VARIANTS_DEFAULT,
  },
})

const MultiSelectorBadgesVariants = cva('flex overflow-hidden flex-1 min-w-0', {
  variants: {
    size: {
      tiny: 'h-full min-h-0 items-center gap-0.5',
      small: 'gap-1',
      medium: 'gap-1',
      large: 'gap-1',
      xlarge: 'gap-1',
    },
  },
  defaultVariants: {
    size: SIZE_VARIANTS_DEFAULT,
  },
})

const MultiSelectorBadgeVariants = cva(
  'rounded-sm shrink-0 px-1.5 bg-surface-75 dark:bg-white/5 normal-case tracking-normal text-xs/none',
  {
    variants: {
      size: {
        tiny: 'h-full py-0',
        small: 'py-px',
        medium: 'py-px',
        large: '',
        xlarge: '',
      },
    },
    defaultVariants: {
      size: SIZE_VARIANTS_DEFAULT,
    },
  }
)

const MultiSelectorLabelVariants = cva(
  'text-foreground-muted whitespace-nowrap opacity-0 transition-opacity hidden',
  {
    variants: {
      size: {
        tiny: 'leading-none',
        small: 'leading-5',
        medium: 'leading-5',
        large: 'leading-5',
        xlarge: 'leading-5',
      },
    },
    defaultVariants: {
      size: SIZE_VARIANTS_DEFAULT,
    },
  }
)

const MultiSelectorInlineInputWrapperVariants = cva(
  '-ml-1 px-0 flex-1 border-none truncate min-w-0',
  {
    variants: {
      size: {
        tiny: 'h-full',
        small: '',
        medium: '',
        large: '',
        xlarge: '',
      },
    },
    defaultVariants: {
      size: SIZE_VARIANTS_DEFAULT,
    },
  }
)

const INLINE_INPUT_CLASSES = 'py-0 px-1 truncate'

const MultiSelectorTrigger = React.forwardRef<HTMLButtonElement, MultiSelectorTriggerProps>(
  (
    {
      label,
      persistLabel = false,
      className,
      deletableBadge = true,
      badgeLimit = 9999,
      wrapBadges = false,
      showIcon = true,
      mode = 'combobox',
      renderValue,
      children,
      ...props
    },
    ref
  ) => {
    const { activeIndex, values, setInputValue, toggleValue, disabled, open, setOpen, size } =
      useMultiSelect()

    const inputRef = React.useRef<HTMLButtonElement>(null)

    // Use the provided ref if available, otherwise use the local ref
    React.useImperativeHandle(ref, () => inputRef.current as HTMLButtonElement)
    const inlineInputRef = React.useRef<HTMLInputElement>(null)
    const badgesRef = React.useRef<HTMLDivElement>(null)

    const [visibleBadges, setVisibleBadges] = React.useState<string[]>([])
    const [extraBadgesCount, setExtraBadgesCount] = React.useState(0)
    const [isDeleteHovered, setIsDeleteHovered] = React.useState(false)

    const SHOULD_WRAP_BADGES = wrapBadges || badgeLimit === 'wrap'
    const IS_NUMERIC_LIMIT = typeof badgeLimit === 'number'
    const IS_INLINE_MODE = mode === 'inline-combobox'

    React.useEffect(() => {
      if (!inputRef?.current || !badgesRef.current) return

      if (IS_NUMERIC_LIMIT) {
        setVisibleBadges(values.slice(0, badgeLimit))
        setExtraBadgesCount(Math.max(0, values.length - badgeLimit))
      } else {
        setVisibleBadges(values)
        setExtraBadgesCount(0)
      }
    }, [values, badgeLimit])

    const badgeClasses = MultiSelectorBadgeVariants({ size })

    const handleTriggerClick: React.MouseEventHandler<HTMLButtonElement> = React.useCallback(
      (event) => {
        if (IS_INLINE_MODE) {
          event.stopPropagation()
          event.preventDefault()

          if (!open) {
            setInputValue('')
          }

          setTimeout(() => {
            inlineInputRef.current?.focus()
          }, 100)

          return
        }

        const willOpen = !open
        setOpen(willOpen)
        if (willOpen) setInputValue('')
      },
      [open, setOpen, setInputValue, IS_INLINE_MODE]
    )

    return (
      <PopoverAnchor asChild>
        <button
          ref={inputRef}
          onClick={(e) => !isDeleteHovered && handleTriggerClick(e)}
          disabled={disabled}
          type="button"
          role="combobox"
          aria-expanded={open}
          data-state={open ? 'open' : 'closed'}
          className={cn(
            'flex w-full min-w-50 justify-between',
            // Empty: raised plate. Filled: sunk well for chips.
            values.length > 0
              ? 'border border-strong bg-field hover:border-control-hover'
              : 'border-0 control-surface-shadows raised-control-surface',
            'placeholder:text-muted-foreground',
            'ring-border-control focus-ring',
            'disabled:cursor-not-allowed disabled:opacity-50',
            'transition-colors duration-200',
            open && values.length > 0 && 'border-control-hover',
            MultiSelectorTriggerVariants({ size }),
            values.length === 0 && (size === 'tiny' ? 'pl-2.5' : size === 'small' && 'pl-3'),
            className
          )}
          {...props}
        >
          <div
            ref={badgesRef}
            className={cn(
              MultiSelectorBadgesVariants({ size }),
              SHOULD_WRAP_BADGES && 'flex-wrap',
              !SHOULD_WRAP_BADGES &&
                'overflow-x-auto scrollbar-thin scrollbar-track-transparent transition-colors scrollbar-thumb-muted-foreground dark:scrollbar-thumb-muted scrollbar-thumb-rounded-lg'
            )}
          >
            {visibleBadges.map((value) => (
              <Badge
                key={value}
                className={cn(
                  badgeClasses,
                  deletableBadge && (size === 'tiny' ? 'pr-px' : 'pr-0.5')
                )}
              >
                {renderValue?.(value) ?? value}
                {deletableBadge && (
                  <div
                    onMouseEnter={() => setIsDeleteHovered(true)}
                    onMouseLeave={() => setIsDeleteHovered(false)}
                    onClick={(e) => {
                      e.stopPropagation()
                      toggleValue(value)
                      setIsDeleteHovered(false)
                    }}
                    className="ml-1 p-0.5 rounded-xs cursor-pointer text-foreground-lighter hover:text-foreground-light hover:bg-surface-400 transition-colors pointer-events-auto"
                  >
                    <RemoveIcon size={12} />
                  </div>
                )}
              </Badge>
            ))}
            {extraBadgesCount > 0 && (
              <Badge className={badgeClasses}>
                {IS_NUMERIC_LIMIT && badgeLimit < 1
                  ? `${extraBadgesCount} item${extraBadgesCount > 1 ? 's' : ''} selected`
                  : `+${extraBadgesCount}`}
              </Badge>
            )}
            <span
              className={cn(
                MultiSelectorLabelVariants({ size }),
                !IS_INLINE_MODE &&
                  (persistLabel || values.length === 0) &&
                  'opacity-100 visible inline'
              )}
            >
              {label}
            </span>
            {IS_INLINE_MODE && (
              <MultiSelectorInput
                ref={inlineInputRef}
                showSearchIcon={false}
                onValueChange={activeIndex === -1 ? setInputValue : undefined}
                placeholder={values.length === 0 ? label : undefined}
                autoFocus={false}
                wrapperClassName={cn(
                  MultiSelectorInlineInputWrapperVariants({ size }),
                  SHOULD_WRAP_BADGES && 'min-w-21.25'
                )}
                className={INLINE_INPUT_CLASSES}
              />
            )}
          </div>

          {showIcon && (
            <ChevronDown
              aria-hidden="true"
              size={16}
              strokeWidth={1.5}
              className={cn(
                'text-foreground-lighter shrink-0 ml-1.5 self-center',
                values.length > 0 && 'translate-x-px'
              )}
            />
          )}
        </button>
      </PopoverAnchor>
    )
  }
)

MultiSelectorTrigger.displayName = 'MultiSelectorTrigger'
MultiSelector.Trigger = MultiSelectorTrigger

const MultiSelectorInputVariants = cva('', {
  variants: {
    size: {
      ...SIZE_VARIANTS,
    },
  },
  defaultVariants: {
    size: SIZE_VARIANTS_DEFAULT,
  },
})

const getInputId = (id: string) => `${id}-input`

const MultiSelectorInput = React.forwardRef<
  React.ElementRef<typeof CommandInput>,
  React.ComponentPropsWithoutRef<typeof CommandInput> & {
    showResetIcon?: boolean
    showSearchIcon?: boolean
    wrapperClassName?: string
  }
>(({ className, wrapperClassName, showResetIcon, showSearchIcon, ...props }, ref) => {
  const {
    id,
    open,
    setOpen,
    inputValue,
    setInputValue,
    commitTypedValue,
    activeIndex,
    setActiveIndex,
    size,
    disabled,
  } = useMultiSelect()
  const inputRef = React.useRef<HTMLInputElement>(null)

  // Use the provided ref if available, otherwise use the local ref
  React.useImperativeHandle(ref, () => inputRef.current as HTMLInputElement)

  const handleFocus = () => !open && setOpen(true)
  const handleClick = () => setActiveIndex(-1)
  const handleReset = () => {
    setInputValue('')
    setInputFocus()
  }

  const setInputFocus = () => {
    setTimeout(() => {
      if (!inputRef?.current) return
      if (open) {
        inputRef.current.focus()
      }
    }, 100)
  }

  useEffect(() => {
    setInputFocus()

    if (!open) {
      inputRef.current?.blur()
    }
  }, [open])

  return (
    <CommandInput
      ref={inputRef}
      value={inputValue}
      onValueChange={activeIndex === -1 ? setInputValue : undefined}
      onFocus={handleFocus}
      onBlur={() => {
        commitTypedValue()
      }}
      onClick={handleClick}
      tabIndex={open ? 0 : -1}
      disabled={disabled}
      showSearchIcon={showSearchIcon}
      showResetIcon={showResetIcon}
      handleReset={handleReset}
      wrapperClassName={wrapperClassName}
      className={cn(
        MultiSelectorInputVariants({ size }),
        'bg-transparent h-full grow border-none outline-hidden placeholder:text-foreground-muted flex-1',
        activeIndex !== -1 && 'caret-transparent',
        className
      )}
      // Can't use id as CommandInput overrides it
      data-id={getInputId(id)}
      {...props}
    />
  )
})

MultiSelectorInput.displayName = 'MultiSelectorInput'
MultiSelector.Input = MultiSelectorInput

const MultiSelectorContent = React.forwardRef<HTMLDivElement, PopoverContentProps>(
  ({ className, children, ...props }, ref) => {
    const { id } = useMultiSelect()
    return (
      <PopoverContent
        align="start"
        collisionPadding={DROPDOWN_GAP}
        ref={ref}
        sideOffset={DROPDOWN_GAP}
        className={cn(
          'bg-overlay floating-surface-shadow-md z-50 rounded-md p-0',
          'w-(--radix-popper-anchor-width)',
          className
        )}
        onFocusOutside={(event) => {
          if (event.target instanceof HTMLElement && event.target.dataset.id === getInputId(id)) {
            event.preventDefault()
            event.stopPropagation()
          }
        }}
        sameWidthAsTrigger
        {...props}
      >
        {children}
      </PopoverContent>
    )
  }
)

MultiSelectorContent.displayName = 'MultiSelectorContent'
MultiSelector.Content = MultiSelectorContent

const MultiSelectorList = React.forwardRef<
  React.ElementRef<typeof CommandList>,
  React.ComponentPropsWithoutRef<typeof CommandList> & {
    creatable?: boolean
    emptyLabel?: string
    error?: boolean
    errorLabel?: string
    loading?: boolean
  }
>(
  (
    {
      className,
      children,
      creatable = false,
      emptyLabel = 'No results found',
      error = false,
      errorLabel,
      loading = false,
      ...props
    },
    ref
  ) => {
    const {
      open,
      inputValue,
      setInputValue,
      toggleValue,
      shouldCommitTypedValue,
      dropdownMaxHeight,
    } = useMultiSelect()

    const options = Children.toArray(children)
    const availableOptions = options
      .filter((x: any) => !!x.props.value)
      .map((x: any) => x.props.value.toLowerCase())
    const isOptionExists = availableOptions.some((x: string) => x === inputValue.toLowerCase())

    return (
      <CommandList
        ref={ref}
        className={cn(
          'p-1 flex flex-col scrollbar-thin scrollbar-track-transparent transition-colors',
          'scrollbar-thumb-muted-foreground dark:scrollbar-thumb-muted',
          'scrollbar-thumb-rounded-lg w-full overflow-y-auto',
          className
        )}
        style={{
          maxHeight: `min(${dropdownMaxHeight}px, calc(var(--radix-popover-content-available-height) - ${DROPDOWN_BORDER_HEIGHT}px))`,
        }}
        {...props}
      >
        <SelectionListState
          isLoading={loading}
          isError={error}
          isEmpty={!loading && !error && options.length === 0 && !creatable}
          emptyLabel={emptyLabel}
          errorLabel={errorLabel}
          skeletonVariant="multi-select"
        />
        {!loading && !error && (options.length > 0 || creatable) && (
          <>
            {children}
            {creatable && inputValue.length > 0 && !isOptionExists ? (
              <CommandItem
                role="option"
                onSelect={() => {
                  open && toggleValue(inputValue)
                  setInputValue('')
                }}
                className={commandItemClass}
              >
                <span className="truncate">Create "{inputValue}"</span>
                {shouldCommitTypedValue && (
                  <span className="ml-auto shrink-0 text-xs text-foreground-muted">Enter ↵</span>
                )}
              </CommandItem>
            ) : creatable && options.length === 0 ? (
              <div className="p-2 py-1.5 text-xs text-foreground-lighter font-italic">
                Type a value, then press Enter to add it
              </div>
            ) : (
              <CommandEmpty>
                <span className="text-foreground-muted">{emptyLabel}</span>
              </CommandEmpty>
            )}
          </>
        )}
      </CommandList>
    )
  }
)

MultiSelectorList.displayName = 'MultiSelectorList'
MultiSelector.List = MultiSelectorList

const MultiSelectorItem = React.forwardRef<
  HTMLDivElement,
  { value: string } & React.ComponentPropsWithoutRef<typeof CommandItem>
>(({ className, value, children, ...props }, ref) => {
  const { values: selectedValues, setInputValue, toggleValue, open } = useMultiSelect()
  const isSelected = selectedValues.includes(value)

  return (
    <CommandItem
      ref={ref}
      tabIndex={open ? 0 : -1}
      role="option"
      onSelect={() => {
        open && toggleValue(value)
        setInputValue('')
      }}
      className={cn(commandItemClass, className)}
      {...props}
    >
      <div
        className={cn(
          'flex items-center justify-center',
          'peer h-4 w-4 shrink-0 rounded-sm border border-control bg-control/25 ring-offset-background',
          'transition-colors duration-150 ease-in-out',
          'hover:border-strong',
          'focus-ring',
          'disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:bg-foreground data-[state=checked]:text-background-overlay',
          isSelected ? 'bg-foreground text-background-overlay' : '[&_svg]:invisible'
        )}
      >
        <Check className="h-3 w-3" strokeWidth={4} />
      </div>
      <div className="text-sm grow leading-none pointer-events-none cursor-pointer peer-disabled:cursor-not-allowed peer-disabled:pointer-events-none peer-disabled:opacity-50">
        {children}
      </div>
    </CommandItem>
  )
})

MultiSelectorItem.displayName = 'MultiSelectorItem'
MultiSelector.Item = MultiSelectorItem

export {
  MultiSelector,
  MultiSelectorContent,
  MultiSelectorInput,
  MultiSelectorItem,
  MultiSelectorList,
  MultiSelectorTrigger,
}
