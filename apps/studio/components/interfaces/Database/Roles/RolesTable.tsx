import {
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
} from '@tanstack/react-table'
import type { Ref } from 'react'
import {
  Card,
  Skeleton,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  cn,
} from 'ui'
import { TanStackTableHeadSort } from 'ui-patterns/Table'

import { RoleRow } from './RoleRow'
import type { PgRole } from '@/data/database-roles/database-roles-query'

const sortAriaLabels = { asc: 'ascending', desc: 'descending' } as const

const columns: ColumnDef<PgRole>[] = [
  {
    accessorKey: 'name',
    header: ({ column }) => (
      <TanStackTableHeadSort column={column} className="pl-5">
        Role
      </TanStackTableHeadSort>
    ),
  },
  {
    accessorKey: 'activeConnections',
    header: ({ column }) => (
      <TanStackTableHeadSort column={column} className="justify-end text-right [&>div]:shrink-0">
        Connections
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
  emptyDescription?: string
  getRowRef?: (roleId: string) => Ref<HTMLTableRowElement> | undefined
  onSelectEdit: (id: string) => void
  onSelectResetPassword: (id: string) => void
  onSelectDelete: (id: string) => void
}

export const RolesTable = ({
  label,
  roles,
  isLoading,
  disabled,
  onSelectEdit,
  onSelectResetPassword,
  onSelectDelete,
  getRowRef,
  emptyDescription,
}: RolesTableProps) => {
  const table = useReactTable({
    data: roles,
    columns,
    getRowId: (role) => String(role.id),
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
  })

  const isEmpty = !isLoading && roles.length === 0

  return (
    <Card className="overflow-hidden">
      <Table aria-label={label} aria-busy={isLoading} className="table-fixed">
        <colgroup>
          <col />
          <col className="w-32 sm:w-44" />
          <col className="w-16" />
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
                    className={cn(
                      isEmpty && 'text-foreground-muted',
                      header.column.id === 'activeConnections' && 'pr-0'
                    )}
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
          {isEmpty && (
            <TableRow className="[&>td]:hover:bg-inherit">
              <TableCell colSpan={3}>
                <p className="text-sm text-foreground">No results found</p>
                <p className="text-sm text-foreground-lighter">{emptyDescription}</p>
              </TableCell>
            </TableRow>
          )}
          {isLoading &&
            Array.from({ length: 3 }, (_, index) => (
              <TableRow key={index} aria-hidden className="hover:bg-transparent">
                <TableCell className="pl-9">
                  <Skeleton className="h-4 w-24 max-w-full" />
                </TableCell>
                <TableCell className="pr-0">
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
              rowRef={getRowRef?.(row.id)}
              onSelectEdit={onSelectEdit}
              onSelectResetPassword={onSelectResetPassword}
              onSelectDelete={onSelectDelete}
            />
          ))}
        </TableBody>
      </Table>
    </Card>
  )
}
