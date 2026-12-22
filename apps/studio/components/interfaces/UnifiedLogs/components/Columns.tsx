import { ColumnDef } from '@tanstack/react-table'
import { Checkbox, cn, Tooltip, TooltipContent, TooltipTrigger } from 'ui'

import { STATUS_CODE_LABELS } from '../UnifiedLogs.constants'
import { ColumnFilterSchema, ColumnSchema } from '../UnifiedLogs.schema'
import { getEventMessageDisplay } from '../UnifiedLogs.utils'
import { HoverCardTimestamp } from './HoverCardTimestamp'
import { LogLevelDot } from './LogLevelDot'
import { LogsCellFilter } from './LogsCellFilter'
import { LogTypeIcon } from './LogTypeIcon'
import { DataTableColumnStatusCode } from '@/components/ui/DataTable/DataTableColumn/DataTableColumnStatusCode'
import { useDataTable } from '@/components/ui/DataTable/providers/DataTableProvider'

/**
 * Determines if a column should be hidden based on its values in the data.
 * Returns true if all values for the specified columnKey are empty, null, or undefined.
 * Returns false if data is empty or if any value is present.
 *
 * @param data - Array of data rows to check
 * @param columnKey - The key of the column to check for emptiness
 * @returns boolean - true if column should be hidden, false otherwise
 */
function shouldHideColumn(data: ColumnSchema[], columnKey: keyof ColumnSchema): boolean {
  // If there is no data or the data array is empty, do not hide the column
  if (!data || data.length === 0) return false

  // Check if every row has an empty, null, or undefined value for the given columnKey
  return data.every((row) => {
    const value = row[columnKey]
    return !value || value === '' || value === null || value === undefined
  })
}

