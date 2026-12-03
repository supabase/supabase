import { Link } from '@tanstack/react-router'
import dayjs from 'dayjs'
import { PlusIcon, ZapIcon } from 'lucide-react'
import {
  Badge,
  Button,
  Card,
  cn,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from 'ui'

import type { SparkProjectRow } from './SparkProjectList.utils'
import { PROJECT_STATUS } from '@/lib/constants'

const COLLAPSED_ROW_COUNT = 8

interface SparkProjectListProps {
  slug: string
  rows: SparkProjectRow[]
  /** Shows the first few rows with a way to see the rest, when sharing the page with full projects */
  isCollapsed: boolean
  isGraduating: (ref: string) => boolean
  onShowAll: () => void
}

/**
 * Spark projects are cheap to create, so an organization can have hundreds. They get dense rows in
 * their own section instead of cards next to full projects.
 */
export function SparkProjectList({
  slug,
  rows,
  isCollapsed,
  isGraduating,
  onShowAll,
}: SparkProjectListProps) {
  const visibleRows = isCollapsed ? rows.slice(0, COLLAPSED_ROW_COUNT) : rows
  const hiddenCount = rows.length - visibleRows.length

  return (
    <section className="flex flex-col gap-y-3" aria-labelledby="spark-projects-heading">
      <div className="flex items-center justify-between gap-x-4">
        <div className="flex items-center gap-x-2">
          <ZapIcon size={14} className="text-foreground-light" aria-hidden />
          <h2 id="spark-projects-heading" className="text-sm text-foreground">
            Spark projects
          </h2>
          <span className="text-sm text-foreground-lighter tabular-nums">{rows.length}</span>
        </div>
        <Button asChild variant="default" size="tiny" icon={<PlusIcon />}>
          <Link to="/new/$slug" params={{ slug }} search={{ type: 'spark' }}>
            New Spark project
          </Link>
        </Button>
      </div>
      <Card className="overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead className="w-28">Status</TableHead>
              <TableHead className="w-36">Region</TableHead>
              <TableHead className="w-36 text-right">Created</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {visibleRows.map((row) => (
              <SparkProjectTableRow key={row.ref} row={row} isGraduating={isGraduating(row.ref)} />
            ))}
            {hiddenCount > 0 && (
              <TableRow className="[&>td]:hover:bg-inherit">
                <TableCell colSpan={4} className="py-2">
                  <Button variant="text" size="tiny" onClick={onShowAll}>
                    Show all {rows.length} Spark projects
                  </Button>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Card>
    </section>
  )
}

function SparkProjectTableRow({
  row,
  isGraduating,
}: {
  row: SparkProjectRow
  isGraduating: boolean
}) {
  const isPaused = row.status === PROJECT_STATUS.INACTIVE

  return (
    <TableRow className={cn('h-9', row.isSample && 'text-foreground-lighter')}>
      <TableCell className="py-1.5">
        {row.isSample ? (
          <span className="text-sm" title="Sample project for testing a long list">
            {row.name}
          </span>
        ) : (
          <Link
            to="/project/$ref"
            params={{ ref: row.ref }}
            className="text-sm text-foreground hover:underline"
          >
            {row.name}
          </Link>
        )}
      </TableCell>
      <TableCell className="py-1.5">
        {isGraduating ? (
          <Badge variant="default">Upgrading</Badge>
        ) : (
          <span className="flex items-center gap-x-2 text-xs text-foreground-light">
            <span
              className={cn(
                'h-1.5 w-1.5 rounded-full',
                isPaused ? 'bg-foreground-muted' : 'bg-brand'
              )}
              aria-hidden
            />
            <span>{isPaused ? 'Paused' : 'Active'}</span>
          </span>
        )}
      </TableCell>
      <TableCell className="py-1.5 text-xs text-foreground-light font-mono">{row.region}</TableCell>
      <TableCell className="py-1.5 text-xs text-foreground-light text-right tabular-nums">
        {dayjs(row.insertedAt).fromNow()}
      </TableCell>
    </TableRow>
  )
}
