import {
  Button,
  cn,
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from 'ui'

import {
  DEFAULT_DELIVERY_FILTERS,
  DELIVERY_RESPONSE_OPTIONS,
  DELIVERY_STATUS_OPTIONS,
  DELIVERY_TIME_RANGE_OPTIONS,
  hasActiveDeliveryFilters,
  type DeliveryFilters,
} from './PlatformWebhooksDeliveryFilters.utils'

interface FilterSelectProps<T extends string> {
  label: string
  value: T
  options: { value: T; label: string }[]
  onChange: (value: T) => void
}

const FilterSelect = <T extends string>({
  label,
  value,
  options,
  onChange,
}: FilterSelectProps<T>) => {
  const selectedOption = options.find((option) => option.value === value)

  return (
    <Select
      value={value}
      onValueChange={(nextValue) => {
        // The select hands back a plain string, so look the option up to get its typed value
        const nextOption = options.find((option) => option.value === nextValue)
        if (nextOption) onChange(nextOption.value)
      }}
    >
      <SelectTrigger
        size="tiny"
        aria-label={label}
        className={cn('w-40 bg-transparent!', value === options[0].value && 'border-dashed')}
      >
        <SelectValue>{selectedOption?.label}</SelectValue>
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value} className="text-xs">
              {option.label}
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  )
}

interface PlatformWebhooksDeliveryFiltersProps {
  filters: DeliveryFilters
  onFiltersChange: (filters: DeliveryFilters) => void
}

export const PlatformWebhooksDeliveryFilters = ({
  filters,
  onFiltersChange,
}: PlatformWebhooksDeliveryFiltersProps) => {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <FilterSelect
        label="Filter by status"
        value={filters.status}
        options={DELIVERY_STATUS_OPTIONS}
        onChange={(status) => onFiltersChange({ ...filters, status })}
      />
      <FilterSelect
        label="Filter by response"
        value={filters.response}
        options={DELIVERY_RESPONSE_OPTIONS}
        onChange={(response) => onFiltersChange({ ...filters, response })}
      />
      <FilterSelect
        label="Filter by time"
        value={filters.timeRange}
        options={DELIVERY_TIME_RANGE_OPTIONS}
        onChange={(timeRange) => onFiltersChange({ ...filters, timeRange })}
      />
      {hasActiveDeliveryFilters(filters) && (
        <Button
          variant="text"
          size="tiny"
          onClick={() => onFiltersChange(DEFAULT_DELIVERY_FILTERS)}
        >
          Clear filters
        </Button>
      )}
    </div>
  )
}
