import { getCoreRowModel, useReactTable, type ColumnFiltersState } from '@tanstack/react-table'
import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'

import { filterFields } from '../UnifiedLogs.fields'
import type { ColumnSchema } from '../UnifiedLogs.schema'
import { generateDynamicColumns } from './Columns'
import { DataTableInfinite } from '@/components/ui/DataTable/DataTableInfinite'
import { DataTableProvider } from '@/components/ui/DataTable/providers/DataTableProvider'
import { customRender } from '@/tests/lib/custom-render'

const logs: ColumnSchema[] = [
  {
    id: 'request',
    log_type: 'edge',
    event_message: 'request',
    level: 'success',
    timestamp: 1000000,
    date: new Date(1000),
    method: 'GET',
    pathname: '/rest/v1/todos',
    status: 200,
  },
  {
    id: 'no-path',
    log_type: 'postgres',
    event_message: 'no-path',
    level: 'success',
    timestamp: 1000000,
    date: new Date(1000),
    method: null,
    pathname: null,
    status: null,
  },
]
const { columns } = generateDynamicColumns({ data: logs })

function Harness({
  onFiltersChange,
  onSelectRow,
}: {
  onFiltersChange: (filters: ColumnFiltersState) => void
  onSelectRow: (id: string) => void
}) {
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([])
  const table = useReactTable({
    data: logs,
    columns,
    getRowId: (row) => row.id,
    getCoreRowModel: getCoreRowModel(),
    state: { columnFilters },
    onColumnFiltersChange: (updater) => {
      const next = typeof updater === 'function' ? updater(columnFilters) : updater
      setColumnFilters(next)
      onFiltersChange(next)
    },
  })
  return (
    <DataTableProvider
      table={table}
      columns={columns}
      filterFields={filterFields}
      error={null}
      isError={false}
      isLoading={false}
      isFetching={false}
      isLoadingCounts={false}
      onSelectRow={onSelectRow}
      setOpenRowId={(id) => id && onSelectRow(id)}
    >
      <DataTableInfinite
        columns={columns}
        fetchNextPage={vi.fn()}
        setColumnOrder={vi.fn()}
        setColumnVisibility={vi.fn()}
      />
    </DataTableProvider>
  )
}

const row = (message: string) => within(screen.getByRole('table')).getByText(message).closest('tr')!

describe('LogsCellFilter', () => {
  it('adds a filter for the cell value without opening the log', async () => {
    const onFiltersChange = vi.fn()
    const onSelectRow = vi.fn()
    customRender(<Harness onFiltersChange={onFiltersChange} onSelectRow={onSelectRow} />)

    await userEvent.click(
      within(row('request')).getByRole('button', { name: 'Filter by pathname' })
    )
    await userEvent.click(await screen.findByRole('menuitem', { name: 'Filter: not equals' }))

    expect(onFiltersChange).toHaveBeenLastCalledWith([
      { id: 'pathname', value: { operator: '<>', values: ['/rest/v1/todos'] } },
    ])
    expect(onSelectRow).not.toHaveBeenCalled()
  })

  it('offers no filter action for an empty cell', () => {
    customRender(<Harness onFiltersChange={vi.fn()} onSelectRow={vi.fn()} />)

    expect(
      within(row('request')).getByRole('button', { name: 'Filter by status' })
    ).toBeInTheDocument()
    expect(within(row('no-path')).queryByRole('button', { name: /^Filter by/ })).toBeNull()
  })
})
