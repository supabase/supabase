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
  type DeliveryEventTypeFilter,
  type DeliveryFilters,
} from './PlatformWebhooksDeliveryFilters.utils'

interface FilterSelectProps<T extends string> {
  label: string
  value: T
  options: { value: T; label: string }[]
  className?: string
  onChange: (value: T) => void
}

const FilterSelect = <T extends string>({
  label,
  value,
  options,
  className,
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
        className={cn(
          'w-40 bg-transparent!',
          value === options[0].value && 'border-dashed',
          className
        )}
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
  // Only the events this scope can deliver, so a project page doesn't offer organization events
  eventTypes: Exclude<DeliveryEventTypeFilter, 'all'>[]
  filters: DeliveryFilters
  onFiltersChange: (filters: DeliveryFilters) => void
}

export const PlatformWebhooksDeliveryFilters = ({
  eventTypes,
  filters,
  onFiltersChange,
}: PlatformWebhooksDeliveryFiltersProps) => {
  const eventTypeOptions: { value: DeliveryEventTypeFilter; label: string }[] = [
    { value: 'all', label: 'All events' },
    ...eventTypes.map((eventType) => ({ value: eventType, label: eventType })),
  ]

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
      <FilterSelect
        label="Filter by event"
        value={filters.eventType}
        options={eventTypeOptions}
        className="w-64"
        onChange={(eventType) => onFiltersChange({ ...filters, eventType })}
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
