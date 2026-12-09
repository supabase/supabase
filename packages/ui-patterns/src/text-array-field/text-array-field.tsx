import { cva, VariantProps } from 'class-variance-authority'
import { XIcon } from 'lucide-react'
import * as React from 'react'
import { Badge, cn, SIZE, SIZE_VARIANTS_DEFAULT } from 'ui'

export interface TextArrayFieldProps
  extends
    Omit<React.DetailedHTMLProps<React.HTMLAttributes<HTMLDivElement>, HTMLDivElement>, 'children'>,
    VariantProps<typeof TextArrayFieldVariants> {
  children: React.ReactNode
  disabled?: boolean
  onValueAdded?: (value: string, values: Array<string>) => boolean
  onValueChange?: (values: Array<string>) => void
  readOnly?: boolean
  values?: Array<string>
  wrapBadges?: boolean
}

const TextArrayFieldVariants = cva(
  cn(
    'flex items-center gap-0.5 w-full rounded-md border border-control hover:border-control-hover read-only:border-button bg-field text-sm',
    'has-[:focus]:border-control-hover has-[:focus]:focus-ring has-disabled:cursor-not-allowed has-disabled:text-foreground-muted transition-colors duration-200',
    'has-[aria-[invalid=true]]:bg-destructive-200 has-[aria-[invalid=true]]:border-destructive-400 has-[aria-[invalid=true]]:hover:border-destructive has-[aria-[invalid=true]]:focus:border-destructive has-[aria-[invalid=true]]:focus-visible:border-destructive'
  ),
  {
    variants: {
      size: {
        tiny: `${SIZE.text['tiny']} ${SIZE.padding['tiny']} ${SIZE.height['tiny']} ${SIZE.minHeight['tiny']}`,
        small: `${SIZE.text['small']} ${SIZE.padding['small']} ${SIZE.height['small']} ${SIZE.minHeight['small']}`,
        medium: `${SIZE.text['medium']} ${SIZE.padding['medium']} ${SIZE.height['medium']} ${SIZE.minHeight['medium']}`,
        large: `${SIZE.text['large']} ${SIZE.padding['large']} ${SIZE.height['large']} ${SIZE.minHeight['large']}`,
        xlarge: `${SIZE.text['xlarge']} ${SIZE.padding['xlarge']} ${SIZE.height['xlarge']} ${SIZE.minHeight['xlarge']}`,
      },
      wrapBadges: {
        true: 'flex-wrap h-auto',
      },
    },
    // Override the y padding to avoid the container growing when a badge is present and flex-wrap is enabled
    compoundVariants: [
      {
        size: 'tiny',
        wrapBadges: true,
        class: 'px-2.5 py-1',
      },
      {
        size: 'small',
        wrapBadges: true,
        class: 'px-3 py-1',
      },
      {
        size: 'medium',
        wrapBadges: true,
        class: 'px-4 py-1',
      },
      {
        size: 'large',
        wrapBadges: true,
        class: 'px-4 py-1',
      },
      {
        size: 'xlarge',
        wrapBadges: true,
        class: 'px-6 py-1',
      },
    ],
    defaultVariants: {
      size: SIZE_VARIANTS_DEFAULT,
    },
  }
)

const DefaultCanAddValue = () => true
export const DefaultValueSeparators = [',', ' ']

type TextArrayFieldContextValue = {
  disabled: boolean
  readOnly: boolean
  values: Array<string>
  addValue: (value: string) => void
  removeValue: (index: number) => void
  size: VariantProps<typeof TextArrayFieldVariants>['size']
}

const TextArrayFieldContext = React.createContext<TextArrayFieldContextValue | null>(null)

export const useTextArrayField = () => {
  const context = React.useContext(TextArrayFieldContext)
  if (context == null) {
    throw new Error('useTextArrayField must be used inside a TextArrayField component')
  }
  return context
}

export const TextArrayField = ({
  children,
  className,
  disabled,
  values: valuesProp,
  onValueAdded,
  onValueChange,
  readOnly,
  size = 'small',
  wrapBadges = false,
  ...props
}: TextArrayFieldProps) => {
  const [uncontrolledValues, setUncontrolledValues] = React.useState<Array<string>>([])
  const values = valuesProp ?? uncontrolledValues

  const context = React.useMemo(() => {
    const addValue = (value: string) => {
      let canAddValue = onValueAdded ? onValueAdded(value, values) : true
      if (!canAddValue) return

      const newValues = values.concat([value])
      if (valuesProp == null) {
        setUncontrolledValues(newValues)
      }
      onValueChange?.(newValues)
    }

    const removeValue = (index: number) => {
      const newValues = values.filter((_, i) => i !== index)
      if (valuesProp == null) {
        setUncontrolledValues(newValues)
      }
      onValueChange?.(newValues)
    }

    return {
      addValue,
      disabled: !!disabled,
      readOnly: !!readOnly,
      removeValue,
      size,
      values,
    }
  }, [values, size])

  return (
    <div className={cn(TextArrayFieldVariants({ className, size, wrapBadges }))} {...props}>
      <TextArrayFieldContext.Provider value={context}>{children}</TextArrayFieldContext.Provider>
    </div>
  )
}

