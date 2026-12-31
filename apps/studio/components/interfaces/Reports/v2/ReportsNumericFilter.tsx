import { ChevronDownIcon } from 'lucide-react'
import { useEffect, useId, useRef, useState } from 'react'
import {
  Button,
  cn,
  Label,
  Popover,
  PopoverContent,
  PopoverTrigger,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from 'ui'
import { Input } from 'ui-patterns/DataInputs/Input'
import { z } from 'zod'

const OPERATOR_LABELS = {
  '=': 'Equals',
  '>=': 'Greater than or equal to',
  '<=': 'Less than or equal to',
  '>': 'Greater than',
  '<': 'Less than',
  '!=': 'Not equal to',
} satisfies Record<ComparisonOperator, string>

const comparisonOperatorSchema = z.enum(['=', '>=', '<=', '>', '<', '!='])
export type ComparisonOperator = z.infer<typeof comparisonOperatorSchema>

export const numericFilterSchema = z.object({
  operator: comparisonOperatorSchema,
  value: z.number(),
})
export type NumericFilter = z.infer<typeof numericFilterSchema>

interface ReportsNumericFilterProps {
  label: string
  value: NumericFilter | null
  onChange: (value: NumericFilter | null) => void
  operators?: ComparisonOperator[]
  defaultOperator?: ComparisonOperator
  placeholder?: string
  min?: number
  max?: number
  step?: number | 'any'
  isLoading?: boolean
  className?: string
}

export const ReportsNumericFilter = ({
  label,
  value,
  onChange,
  operators = ['=', '>=', '<=', '>', '<', '!='],
  defaultOperator = '=',
  placeholder = 'Enter value',
  min,
  max,
  step = 1,
  isLoading = false,
  className,
}: ReportsNumericFilterProps) => {
  const formId = useId()
  const inputRef = useRef<HTMLInputElement>(null)
  const [open, setOpen] = useState(false)
  const appliedOperator = value?.operator ?? defaultOperator
  const appliedValue = value?.value.toString() ?? ''
  const [operator, setOperator] = useState(appliedOperator)
  const [inputValue, setInputValue] = useState(appliedValue)

  const isActive = value !== null

  const handleApply = () => {
    onChange(inputValue === '' ? null : { operator, value: Number(inputValue) })
    setOpen(false)
  }

  const getDisplayValue = () => {
    if (value) {
      return `${value.operator} ${value.value}`
    }
    return ''
  }

  const handleOperatorChange = (nextOperator: ComparisonOperator) => {
    setOperator(nextOperator)
    if (inputValue === '') setInputValue('0')
  }

  const resetDraft = (nextOperator: ComparisonOperator, nextValue: string) => {
    setOperator(nextOperator)
    setInputValue(nextValue)

    // An incomplete number like "5e" already reads as '', so React can skip clearing it.
    if (nextValue === '' && inputRef.current?.validity.badInput) {
      inputRef.current.value = ''
    }
  }

  useEffect(() => {
    if (open) resetDraft(appliedOperator, appliedValue)
  }, [open, appliedOperator, appliedValue])

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant={isActive ? 'default' : 'outline'}
          className={cn(
            'min-w-20 border-dashed relative group justify-between',
            { 'border-solid': isActive },
            className
          )}
          iconRight={<ChevronDownIcon size={14} />}
        >
          <span>
            {label}
            {getDisplayValue() && (
              <span className="ml-1 text-xs font-mono text-foreground-light">
                {getDisplayValue()}
              </span>
            )}
          </span>
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="p-0 w-72">
        <form
          id={formId}
          onSubmit={(e) => {
            e.preventDefault()
            handleApply()
          }}
          className="px-3 py-3 flex flex-col gap-y-3"
        >
          <div className="flex flex-col gap-y-1">
            <Label className="text-xs">Operator</Label>
            <Select value={operator} onValueChange={handleOperatorChange}>
              <SelectTrigger className="text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {operators.map((op) => (
                  <SelectItem key={op} value={op} className="text-xs flex items-center">
                    <span className="font-mono">{op}</span>
                    <span className="text-foreground-light ml-2">{OPERATOR_LABELS[op]}</span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col gap-y-1">
            <Label className="text-xs">Value</Label>
            <Input
              ref={inputRef}
              autoFocus
              type="number"
              placeholder={placeholder}
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              min={min}
              max={max}
              step={step}
            />
            {(min !== undefined || max !== undefined) && (
              <p className="text-xs text-foreground-light">
                {min !== undefined && max !== undefined
                  ? `Range: ${min} - ${max}`
                  : min !== undefined
                    ? `Min: ${min}`
                    : `Max: ${max}`}
              </p>
            )}
          </div>
        </form>

        <div className="flex items-center justify-end gap-2 border-t border-default p-2">
          <Button size="tiny" variant="outline" onClick={() => resetDraft(defaultOperator, '')}>
            Clear
          </Button>
          <Button loading={isLoading} size="tiny" variant="primary" form={formId} type="submit">
            Apply
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  )
}
