import {
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
} from '@tanstack/react-table'
import { Card, Skeleton, Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from 'ui'
import { TanStackTableHeadSort } from 'ui-patterns/Table'

import { RoleRow } from './RoleRow'
import type { PgRole } from '@/data/database-roles/database-roles-query'

const sortAriaLabels = { asc: 'ascending', desc: 'descending' } as const

const columns: ColumnDef<PgRole>[] = [
  {
    accessorKey: 'name',
    header: ({ column }) => <TanStackTableHeadSort column={column}>Role</TanStackTableHeadSort>,
  },
  {
    accessorKey: 'activeConnections',
    header: ({ column }) => (
      <TanStackTableHeadSort
        column={column}
        className="justify-end whitespace-normal text-right [&>div]:shrink-0"
      >
        Active connections
      </TanStackTableHeadSort>
    ),
  },
  { id: 'actions', header: () => <span className="sr-only">Actions</span> },
]

interface RolesTableProps {
  label: string
  roles: PgRole[]
  isLoading: boolean
  disabled: boolean
  onSelectDelete: (id: string) => void
}

export const RolesTable = ({
  label,
  roles,
  isLoading,
  disabled,
  onSelectDelete,
}: RolesTableProps) => {
  const table = useReactTable({
    data: roles,
    columns,
    getRowId: (role) => String(role.id),
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
  })

  return (
    <Card className="overflow-hidden">
      <Table aria-label={label} aria-busy={isLoading} className="table-fixed">
        <colgroup>
          <col />
          <col className="w-32 sm:w-44" />
          <col className="w-12" />
        </colgroup>
        <TableHeader>
          {table.getHeaderGroups().map((group) => (
            <TableRow key={group.id}>
              {group.headers.map((header) => {
                const sort = header.column.getIsSorted()
                return (
                  <TableHead
                    key={header.id}
                    scope="col"
                    aria-sort={sort ? sortAriaLabels[sort] : undefined}
                  >
                    {flexRender(header.column.columnDef.header, header.getContext())}
                  </TableHead>
                )
              })}
            </TableRow>
          ))}
        </TableHeader>
        <TableBody>
          {isLoading &&
            Array.from({ length: 3 }, (_, index) => (
              <TableRow key={index} aria-hidden className="hover:bg-transparent">
                <TableCell>
                  <Skeleton className="h-4 w-24 max-w-full" />
                </TableCell>
                <TableCell>
                  <Skeleton className="ml-auto h-4 w-6" />
                </TableCell>
                <TableCell />
              </TableRow>
            ))}
          {table.getRowModel().rows.map((row) => (
            <RoleRow
              key={row.id}
              role={row.original}
              disabled={disabled}
              onSelectDelete={onSelectDelete}
            />
          ))}
        </TableBody>
      </Table>
    </Card>
  )
}
