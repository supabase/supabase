import { useQueries } from '@tanstack/react-query'
import { useParams } from 'common'
import { LoaderCircleIcon, SearchIcon } from 'lucide-react'
import { parseAsString, useQueryState } from 'nuqs'
import { useEffect, useEffectEvent, useRef, useState } from 'react'
import {
  FilterBar,
  type CustomOptionProps,
  type FilterBarHandle,
  type FilterGroup,
} from 'ui-patterns/FilterBar'

import { filterFields as defaultFilterFields } from '../UnifiedLogs.fields'
import {
  getLogAttributeKey,
  isLogsFilterGroupColumnFilterId,
  logAttributeFilterId,
  logsFilterGroupColumnFilterId,
} from '../UnifiedLogs.filters'
import type { QuerySearchParamsType } from '../UnifiedLogs.types'
import { isOfferedFilter } from '../UnifiedLogs.utils'
import {
  areFilterGroupsEquivalent,
  buildAttributeFilterProperty,
  buildColumnFilterValues,
  buildFilterGroup,
  buildFilterProperties,
  collectFilterConditions,
  getLogAttributeSources,
  getUserFilterValue,
  normalizeFilterGroup,
  TIME_RANGE_PROPERTY,
  USER_PROPERTY,
} from './LogsFilterBar.utils'
import {
  parseTimeRange,
  serializeTimeRange,
} from '@/components/interfaces/Settings/Logs/Logs.timeRange'
import { searchAuthUsers } from '@/components/interfaces/UserJourneys/UserJourneys.queries'
import { DataTableFilterTimerange } from '@/components/ui/DataTable/DataTableFilters/DataTableFilterTimerange'
import { useDataTable } from '@/components/ui/DataTable/providers/DataTableProvider'
import { otelLogKeysQueryOptions } from '@/data/logs/otel-log-keys-query'
import { useUnifiedLogsBackend } from '@/data/logs/unified-logs-infinite-query'
import { useFilterBarAiAction } from '@/hooks/misc/useFilterBarAiAction'
import { useSelectedProjectQuery } from '@/hooks/misc/useSelectedProject'
import { UUID_REGEX } from '@/lib/constants'
import { SHORTCUT_IDS } from '@/state/shortcuts/registry'
import { useShortcut } from '@/state/shortcuts/useShortcut'

const TimeRangeOption = ({ onChange }: CustomOptionProps) => (
  <DataTableFilterTimerange
    label="Time range"
    value={TIME_RANGE_PROPERTY}
    type="timerange"
    variant="inline"
    onChange={(range) => onChange(serializeTimeRange(range))}
  />
)

interface LogsFilterBarProps {
  offeredFilters?: readonly string[]
}

