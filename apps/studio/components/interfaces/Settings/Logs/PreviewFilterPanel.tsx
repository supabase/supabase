import { useLocation } from '@tanstack/react-router'
import { useParams } from 'common'
import { EyeIcon, EyeOffIcon, RefreshCwIcon, SearchIcon, TerminalIcon, XIcon } from 'lucide-react'
import { useEffect, useState, type RefObject } from 'react'
import {
  Button,
  cn,
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from 'ui'

import {
  FILTER_OPTIONS,
  LOG_ROUTES_WITH_REPLICA_SUPPORT,
  LogsTableName,
  PREVIEWER_DATEPICKER_HELPERS,
} from './Logs.constants'
import { DatePickerValue, LogsDatePicker } from './Logs.DatePickers'
import type { Filters, LogSearchCallback, LogTemplate } from './Logs.types'
import LogsFilterPopover from './LogsFilterPopover'
import { DatabaseSelector } from '@/components/ui/DatabaseSelector'
import { DownloadResultsButton } from '@/components/ui/DownloadResultsButton'
import { DynamicLink } from '@/components/ui/DynamicLink'
import { OpenLogsQueryButton } from '@/components/ui/OpenLogsQueryButton'
import { ShortcutTooltip } from '@/components/ui/ShortcutTooltip'
import { type TimeRange } from '@/data/content/notebooks/notebook-schema'
import { useLoadBalancersQuery } from '@/data/read-replicas/load-balancers-query'
import { useLogsQueryDestination } from '@/hooks/analytics/useOpenLogsQuery'
import { useRoutePattern } from '@/hooks/misc/useRoutePattern'
import { IS_PLATFORM } from '@/lib/constants'
import { onSearchInputEscape } from '@/lib/keyboard'
import { SHORTCUT_IDS } from '@/state/shortcuts/registry'
import { useShortcut } from '@/state/shortcuts/useShortcut'

/**
 * Where the panel's query opens: a new query in Explorer or the SQL editor when the logs query
 * source is on, otherwise the old Logs Explorer.
 */
type PreviewExploreQuery =
  | { kind: 'logs_explorer'; href: string }
  | { kind: 'editor'; sql: string; timeRange: TimeRange }

interface PreviewFilterPanelProps {
  defaultSearchValue?: string
  defaultToValue?: string
  defaultFromValue?: string
  templates?: any
  isLoading: boolean
  newCount: number
  onRefresh?: () => void
  onSearch?: LogSearchCallback
  exploreQuery: PreviewExploreQuery
  onSelectTemplate: (template: LogTemplate) => void
  table: LogsTableName
  condensedLayout: Boolean
  isShowingEventChart: boolean
  onToggleEventChart: () => void
  csvData?: unknown[]
  onFiltersChange: (filters: Filters) => void
  filters: Filters
  onSelectedDatabaseChange: (id: string) => void
  className?: string
  selectedDatePickerValue: DatePickerValue
  setSelectedDatePickerValue: (value: DatePickerValue) => void
  searchInputRef?: RefObject<HTMLInputElement | null>
}

/**
 * Logs control panel header + wrapper
 */
export const PreviewFilterPanel = ({
  isLoading,
  newCount,
  onRefresh,
  onSearch = () => {},
  defaultSearchValue = '',
  exploreQuery,
  condensedLayout,
  isShowingEventChart,
  onToggleEventChart,
  csvData,
  onFiltersChange,
  filters,
  table,
  onSelectedDatabaseChange,
  className,
  selectedDatePickerValue,
  setSelectedDatePickerValue,
  searchInputRef,
}: PreviewFilterPanelProps) => {
  const routePattern = useRoutePattern()
  const pathname = useLocation({ select: (location) => location.pathname })
  const { ref } = useParams()
  const [search, setSearch] = useState('')
  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false)

  useShortcut(SHORTCUT_IDS.LOGS_PREVIEW_TOGGLE_DATE_PICKER, () =>
    setIsDatePickerOpen((prev) => !prev)
  )

  const logName = pathname.split('/').pop()

  const { data: loadBalancers } = useLoadBalancersQuery({ projectRef: ref })

  // [Joshen] These are the routes tested that can show replica logs
  const showDatabaseSelector = IS_PLATFORM && LOG_ROUTES_WITH_REPLICA_SUPPORT.includes(routePattern)

  const hasEdits = search !== defaultSearchValue

  const handleInputSearch = (query: string) => onSearch('search-input-change', { query })

  // Sync local state with provided default value
  useEffect(() => {
    if (search !== defaultSearchValue) {
      setSearch(defaultSearchValue)
    }
  }, [defaultSearchValue])

  return (
    <div
      className={cn(
        'flex w-full items-center justify-between overflow-x-scroll no-scrollbar h-[calc(var(--header-height)-1px)]',
        condensedLayout ? ' p-3' : '',
        className
      )}
    >
      <div className="flex flex-row items-center gap-x-2 mr-2">
        <form
          id="log-panel-search"
          onSubmit={(e) => {
            // prevent redirection
            e.preventDefault()
            handleInputSearch(search)
          }}
        >
          <InputGroup className="w-60">
            <ShortcutTooltip
              shortcutId={SHORTCUT_IDS.LIST_PAGE_FOCUS_SEARCH}
              label="Search logs"
              side="bottom"
            >
              <InputGroupInput
                ref={searchInputRef}
                size="tiny"
                placeholder="Search events"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={onSearchInputEscape(search, (next) => {
                  setSearch(next)
                  handleInputSearch(next)
                })}
                onBlur={(e: React.FocusEvent<HTMLInputElement>) => {
                  setSearch(e.target.value)
                  handleInputSearch(e.target.value)
                }}
              />
            </ShortcutTooltip>
            <InputGroupAddon>
              <SearchIcon />
            </InputGroupAddon>
            <InputGroupAddon align="inline-end">
              <div className="flex items-center gap-x-1">
                {hasEdits && (
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <InputGroupButton variant="text" onClick={() => handleInputSearch(search)}>
                        <span>↲</span>
                      </InputGroupButton>
                    </TooltipTrigger>
                    <TooltipContent side="bottom">Search for events</TooltipContent>
                  </Tooltip>
                )}

                {search.length > 0 && (
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <InputGroupButton
                        variant="text"
                        onClick={() => {
                          setSearch('')
                          handleInputSearch('')
                        }}
                      >
                        <XIcon />
                      </InputGroupButton>
                    </TooltipTrigger>
                    <TooltipContent side="bottom">Clear search</TooltipContent>
                  </Tooltip>
                )}
              </div>
            </InputGroupAddon>
          </InputGroup>
        </form>

        <ShortcutTooltip shortcutId={SHORTCUT_IDS.LOGS_PREVIEW_REFRESH} side="bottom">
          <Button
            aria-label="Refresh logs"
            title="refresh"
            className="px-1.5"
            icon={
              <div className="relative">
                {newCount > 0 && (
                  <div className="absolute -top-3 -right-3 flex items-center justify-center">
                    <div className="absolute h-4 w-4 animate-ping rounded-full bg-primary-bright opacity-60"></div>
                    <div className="relative z-10 flex h-4 min-w-4 items-center justify-center rounded-full bg-brand-500 px-1 text-[10px] font-medium leading-none text-white">
                      {newCount > 1000 ? `${Math.floor(newCount / 100) / 10}K` : newCount}
                    </div>
                  </div>
                )}
                <RefreshCwIcon />
              </div>
            }
            loading={isLoading}
            disabled={isLoading}
            onClick={onRefresh}
          />
        </ShortcutTooltip>

        <LogsDatePicker
          helpers={PREVIEWER_DATEPICKER_HELPERS}
          onSubmit={(vals) => {
            onSearch('datepicker-change', { to: vals.to, from: vals.from })
            setSelectedDatePickerValue(vals)
          }}
          value={selectedDatePickerValue}
          open={isDatePickerOpen}
          onOpenChange={setIsDatePickerOpen}
        />

        {FILTER_OPTIONS[table] !== undefined && (
          <div className="flex items-center">
            {FILTER_OPTIONS[table] &&
              Object.values(FILTER_OPTIONS[table]).map((x, i: number) => {
                const classes = []

                if (Object.values(FILTER_OPTIONS[table]).length >= 2) {
                  if (i === 0) {
                    classes.push('rounded-tr-none rounded-br-none')
                  } else if (i === Object.values(FILTER_OPTIONS[table]).length - 1) {
                    classes.push('rounded-tl-none rounded-bl-none')
                  } else {
                    classes.push('rounded-none')
                  }
                }

                const lastItemIndex = Object.values(FILTER_OPTIONS[table]).length - 1
                const align = i === 0 ? 'start' : i === lastItemIndex ? 'end' : 'center'

                return (
                  <LogsFilterPopover
                    buttonClassName={classes.join(' ')}
                    key={`${x.key}-filter`}
                    options={x}
                    onFiltersChange={onFiltersChange}
                    filters={filters}
                    align={align}
                  />
                )
              })}
          </div>
        )}
        <div className="flex items-center space-x-2">
          <ShortcutTooltip shortcutId={SHORTCUT_IDS.LOGS_PREVIEW_TOGGLE_CHART} side="bottom">
            <Button
              onClick={() => onToggleEventChart()}
              icon={isShowingEventChart ? <EyeIcon /> : <EyeOffIcon />}
            >
              Chart
            </Button>
          </ShortcutTooltip>
        </div>
        {Boolean(csvData) && (
          <DownloadResultsButton
            iconOnly
            variant="default"
            align="center"
            results={csvData ?? []}
            fileName={`supabase-${logName}-${ref}.csv`}
          />
        )}
      </div>

      {showDatabaseSelector ? (
        <div className="flex items-center justify-center gap-x-2">
          {exploreQuery.kind === 'editor' && (
            <OpenInEditorIconButton sql={exploreQuery.sql} timeRange={exploreQuery.timeRange} />
          )}
          {exploreQuery.kind === 'logs_explorer' && (
            <Tooltip>
              <TooltipTrigger asChild>
                <Button asChild className="px-1.5" icon={<TerminalIcon />}>
                  <DynamicLink href={exploreQuery.href} />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="bottom" className="text-xs">
                Open query in Logs Explorer
              </TooltipContent>
            </Tooltip>
          )}
          <DatabaseSelector
            onSelectId={onSelectedDatabaseChange}
            additionalOptions={
              table === LogsTableName.EDGE
                ? (loadBalancers ?? []).length > 0
                  ? [{ id: `${ref}-all`, name: 'API Load Balancer' }]
                  : []
                : []
            }
          />
        </div>
      ) : (
        <>
          {exploreQuery.kind === 'editor' && (
            <OpenLogsQueryButton sql={exploreQuery.sql} timeRange={exploreQuery.timeRange}>
              Explore via query
            </OpenLogsQueryButton>
          )}
          {exploreQuery.kind === 'logs_explorer' && (
            <Button asChild>
              <DynamicLink href={exploreQuery.href}>Explore via query</DynamicLink>
            </Button>
          )}
        </>
      )}
    </div>
  )
}

interface OpenInEditorProps {
  sql: string
  timeRange: TimeRange
}

const OpenInEditorIconButton = ({ sql, timeRange }: OpenInEditorProps) => {
  const label = `Open query in ${useLogsQueryDestination()}`

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <OpenLogsQueryButton
          sql={sql}
          timeRange={timeRange}
          className="px-1.5"
          icon={<TerminalIcon />}
          aria-label={label}
        />
      </TooltipTrigger>
      <TooltipContent side="bottom" className="text-xs">
        {label}
      </TooltipContent>
    </Tooltip>
  )
}