// Generate dynamic columns based on data
export function generateDynamicColumns({
  data,
  selectable = true,
}: {
  data: ColumnSchema[]
  selectable?: boolean
}): {
  onlyPipelinesLogs: boolean
  columns: ColumnDef<ColumnSchema>[]
  columnVisibility: Record<string, boolean>
} {
  const hideMethod = shouldHideColumn(data, 'method')
  const hidePathname = shouldHideColumn(data, 'pathname')
  const hideEventMessage = shouldHideColumn(data, 'event_message')
  const hidePipelineId = shouldHideColumn(data, 'pipeline_id')
  const onlyPipelinesLogs = data.length > 0 && data.every((row) => row.log_type === 'pipelines')

  const columns: ColumnDef<ColumnSchema>[] = [
    {
      accessorKey: 'level',
      header: '',
      cell: ({ row }) =>
        selectable ? (
          <LogSelectionIndicator
            id={row.id}
            level={row.original.level}
            isSelected={row.getIsSelected()}
          />
        ) : (
          <div className="flex h-4 w-4 items-center justify-center">
            <LogLevelDot level={row.original.level} />
          </div>
        ),
      enableHiding: false,
      enableResizing: false,
      enableSorting: false,
      filterFn: () => true,
      size: 42,
      minSize: 42,
      maxSize: 42,
      meta: {
        // pl-3.5 → toggle-filter icon; pr-3 matches date pl-3 (equal gaps around the dot)
        cellClassName: 'w-[42px] min-w-[42px] pl-3.5 pr-3',
        headerClassName: 'w-[42px] min-w-[42px] pl-3.5 pr-3',
      },
    },
    // Date column - always visible
    {
      accessorKey: 'date',
      header: 'Date',
      cell: ({ row }) => {
        const date = new Date(row.getValue<ColumnSchema['date']>('date'))
        return <HoverCardTimestamp date={date} />
      },
      filterFn: () => true,
      enableResizing: false,
      enableSorting: false,
      size: 140,
      minSize: 140,
      maxSize: 140,
      meta: {
        cellClassName: 'font-mono tracking-tight w-[140px] pl-3',
        headerClassName: 'w-[140px] pl-3',
        dataType: 'date',
      },
    },
    // Log type column - always visible
    {
      accessorKey: 'log_type',
      header: '',
      cell: ({ row }) => {
        const logType = row.getValue<ColumnSchema['log_type']>('log_type')
        return (
          <div className="flex items-center justify-end gap-1">
            <LogTypeIcon type={logType} size={14} className="text-foreground-lighter" />
          </div>
        )
      },
      enableHiding: false,
      filterFn: () => true,
      enableResizing: false,
      enableSorting: false,
      size: 40,
      minSize: 40,
      maxSize: 40,
      meta: {
        cellClassName: 'w-[32px]',
        headerClassName: 'w-[32px]',
      },
    },
    // Status column - always visible
    {
      accessorKey: 'status',
      header: '',
      cell: ({ row, table }) => {
        const value = row.getValue<ColumnSchema['status']>('status')
        const label =
          value != null
            ? (STATUS_CODE_LABELS[String(value) as keyof typeof STATUS_CODE_LABELS] ??
              'Unknown status')
            : null
        return (
          <LogsCellFilter table={table} fieldValue="status" value={value} label="status">
            <div className="flex items-center gap-1">
              {/* {row.original.auth_user && (
            // to do: add auth user hover card
              <div>
                <AuthUserHoverCard authUser={row.original.auth_user} />
              </div>
            )} */}
              {label ? (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <span>
                      <DataTableColumnStatusCode
                        value={value ?? undefined}
                        level={row.getValue<ColumnSchema['level']>('level') ?? undefined}
                      />
                    </span>
                  </TooltipTrigger>
                  <TooltipContent>{label}</TooltipContent>
                </Tooltip>
              ) : (
                <DataTableColumnStatusCode
                  value={value ?? undefined}
                  level={row.getValue<ColumnSchema['level']>('level') ?? undefined}
                />
              )}
            </div>
          </LogsCellFilter>
        )
      },
      filterFn: () => true,
      enableResizing: false,
      enableSorting: false,
      size: 70,
      minSize: 70,
      maxSize: 70,
      meta: {
        cellClassName: 'w-[70px]',
        headerClassName: 'w-[70px]',
      },
    },
    // Method column - controlled by columnVisibility
    {
      accessorKey: 'method',
      header: 'Method',
      // Filtering is server-side via the `filter` URL param, like every other
      // column in this table. The built-in `arrIncludesSome` would receive the
      // wrapped { operator, values } shape and reject it.
      filterFn: (_row, _columnId, _filterValue) => true,
      cell: ({ row }) => {
        const value = row.getValue<ColumnSchema['method']>('method')
        return <span className="text-foreground-lighter">{value}</span>
      },
      enableResizing: false,
      enableSorting: false,
      size: 64,
      minSize: 64,
      maxSize: 64,
      meta: {
        // Hidden on narrow viewports so the table fits mobile without horizontal
        // overflow; revealed from `sm` up. Full row detail is still available via
        // the ServiceFlow panel on row click.
        cellClassName: 'font-mono tracking-tight w-[64px] hidden sm:table-cell',
        headerClassName: 'w-[64px] hidden sm:table-cell',
      },
    },
    // Pathname column - controlled by columnVisibility
    {
      accessorKey: 'pathname',
      header: 'Pathname',
      filterFn: () => true,
      enableSorting: false,
      enableResizing: false,
      size: 250,
      minSize: 250,
      maxSize: 250,
      meta: {
        // Hidden until `md` — wider than method, so it earns space one step later.
        cellClassName: 'font-mono tracking-tight w-[250px] hidden md:table-cell',
        headerClassName: 'w-[250px] hidden md:table-cell',
      },
      cell: ({ row, table }) => {
        const value = row.getValue<ColumnFilterSchema['pathname']>('pathname') ?? ''
        return (
          <LogsCellFilter table={table} fieldValue="pathname" value={value} label="pathname">
            {value}
          </LogsCellFilter>
        )
      },
    },
    {
      accessorKey: 'pipeline_id',
      header: 'Pipeline ID',
      filterFn: () => true,
      enableSorting: false,
      size: 105,
      minSize: 105,
      cell: ({ row, table }) => (
        <LogsCellFilter
          table={table}
          fieldValue="pipeline_id"
          value={row.original.pipeline_id}
          label="pipeline ID"
        >
          <span className="font-mono text-xs" title={row.original.pipeline_id ?? undefined}>
            {row.original.pipeline_id}
          </span>
        </LogsCellFilter>
      ),
      meta: {
        cellClassName: 'w-[105px] hidden md:table-cell',
        headerClassName: 'w-[105px] hidden md:table-cell',
      },
    },
    // Event message column - controlled by columnVisibility
    {
      accessorKey: 'event_message',
      header: 'Event message',
      // No client-side filterFn — event_message uses server-side LIKE/ILIKE via
      // the `filter` URL param (see translateFilter in UnifiedLogs.queries.ts).
      // We still need a no-op so TanStack's default `includesString` doesn't run
      // against the wrapped { operator, values } shape we write.
      filterFn: () => true,
      cell: ({ row }) => {
        const value = row.getValue<ColumnSchema['event_message']>('event_message')
        const logType = row.original.log_type
        const logCount = row.original.log_count
        const { message: displayMessage, capitalize: capitalizeMessage } = getEventMessageDisplay(
          logType,
          value
        )

        return (
          <div className="flex flex-row gap-2 items-center">
            {logCount && (
              <Tooltip>
                <TooltipTrigger>
                  <span className="text-foreground-lighter bg-surface-400 px-[6px] py-[2px] h-fit rounded-md text-[0.8rem] leading-none">
                    {logCount}
                  </span>
                </TooltipTrigger>
                <TooltipContent>
                  {logCount} {logCount === 1 ? <span>log</span> : <span>logs</span>}{' '}
                  <span>for this execution</span>
                </TooltipContent>
              </Tooltip>
            )}
            {displayMessage && (
              <span
                className={cn('text-muted-foreground', capitalizeMessage && 'capitalize-sentence')}
              >
                {displayMessage}
              </span>
            )}
          </div>
        )
      },
      enableResizing: true,
      enableSorting: false,
      size: 200,
      minSize: 200,
      maxSize: 400,
      meta: {
        // Pipeline messages remain visible on narrow screens as the primary content.
        cellClassName: cn('font-mono tracking-tight', !onlyPipelinesLogs && 'hidden lg:table-cell'),
        headerClassName: cn(!onlyPipelinesLogs && 'hidden lg:table-cell'),
      },
    },
  ]

  // Define column visibility based on data
  const columnVisibility = {
    method: !hideMethod,
    pathname: !hidePathname,
    event_message: !hideEventMessage,
    pipeline_id: !hidePipelineId,
    ...(onlyPipelinesLogs ? { status: false } : {}),
  }

  return { columns, columnVisibility, onlyPipelinesLogs }
}

