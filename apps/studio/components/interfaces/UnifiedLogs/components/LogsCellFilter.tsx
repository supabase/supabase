import type { Table } from '@tanstack/react-table'
import { FilterIcon } from 'lucide-react'
import type { ReactNode, SyntheticEvent } from 'react'
import { cn, DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from 'ui'

import { LOGS_FILTER_OPERATOR_LABELS } from '../UnifiedLogs.filters'
import type { ColumnSchema } from '../UnifiedLogs.schema'
import {
  getRowFilterActions,
  OPERATOR_ICONS,
} from '@/components/ui/DataTable/DataTableSheetRowAction'
import { useDataTable } from '@/components/ui/DataTable/providers/DataTableProvider'

interface LogsCellFilterProps {
  table: Table<ColumnSchema>
  fieldValue: keyof ColumnSchema
  value: string | number | null | undefined
  /** Field name for the action's accessible label, in sentence case. */
  label: string
  children: ReactNode
}

// The row opens the log on click, and React events from the portalled menu
// bubble through the React tree to it, so stop them at the action wrapper.
const stopRowEvent = (event: SyntheticEvent) => event.stopPropagation()

/** List cell content with a hover action that filters the logs by the cell's value. */
export function LogsCellFilter({ table, fieldValue, value, label, children }: LogsCellFilterProps) {
  const { filterFields } = useDataTable<ColumnSchema, unknown>()
  const hasValue = value !== null && value !== undefined && value !== ''
  const filterActions = hasValue
    ? getRowFilterActions({ fieldValue, filterFields, table, value })
    : []

  if (filterActions.length === 0) return <>{children}</>

  return (
    <div className="group/cell flex min-w-0 items-center gap-1">
      <div className="min-w-0 truncate">{children}</div>
      <div className="flex shrink-0 items-center" onClick={stopRowEvent} onKeyDown={stopRowEvent}>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              tabIndex={0}
              aria-label={`Filter by ${label}`}
              className={cn(
                'focus-ring flex h-5 w-5 shrink-0 items-center justify-center rounded-sm',
                'text-foreground-lighter hover:bg-selection hover:text-foreground',
                'opacity-0 focus-visible:opacity-100 group-hover/cell:opacity-100 data-[state=open]:opacity-100'
              )}
            >
              <FilterIcon size={12} />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" side="bottom" className="w-56">
            {filterActions.map(({ operator, apply }) => {
              const Icon = OPERATOR_ICONS[operator] ?? FilterIcon
              return (
                <DropdownMenuItem
                  key={operator}
                  onClick={apply}
                  className="flex items-center gap-2"
                >
                  <Icon size={12} />
                  {LOGS_FILTER_OPERATOR_LABELS[operator]}
                </DropdownMenuItem>
              )
            })}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  )
}
