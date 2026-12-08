import { type FetchNextPageOptions } from '@tanstack/react-query'
import type { ColumnDef, Row, Table as TTable, VisibilityState } from '@tanstack/react-table'
import { flexRender } from '@tanstack/react-table'
import { ArrowUpIcon, LoaderCircleIcon } from 'lucide-react'
import { Fragment, KeyboardEvent, MouseEvent, ReactNode, UIEvent, useCallback, useRef } from 'react'
import { Button, cn, Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from 'ui'
import { ShimmeringLoader } from 'ui-patterns/ShimmeringLoader'

import { AlertError } from '../AlertError'
import { formatCompactNumber } from './DataTable.utils'
import { useDataTable } from './providers/DataTableProvider'
import { TableScrollPreservation, useTableScrollAnchor } from './useTableScrollAnchor'
import { SHORTCUT_IDS } from '@/state/shortcuts/registry'
import { useShortcut } from '@/state/shortcuts/useShortcut'

const TableRowClassName = 'border-b group data-[state=selected]:bg-muted hover:bg-surface-200'
const TableCellClassName = 'text-xs py-1! p-2 truncate'

// TODO: add a possible chartGroupBy
export interface DataTableInfiniteProps<TData, TValue, _TMeta> {
  columns: ColumnDef<TData, TValue>[]
  defaultColumnVisibility?: VisibilityState
  totalRows?: number
  filterRows?: number
  totalRowsFetched?: number
  hasNextPage?: boolean
  fetchNextPage: (options?: FetchNextPageOptions | undefined) => Promise<unknown>
  setColumnOrder: (columnOrder: string[]) => void
  setColumnVisibility: (columnVisibility: VisibilityState) => void
  /** Overrides the "No results found" copy shown when the current filters can't match any row. */
  emptyStateMessage?: string | ReactNode
  /** Overrides the subject shown in the error state, e.g. "Failed to retrieve X" */
  errorSubject?: string
  rowDecorations?: ReadonlyMap<string, ReactNode>
  scrollPreservation?: TableScrollPreservation
  footer?: ReactNode
  skeletonRowCount?: number
}

// [Joshen] JFYI this component is NOT virtualized and hence will struggle handling many data points
export function DataTableInfinite<TData, TValue, TMeta>({
  columns,
  defaultColumnVisibility = {},
  fetchNextPage,
  hasNextPage,
  totalRows,
  filterRows = 0,
  totalRowsFetched = 0,
  setColumnOrder,
  setColumnVisibility,
  emptyStateMessage = 'No results found',
  errorSubject = 'Failed to retrieve data',
  rowDecorations,
  scrollPreservation,
  footer,
  skeletonRowCount = 15,
}: DataTableInfiniteProps<TData, TValue, TMeta>) {
  const tableRef = useRef<HTMLTableElement>(null)
  const { table, error, isError, isLoading, isFetching, openRowId, setOpenRowId, onSelectRow } =
    useDataTable()

  const hasCustomFooter = footer !== undefined

  const headerGroups = table.getHeaderGroups()
  const headers = headerGroups[0].headers
  const rows = table.getRowModel().rows ?? []
  const { handleScroll, scrollToTop } = useTableScrollAnchor({ tableRef, scrollPreservation })

  const onScroll = useCallback(
    (e: UIEvent<HTMLElement>) => {
      // Trigger fetching slightly before reaching the very bottom for a smoother experience
      const BOTTOM_BUFFER_PX = 300
      const onPageBottom =
        Math.ceil(e.currentTarget.scrollTop + e.currentTarget.clientHeight) >=
        e.currentTarget.scrollHeight - BOTTOM_BUFFER_PX

      const shouldFetchNextPage = onPageBottom && !isFetching && hasNextPage && !hasCustomFooter
      if (shouldFetchNextPage) {
        fetchNextPage()
      }
    },
    [fetchNextPage, isFetching, hasNextPage, hasCustomFooter]
  )

  useShortcut(
    SHORTCUT_IDS.DATA_TABLE_RESET_COLUMNS,
    () => {
      setColumnOrder([])
      setColumnVisibility(defaultColumnVisibility)
    },
    { registerInCommandMenu: true }
  )

  return (
    <div className="relative h-full">
      <Table
        ref={tableRef}
        containerProps={{
          containerClassName: 'h-full',
          onScroll: (event) => {
            handleScroll()
            onScroll(event)
          },
          className: 'h-full w-full overflow-auto caption-bottom text-sm @container',
          style: scrollPreservation ? { overflowAnchor: 'none' } : undefined,
        }}
        className={cn(
          !isLoading && rows.length === 0 && 'h-full',
          isLoading && '[mask-image:linear-gradient(to_bottom,black_70%,transparent_100%)]'
        )}
      >
        <TableHeader className="sticky top-0 z-1">
          <TableRow className={cn(TableRowClassName, 'bg-surface-75 hover:bg-surface-75')}>
            {headers.map((header) => {
              const sort = header.column.getIsSorted()
              const canResize = header.column.getCanResize()
              const onResize = header.getResizeHandler()
              const headerClassName = (header.column.columnDef.meta as any)?.headerClassName

              return (
                <TableHead
                  key={header.id}
                  id={header.id}
                  className={cn(
                    'w-full text-xs! font-normal! text-foreground-lighter font-mono',
                    'relative select-none truncate [&>.cursor-col-resize]:last:opacity-0',
                    'text-muted-foreground h-9 px-2 text-left align-middle',
                    headerClassName
                  )}
                  aria-sort={sort === 'asc' ? 'ascending' : sort === 'desc' ? 'descending' : 'none'}
                >
                  {header.isPlaceholder
                    ? null
                    : flexRender(header.column.columnDef.header, header.getContext())}
                  {canResize && (
                    <div
                      onDoubleClick={() => header.column.resetSize()}
                      onMouseDown={onResize}
                      onTouchStart={onResize}
                      className={cn(
                        'user-select-none absolute -right-2 top-0 z-10 flex h-full w-4 cursor-col-resize touch-none justify-center',
                        'before:absolute before:inset-y-0 before:w-px before:translate-x-px before:bg-border'
                      )}
                    />
                  )}
                </TableHead>
              )
            })}
          </TableRow>
        </TableHeader>

        <TableBody
          id="content"
          tabIndex={-1}
          className={cn(
            'transition-colors outline-none focus-visible:outline-1 focus-visible:-outline-offset-1 focus-visible:outline-primary'
          )}
          // REMINDER: avoids scroll (skipping the table header) when using skip to content
          style={{ scrollMarginTop: 'calc(var(--top-bar-height))' }}
        >
          {rows.length ? (
            rows.map((row) => (
              <Fragment key={row.id}>
                <DataTableRow
                  row={row}
                  table={table}
                  selected={onSelectRow ? row.getIsSelected() : row.id === openRowId}
                  onSelect={(event) => {
                    if (onSelectRow) onSelectRow(row.id, event)
                    else setOpenRowId(row.id === openRowId ? undefined : row.id)
                  }}
                />
                {rowDecorations?.get(row.id)}
              </Fragment>
            ))
          ) : isLoading ? (
            <Fragment>
              {new Array(skeletonRowCount).fill(0).map((_, x) => (
                <TableRow
                  key={x}
                  className={cn(
                    TableRowClassName,
                    'h-[30px] hover:bg-transparent [&>td]:group-hover:!bg-transparent'
                  )}
                >
                  {table.getAllLeafColumns().map((col, idx) => (
                    <TableCell key={col.id} className={TableCellClassName}>
                      <ShimmeringLoader className={cn('py-2', idx % 2 === 0 && 'opacity-50')} />
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </Fragment>
          ) : isError ? (
            <Fragment>
              <TableRow className={cn(TableRowClassName, 'hover:bg-transparent h-full')}>
                <TableCell
                  colSpan={columns.length}
                  className={cn(TableCellClassName, 'text-center')}
                >
                  <div className="flex flex-col items-start justify-start h-full gap-3 px-4 pt-4">
                    <AlertError error={error} className="text-left" subject={errorSubject} />
                  </div>
                </TableCell>
              </TableRow>
            </Fragment>
          ) : (
            <Fragment>
              <TableRow className={cn(TableRowClassName, 'hover:bg-transparent h-full')}>
                <TableCell
                  colSpan={columns.length}
                  className={cn(TableCellClassName, 'text-center')}
                >
                  <div className="flex flex-col items-center justify-center h-full gap-3">
                    {typeof emptyStateMessage === 'string' ? (
                      <p className="text-foreground-light text-sm">{emptyStateMessage}</p>
                    ) : (
                      emptyStateMessage
                    )}
                  </div>
                </TableCell>
              </TableRow>
            </Fragment>
          )}

          {hasCustomFooter && !!footer && !isLoading && (
            <TableRow
              className={cn(
                TableRowClassName,
                'hover:bg-transparent data-[state=selected]:bg-transparent'
              )}
            >
              <TableCell colSpan={columns.length} className="p-0!">
                {footer}
              </TableCell>
            </TableRow>
          )}

          {/* Only show load more section if we have rows OR if we're not in initial loading state */}
          {!hasCustomFooter && (rows.length > 0 || (!isLoading && !rows.length)) && (
            <TableRow
              className={cn(
                TableRowClassName,
                'hover:bg-transparent data-[state=selected]:bg-transparent'
              )}
            >
              <TableCell colSpan={columns.length} className="text-xs p-0! overflow-visible">
                <div className="sticky left-0 w-[100cqw] flex flex-col items-center gap-2 py-2 text-center">
                  {hasNextPage || isFetching ? (
                    <>
                      <Button
                        disabled={isFetching}
                        onClick={() => fetchNextPage()}
                        size="tiny"
                        icon={
                          isFetching ? (
                            <LoaderCircleIcon className="mr-2 h-4 w-4 animate-spin" />
                          ) : null
                        }
                      >
                        Load more
                      </Button>
                      <p className="text-xs text-foreground-lighter">
                        Showing{' '}
                        <span className="font-mono font-medium">
                          {formatCompactNumber(totalRowsFetched)}
                        </span>{' '}
                        {totalRows !== undefined && (
                          <>
                            of{' '}
                            <span className="font-mono font-medium">
                              {formatCompactNumber(totalRows)}
                            </span>{' '}
                          </>
                        )}
                        <span>rows</span>
                      </p>
                    </>
                  ) : (
                    rows.length > 0 && (
                      <p className="text-xs text-foreground-lighter">
                        No more data to load (
                        <span className="font-mono font-medium">
                          {formatCompactNumber(filterRows)}
                        </span>{' '}
                        {totalRows !== undefined && (
                          <>
                            of{' '}
                            <span className="font-mono font-medium">
                              {formatCompactNumber(totalRows)}
                            </span>{' '}
                          </>
                        )}
                        <span>rows)</span>
                      </p>
                    )
                  )}
                </div>
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
      {scrollPreservation?.scrollToTopLabel && (
        <div className="pointer-events-none absolute inset-x-0 top-12 z-10 flex justify-center">
          <Button
            size="tiny"
            variant="outline"
            className="pointer-events-auto rounded-full border-stronger bg-card! shadow-sm hover:bg-popover!"
            icon={<ArrowUpIcon aria-hidden="true" />}
            onClick={scrollToTop}
          >
            {scrollPreservation.scrollToTopLabel}
          </Button>
        </div>
      )}
    </div>
  )
}

/**
 * REMINDER: this is the heaviest component in the table if lots of rows
 * Some other components are rendered more often necessary, but are fixed size (not like rows that can grow in height)
 * e.g. DataTableFilterControls, DataTableFilterCommand, DataTableToolbar, DataTableHeader
 */

function DataTableRow<TData>({
  row,
  table,
  selected,
  onSelect,
}: {
  row: Row<TData>
  table: TTable<TData>
  selected?: boolean
  onSelect: (event: MouseEvent<HTMLTableRowElement> | KeyboardEvent<HTMLTableRowElement>) => void
}) {
  const rowClassName = cn('group/row', (table.options.meta as any)?.getRowClassName?.(row))
  const cells = row.getVisibleCells()

  return (
    <TableRow
      id={row.id}
      data-row-id={row.id}
      tabIndex={0}
      data-state={selected && 'selected'}
      aria-selected={!!selected}
      onClick={onSelect}
      onMouseDown={(event) => {
        if (event.shiftKey) event.preventDefault()
      }}
      onKeyDown={(event) => {
        if (event.target !== event.currentTarget) return
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          onSelect(event)
        }
      }}
      className={cn(TableRowClassName, 'cursor-pointer', rowClassName)}
    >
      {cells.map((cell) => {
        const cellClassName = (cell.column.columnDef.meta as any)?.cellClassName
        return (
          <TableCell key={cell.id} className={cn(TableCellClassName, cellClassName)}>
            {flexRender(cell.column.columnDef.cell, cell.getContext())}
          </TableCell>
        )
      })}
    </TableRow>
  )
}