// Static fallback columns
export const UNIFIED_LOGS_COLUMNS: ColumnDef<ColumnSchema>[] = generateDynamicColumns({
  data: [],
}).columns

function LogSelectionIndicator({
  id,
  level,
  isSelected,
}: {
  id: string
  level: ColumnSchema['level']
  isSelected: boolean
}) {
  const { onSelectRow } = useDataTable()
  return (
    <div className="relative flex h-4 w-4 items-center justify-center">
      <div
        className={cn(
          'pointer-events-none group-hover/row:opacity-0 group-focus-within/row:opacity-0',
          isSelected && 'opacity-0'
        )}
      >
        <LogLevelDot level={level} />
      </div>
      <Checkbox
        aria-label="Select log"
        tabIndex={-1}
        className={cn(
          'absolute inset-0 cursor-pointer opacity-0 group-hover/row:opacity-100 group-focus-within/row:opacity-100 focus-visible:opacity-100',
          isSelected && 'opacity-100'
        )}
        checked={isSelected}
        onClick={(event) => {
          event.stopPropagation()
          onSelectRow?.(id, {
            shiftKey: event.shiftKey,
            metaKey: event.metaKey,
            ctrlKey: event.ctrlKey,
            toggle: true,
          })
        }}
      />
    </div>
  )
}