export const preventDuplicates =
  (caseSensitive = false) =>
  (value: string, values: Array<string>) => {
    return !values.some((v) => {
      if (caseSensitive) return v === value
      return v.toLowerCase() === value.toLowerCase()
    })
  }

const TextArrayFieldInputVariants = cva(
  cn(
    'p-0 grow flex bg-transparent border-none focus:outline-hidden focus:border-none focus:shadow-[none] placeholder:text-foreground-muted read-only:text-foreground-light'
  ),
  {
    variants: {
      size: {
        ...SIZE.text,
      },
    },
    defaultVariants: {
      size: SIZE_VARIANTS_DEFAULT,
    },
  }
)

export interface TextArrayFieldInputProps extends React.DetailedHTMLProps<
  React.InputHTMLAttributes<HTMLInputElement>,
  HTMLInputElement
> {
  canAddValue?: (value: string) => boolean
  disableAddOnBlur?: boolean
  valueSeparator?: Array<string>
}

export default function mergeRefs<T = any>(
  ...refs: Array<React.ForwardedRef<T> | undefined>
): React.RefCallback<T> {
  return (node: T) => {
    for (const ref of refs) {
      if (ref) {
        if (typeof ref === 'function') ref(node)
        if ('current' in ref) ref.current = node
      }
    }
  }
}

export const TextArrayFieldInput = ({
  canAddValue = DefaultCanAddValue,
  disableAddOnBlur,
  onBlur,
  onKeyDown,
  onKeyUp,
  valueSeparator = DefaultValueSeparators,
  ref,
  ...props
}: TextArrayFieldInputProps) => {
  const { addValue, disabled, readOnly, removeValue, size, values } = useTextArrayField()
  const inputRef = React.useRef<HTMLInputElement>(null)
  const cancelNextDelete = React.useRef(false)

  const handleAddValue = (value: string) => {
    if (value == null || value.length === 0) return
    if (DefaultValueSeparators.includes(value)) return
    addValue(value)
    if (inputRef.current != null) {
      inputRef.current.value = ''
    }
  }

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    // When users just deleted the last character remaining in the input, we don't want to delete any of the enterred value
    if (event.currentTarget.value.length === 0) {
      cancelNextDelete.current = true
    }
  }

  const handleInputKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (inputRef.current != null) {
      const inputValue = inputRef.current.value
      // Prevent form submission if a value is added
      if (inputValue.length > 0 && event.key === 'Enter') {
        event.preventDefault()
        event.stopPropagation()
      }
    }
    onKeyDown?.(event)
  }

  const handleInputKeyUp = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (inputRef.current != null) {
      const inputValue = inputRef.current.value

      if (valueSeparator.includes(event.key)) {
        // Remove the last character as we don't want to include the separator in the added value
        const inputValueWithoutSeparator = inputValue.substring(0, inputValue.length - 1)
        if (canAddValue(inputValueWithoutSeparator)) {
          handleAddValue(inputValueWithoutSeparator)
          return
        }
      }

      switch (event.key) {
        case 'Backspace':
        case 'Delete':
          if (values.length > 0 && inputValue.length === 0) {
            if (cancelNextDelete.current) {
              cancelNextDelete.current = false
              return
            }

            removeValue(values.length - 1)
          }
          break
        case 'Enter':
          if (inputValue && canAddValue(inputValue)) {
            handleAddValue(inputValue)
          }
          break
      }
    }
    onKeyUp?.(event)
  }

  const handleInputBlur = (event: React.FocusEvent<HTMLInputElement>) => {
    if (inputRef.current != null) {
      const inputValue = inputRef.current.value
      if (!disableAddOnBlur && inputValue.length > 0 && canAddValue(inputValue)) {
        handleAddValue(inputValue)
      }
    }
    onBlur?.(event)
  }

  return (
    <input
      className={TextArrayFieldInputVariants({ size })}
      ref={mergeRefs(inputRef, ref)}
      onBlur={handleInputBlur}
      onChange={handleInputChange}
      onKeyDown={handleInputKeyDown}
      onKeyUp={handleInputKeyUp}
      disabled={disabled}
      readOnly={readOnly}
      {...props}
    />
  )
}

export const TextArrayFieldValues = ({ badgeLimit }: { badgeLimit?: number }) => {
  const { disabled, readOnly, removeValue, values } = useTextArrayField()
  const visibleValues = values.slice(0, badgeLimit)
  const invisibleValues = badgeLimit ? values.slice(badgeLimit).length : 0

  return (
    <>
      {visibleValues.map((value, index) => (
        <Badge key={index} className="normal-case rounded-xs relative h-full">
          {value}
          <button
            type="button"
            disabled={disabled || readOnly}
            aria-label={`Delete ${value}`}
            className="disabled:text-foreground-lighter/50 focus:outline-brand-400 dark:focus:outline-brand-500 focus:outline-2 focus:outline-offset-1 rounded-full"
            onClick={() => {
              if (disabled || readOnly) return
              removeValue(index)
            }}
          >
            <XIcon size={12} />
          </button>
        </Badge>
      ))}
      {invisibleValues ? (
        <Badge className="normal-case rounded-xs">+{invisibleValues}</Badge>
      ) : null}
    </>
  )
}
