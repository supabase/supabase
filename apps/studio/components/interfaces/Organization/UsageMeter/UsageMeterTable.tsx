import { ArrowDownIcon, ArrowUpIcon, FilterIcon } from 'lucide-react'
import { useId, useState } from 'react'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from 'ui'
import { InfoTooltip } from 'ui-patterns/info-tooltip'

import {
  formatDayRange,
  formatShare,
  formatUsageValue,
  getGroupByLabel,
  getRowFilterParam,
  PROJECT_TABLE_LIMIT,
  sortTableRows,
  type TableSort,
  type UsageMeterView,
} from './UsageMeter.utils'
import {
  getShareBasisDescription,
  getSwatchColor,
  OTHER_COLOR,
  type ChartSeries,
} from './UsageMeterChart.utils'
import type { UsageGroupBy, UsageSeries } from '@/data/usage-insights/usage-insights.types'

interface UsageMeterTableProps {
  view: UsageMeterView
  series: UsageSeries
  chartSeries: ChartSeries[]
  onAddRowFilter: (groupBy: UsageGroupBy, key: string) => void
}

interface SortButtonProps {
  label: string
  column: TableSort['column']
  sort: TableSort
  onSort: (sort: TableSort) => void
}

const SortButton = ({ label, column, sort, onSort }: SortButtonProps) => {
  const isActive = sort.column === column
  const nextDirection = isActive && sort.direction === 'desc' ? 'asc' : 'desc'
  const Icon = sort.direction === 'asc' ? ArrowUpIcon : ArrowDownIcon
  return (
    <button
      type="button"
      tabIndex={0}
      className="inline-flex items-center gap-1 hover:text-foreground"
      onClick={() => onSort({ column, direction: nextDirection })}
    >
      {label}
      {isActive && <Icon size={12} aria-hidden="true" />}
    </button>
  )
}

interface ShareBarProps {
  share: number
  maxShare: number
  /** The row's chart color. */
  color: string
}

const ShareBar = ({ share, maxShare, color }: ShareBarProps) => (
  <div className="flex items-center gap-4">
    <div
      className="h-1.5 min-w-24 flex-1 overflow-hidden rounded-full bg-surface-300"
      aria-hidden="true"
    >
      <div
        className="h-full rounded-full"
        style={{
          width: `${maxShare > 0 ? (share / maxShare) * 100 : 0}%`,
          backgroundColor: color,
        }}
      />
    </div>
    <span className="w-12 shrink-0 text-right font-mono text-xs text-foreground-light">
      {formatShare(share)}
    </span>
  </div>
)

export const UsageMeterTable = ({
  view,
  series,
  chartSeries,
  onAddRowFilter,
}: UsageMeterTableProps) => {
  const [sort, setSort] = useState<TableSort>({ column: 'usage', direction: 'desc' })
  const titleId = useId()
  const rows = sortTableRows(series.table, sort)
  const maxShare = Math.max(0, ...series.table.map((row) => row.share))
  const groupLabel = getGroupByLabel(view)
  const isFilterable = getRowFilterParam(view.groupBy) !== null
  const ariaSort = (column: TableSort['column']) => {
    if (sort.column !== column) return 'none'
    return sort.direction === 'asc' ? 'ascending' : 'descending'
  }
  const subNote =
    view.groupBy === 'project'
      ? `Top ${PROJECT_TABLE_LIMIT} projects. Branches are listed on their own.`
      : formatDayRange(series)

  return (
    <section aria-labelledby={titleId} className="overflow-hidden rounded-md border bg-surface-100">
      <div className="flex flex-col gap-1 border-b p-4 md:flex-row md:items-center md:justify-between">
        <h2 id={titleId} className="text-base text-foreground">
          {`By ${groupLabel.toLowerCase()}`}
        </h2>
        <p className="text-xs text-foreground-light">{subNote}</p>
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead aria-sort={ariaSort('name')}>
              <SortButton label={groupLabel} column="name" sort={sort} onSort={setSort} />
            </TableHead>
            <TableHead className="w-1/2">
              <span className="inline-flex items-center gap-1">
                Share
                <InfoTooltip>{getShareBasisDescription(series.share_basis)}</InfoTooltip>
              </span>
            </TableHead>
            <TableHead aria-sort={ariaSort('usage')} className="text-right">
              <SortButton label="Usage" column="usage" sort={sort} onSort={setSort} />
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.length === 0 && (
            <TableRow>
              <TableCell colSpan={3} className="text-sm text-foreground-light">
                No usage in this range
              </TableCell>
            </TableRow>
          )}
          {rows.map((row) => (
            <TableRow
              key={row.key}
              className={isFilterable ? 'cursor-pointer' : undefined}
              onClick={isFilterable ? () => onAddRowFilter(view.groupBy, row.key) : undefined}
            >
              <TableCell>
                <div className="flex items-center gap-2">
                  <span
                    className="h-2 w-2 shrink-0 rounded-sm"
                    style={{ backgroundColor: getSwatchColor(chartSeries, row.key) }}
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    {isFilterable ? (
                      <button
                        type="button"
                        tabIndex={0}
                        className="group flex items-center gap-1 truncate text-sm text-foreground"
                        aria-label={`Filter by ${row.label}`}
                        onClick={(event) => {
                          event.stopPropagation()
                          onAddRowFilter(view.groupBy, row.key)
                        }}
                      >
                        {row.label}
                        <FilterIcon
                          size={12}
                          className="opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100"
                          aria-hidden="true"
                        />
                      </button>
                    ) : (
                      <p className="truncate text-sm text-foreground">{row.label}</p>
                    )}
                    {row.sub_label && (
                      <p className="truncate text-xs text-foreground-lighter">{row.sub_label}</p>
                    )}
                  </div>
                </div>
              </TableCell>
              <TableCell>
                <ShareBar
                  share={row.share}
                  maxShare={maxShare}
                  color={getSwatchColor(chartSeries, row.key)}
                />
              </TableCell>
              <TableCell className="text-right font-mono text-sm text-foreground">
                {formatUsageValue(row.value, view.meter)}
              </TableCell>
            </TableRow>
          ))}
          {series.table_other && (
            <TableRow>
              <TableCell>
                <div className="flex items-center gap-2">
                  <span
                    className="h-2 w-2 shrink-0 rounded-sm"
                    style={{ backgroundColor: OTHER_COLOR }}
                    aria-hidden="true"
                  />
                  <p className="text-sm text-foreground">
                    {series.table_other.count === null
                      ? 'Others'
                      : `Others (${series.table_other.count.toLocaleString('en-US')})`}
                  </p>
                </div>
              </TableCell>
              <TableCell>
                <ShareBar
                  share={series.table_other.share}
                  maxShare={maxShare}
                  color={OTHER_COLOR}
                />
              </TableCell>
              <TableCell className="text-right font-mono text-sm text-foreground">
                {formatUsageValue(series.table_other.value, view.meter)}
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </section>
  )
}