export const LogsFilterBar = ({ offeredFilters }: LogsFilterBarProps) => {
  const { ref: projectRef } = useParams()
  const { data: project } = useSelectedProjectQuery()
  const { table, filterFields, columnFilters, isFetching, searchParameters } = useDataTable<
    unknown,
    unknown,
    QuerySearchParamsType
  >()
  const isOtel = useUnifiedLogsBackend(searchParameters)

  useShortcut(SHORTCUT_IDS.UNIFIED_LOGS_FOCUS_FILTER, () => filterBarRef.current?.focus(), {
    registerInCommandMenu: true,
  })

  const filterBarRef = useRef<FilterBarHandle>(null)
  const [freeformText, setFreeformText] = useState('')
  const [hasFocusedFilterBar, setHasFocusedFilterBar] = useState(false)

  // [Joshen] We're separately declaring useQueryState for user here, as there's no "user" column
  // in the Tanstack table.
  const [user, setUser] = useQueryState(USER_PROPERTY, parseAsString)

  // A UUID is matched exactly rather than searched (it's already a resolved id, not a keyword).
  const searchUserOptions = async (search?: string) => {
    const value = search?.trim() ?? ''
    if (UUID_REGEX.test(value)) return [{ label: value, value }]
    if (!projectRef) return []
    const users = await searchAuthUsers(projectRef, project?.connectionString ?? null, value).catch(
      () => []
    )
    return users.map((u) => ({ label: u.email ?? u.id, value: u.id }))
  }

  const filterProperties = buildFilterProperties({
    fields: filterFields,
    userOptions: searchUserOptions,
    timeRangeOptions: { component: TimeRangeOption },
  }).filter((property) => isOfferedFilter(property.name, offeredFilters))

  const withUserCondition = (group: FilterGroup): FilterGroup => {
    if (!user) return group
    return {
      ...group,
      conditions: [
        ...group.conditions,
        { propertyName: USER_PROPERTY, value: user, operator: '=' },
      ],
    }
  }

  const ownedFilterNames = new Set([
    ...filterProperties.map((p) => p.name).filter((name) => name !== USER_PROPERTY),
    ...columnFilters
      .filter(
        ({ id }) =>
          !isLogsFilterGroupColumnFilterId(id) &&
          !defaultFilterFields.some((field) => field.value === id)
      )
      .map(({ id }) => id),
  ])

  const [filters, setFilters] = useState<FilterGroup>(() =>
    withUserCondition(buildFilterGroup(columnFilters, ownedFilterNames))
  )

  const canDiscoverAttributes = isOtel && !!projectRef && hasFocusedFilterBar
  const sources = getLogAttributeSources(searchParameters)
  const keyQueries = useQueries({
    queries: sources.map((source) => ({
      ...otelLogKeysQueryOptions({ projectRef: projectRef ?? '', source }),
      enabled: canDiscoverAttributes,
    })),
  })
  let attributeDiscoveryStatus = ''
  if (canDiscoverAttributes) {
    if (keyQueries.some(({ isFetching }) => isFetching)) {
      attributeDiscoveryStatus = 'Loading log attributes.'
    } else if (keyQueries.some(({ isError }) => isError)) {
      attributeDiscoveryStatus = 'Some log attributes could not be loaded.'
    } else if (keyQueries.length > 0 && keyQueries.every(({ isSuccess }) => isSuccess)) {
      attributeDiscoveryStatus = 'Log attributes loaded.'
    }
  }
  const discoveredAttributeKeys = keyQueries.flatMap(({ data }) => data ?? [])
  const attributeKeys = new Set(discoveredAttributeKeys)
  if (isOtel && freeformText.trim()) attributeKeys.add(freeformText.trim())
  for (const condition of collectFilterConditions(filters)) {
    const key = getLogAttributeKey(condition.propertyName)
    if (key !== undefined) attributeKeys.add(key)
  }
  const legacyAttributeIds = columnFilters
    .filter(
      ({ id }) =>
        id !== USER_PROPERTY &&
        !isLogsFilterGroupColumnFilterId(id) &&
        getLogAttributeKey(id) === undefined &&
        !defaultFilterFields.some((field) => field.value === id)
    )
    .map(({ id }) => id)
  const attributeIds = isOtel ? [...attributeKeys].map(logAttributeFilterId) : []
  const attributeProperties = [...attributeIds, ...legacyAttributeIds].map(
    buildAttributeFilterProperty
  )

  const hasTimeRangeFilter = filters.conditions.some(
    (condition) => 'propertyName' in condition && condition.propertyName === TIME_RANGE_PROPERTY
  )
  const filterPropertiesWithAvailability = [...filterProperties, ...attributeProperties].map(
    (property) => ({
      ...property,
      isAvailable: property.name !== TIME_RANGE_PROPERTY || !hasTimeRangeFilter,
    })
  )

  // Read latest values without making the effect depend on their (per-render) identity.
  const syncFromColumnFilters = useEffectEvent(() => {
    const applied = withUserCondition(buildFilterGroup(columnFilters, ownedFilterNames))
    // Keep what's on screen when it already applies the same filters, so a group toggled to
    // AND (which merges into the root once applied) stays put and can be toggled back.
    setFilters((current) => (areFilterGroupsEquivalent(current, applied) ? current : applied))
  })

  const applyUser = (raw: string | undefined) => {
    const value = raw?.trim() ?? ''
    setUser(value || null)
  }

  // Nested OR groups are supported; anything the URL can't express (an AND group inside an OR
  // group) or that is still incomplete isn't applied.
  const onApply = (next: FilterGroup) => {
    const normalized = normalizeFilterGroup(next)
    if (!normalized) return

    const timeRangeCondition = normalized.conditions.find(
      (condition) => condition.propertyName === TIME_RANGE_PROPERTY
    )
    const timeRange = parseTimeRange(timeRangeCondition?.value)
    if (timeRangeCondition && !timeRange) return

    applyUser(getUserFilterValue(normalized.conditions))
    const columnFilterValues = buildColumnFilterValues(normalized.conditions)
    table.setColumnFilters((current) => [
      ...current.filter(
        ({ id }) => !ownedFilterNames.has(id) && !isLogsFilterGroupColumnFilterId(id)
      ),
      ...Array.from(columnFilterValues, ([id, value]) => ({ id, value })),
      ...normalized.groups.map((value, index) => ({
        id: logsFilterGroupColumnFilterId(index),
        value,
      })),
      ...(timeRange ? [{ id: TIME_RANGE_PROPERTY, value: timeRange }] : []),
    ])
  }

  useEffect(() => {
    syncFromColumnFilters()
  }, [columnFilters, user])

  // Only fields the AI can fill in from a prompt. The typed text is offered as an attribute for
  // manual filtering, but it isn't a real one, so it stays out; so do User, which needs a
  // resolved user id, and Time range, whose value has its own format.
  const aiFilterProperties = [
    ...filterProperties.filter(
      (property) => property.name !== USER_PROPERTY && property.name !== TIME_RANGE_PROPERTY
    ),
    ...(isOtel ? discoveredAttributeKeys.map(logAttributeFilterId) : []).map(
      buildAttributeFilterProperty
    ),
  ]
  const { actions, isGenerating } = useFilterBarAiAction({
    filterProperties: aiFilterProperties,
    // Generated filters are complete, so apply them now rather than waiting for a blur.
    onGenerate: (generated) => {
      setFilters(generated)
      onApply(generated)
      setFreeformText('')
    },
  })
  const isLoading = isFetching || isGenerating

  return (
    <div onFocusCapture={() => setHasFocusedFilterBar(true)}>
      <span role="status" aria-live="polite" aria-atomic="true" className="sr-only">
        {attributeDiscoveryStatus}
      </span>
      <FilterBar
        ref={filterBarRef}
        variant="pill"
        freeformDefaultProperty="event_message"
        supportsOperators={isOtel}
        defaultGroupOperator="OR"
        newGroupPosition="top"
        isRootOperatorLocked
        className="bg-transparent border-0 [&>div>div>div>input]:!text-xs"
        filterProperties={filterPropertiesWithAvailability}
        freeformText={freeformText}
        filters={filters}
        onFilterChange={setFilters}
        onApply={onApply}
        onFreeformTextChange={setFreeformText}
        actions={actions}
        isLoading={isLoading}
        icon={
          isLoading ? (
            <LoaderCircleIcon className="h-4 w-4 animate-spin text-foreground-muted opacity-50" />
          ) : (
            <SearchIcon className="text-foreground-muted w-4 h-4 sticky" />
          )
        }
      />
    </div>
  )
}
