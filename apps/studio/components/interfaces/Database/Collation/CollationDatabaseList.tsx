import { ChevronDownIcon } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import {
  Badge,
  Card,
  cn,
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from 'ui'

import {
  getCheckVerdict,
  getReindexTargets,
  type CollationCheckVerdict,
  type CollationReindexTarget,
} from './Collation.utils'
import type { DbIntegrityDatabase } from '@/data/database/db-integrity.schema'
import { formatBytes, pluralize } from '@/lib/helpers'

const ROW_GRID_CLASS_NAME =
  'grid grid-cols-[minmax(0,2fr)_minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)] gap-x-4 items-center px-4 py-3 text-sm'

const VerdictBadge = ({ verdict }: { verdict: CollationCheckVerdict }) => {
  if (verdict.kind === 'unreachable') return <Badge>Unavailable</Badge>
  if (verdict.kind === 'clean') return <Badge variant="success">No issues</Badge>
  return <Badge variant="warning">Needs reindex</Badge>
}

const getIndexCountLabel = (verdict: CollationCheckVerdict) => {
  if (verdict.kind === 'unreachable') return 'Unknown'
  if (verdict.kind === 'clean') return '0'
  return String(verdict.indexCount)
}

const getSizeLabel = (verdict: CollationCheckVerdict) => {
  if (verdict.kind !== 'needs_fix') return ''
  return formatBytes(verdict.totalSizeBytes)
}

const RowCells = ({ name, verdict }: { name: ReactNode; verdict: CollationCheckVerdict }) => (
  <>
    {name}
    <span className="flex flex-col items-start gap-y-1">
      <VerdictBadge verdict={verdict} />
      {verdict.kind === 'unreachable' && verdict.message && (
        <span className="text-xs text-foreground-lighter">{verdict.message}</span>
      )}
      {verdict.kind === 'needs_fix' && verdict.invalidIndexCount > 0 && (
        <span className="text-xs text-foreground-lighter">
          {verdict.invalidIndexCount}{' '}
          {pluralize(verdict.invalidIndexCount, 'invalid index', 'invalid indexes')} left by an
          earlier run
        </span>
      )}
    </span>
    <span className="text-foreground-light">{getIndexCountLabel(verdict)}</span>
    <span className="text-foreground-light" translate="no">
      {getSizeLabel(verdict)}
    </span>
  </>
)

const ReindexTargetsTable = ({ targets }: { targets: CollationReindexTarget[] }) => (
  <Table>
    <TableHeader>
      <TableRow>
        <TableHead>Schema</TableHead>
        <TableHead>Table</TableHead>
        <TableHead>Index</TableHead>
        <TableHead className="text-right">Size</TableHead>
      </TableRow>
    </TableHeader>
    <TableBody>
      {targets.map((target) => (
        <TableRow key={`${target.schema}.${target.table}.${target.index}`}>
          <TableCell className="font-mono">{target.schema}</TableCell>
          <TableCell className="font-mono">{target.table}</TableCell>
          <TableCell className="font-mono">{target.index}</TableCell>
          <TableCell className="text-right" translate="no">
            {target.sizeBytes === null ? 'Unknown' : formatBytes(target.sizeBytes)}
          </TableCell>
        </TableRow>
      ))}
    </TableBody>
  </Table>
)

const DatabaseRow = ({ database }: { database: DbIntegrityDatabase }) => {
  const [isOpen, setIsOpen] = useState(false)
  const verdict = getCheckVerdict(database)
  const targets = verdict.kind === 'needs_fix' ? getReindexTargets(database) : undefined

  if (targets === undefined || targets.length === 0) {
    return (
      <div className={ROW_GRID_CLASS_NAME}>
        <RowCells
          name={<span className="truncate font-mono text-foreground">{database.database}</span>}
          verdict={verdict}
        />
      </div>
    )
  }

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen}>
      <CollapsibleTrigger
        className={cn(ROW_GRID_CLASS_NAME, 'w-full text-left hover:bg-surface-200')}
      >
        <RowCells
          name={
            <span className="flex items-center gap-x-2 min-w-0">
              <ChevronDownIcon
                size={14}
                aria-hidden="true"
                className={cn('shrink-0 transition-transform', !isOpen && '-rotate-90')}
              />
              <span className="truncate font-mono text-foreground">{database.database}</span>
            </span>
          }
          verdict={verdict}
        />
      </CollapsibleTrigger>
      <CollapsibleContent className="border-t">
        <ReindexTargetsTable targets={targets} />
      </CollapsibleContent>
    </Collapsible>
  )
}

export const CollationDatabaseList = ({ databases }: { databases: DbIntegrityDatabase[] }) => (
  <Card className="divide-y overflow-hidden">
    <div className={cn(ROW_GRID_CLASS_NAME, 'py-2 text-xs text-foreground-lighter')}>
      <span>Database</span>
      <span>Status</span>
      <span>Indexes to rebuild</span>
      <span>Size</span>
    </div>
    {databases.map((database) => (
      <DatabaseRow key={database.database} database={database} />
    ))}
  </Card>
)
