import { keepPreviousData } from '@tanstack/react-query'
import { useParams } from '@tanstack/react-router'
import { useBreakpoint } from 'common'
import { ChevronDownIcon, TrashIcon } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { ReactNode, useEffect, useRef, useState } from 'react'
import { toast } from 'sonner'
import {
  Button,
  copyToClipboard,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  Separator,
} from 'ui'

import { useInitializeFiltersFromUrl, useSyncFiltersToUrl } from '../../hooks/useFilterLifeCycle'
import { ExportDialog } from './ExportDialog'
import { FilterPopoverNew } from './filter/FilterPopoverNew'
import { formatRowsForCSV, hydrateTruncatedRows } from './Header.utils'
import { SortPopover } from './sort/SortPopover'
import { useTableRowOperations } from '@/components/grid/hooks/useTableRowOperations'
import { useTableSort } from '@/components/grid/hooks/useTableSort'
import type { SupaRow } from '@/components/grid/types'
import { GridHeaderActions } from '@/components/interfaces/TableGridEditor/GridHeaderActions'
import { isValueTruncated } from '@/components/interfaces/TableGridEditor/SidePanelEditor/RowEditor/RowEditor.utils'
import {
  formatTableRowsToJSON,
  formatTableRowsToSQL,
  wrapGridJsonText,
} from '@/components/interfaces/TableGridEditor/TableEntity.utils'
import {
  useExportAllRowsAsCsv,
  useExportAllRowsAsJson,
  useExportAllRowsAsSql,
} from '@/components/layouts/TableEditorLayout/ExportAllRows'
import { ButtonTooltip } from '@/components/ui/ButtonTooltip'
import { Shortcut } from '@/components/ui/Shortcut'
import { useTableRowsCountQuery } from '@/data/table-rows/table-rows-count-query'
import { useTableRowsQuery } from '@/data/table-rows/table-rows-query'
import { useSelectedProjectQuery } from '@/hooks/misc/useSelectedProject'
import { RoleImpersonationState } from '@/lib/role-impersonation'
import { useTrack } from '@/lib/telemetry/track'
import {
  useRoleImpersonationStateSnapshot,
  useSubscribeToImpersonatedRole,
} from '@/state/role-impersonation-state'
import { SHORTCUT_IDS } from '@/state/shortcuts/registry'
import { useTableEditorStateSnapshot } from '@/state/table-editor'
import { useTableEditorTableStateSnapshot } from '@/state/table-editor-table'

export type HeaderProps = {
  customHeader: ReactNode
  isRefetching: boolean
  rows?: SupaRow[]
  tableQueriesEnabled?: boolean
}

export const Header = ({
  customHeader,
  isRefetching,
  rows,
  tableQueriesEnabled = true,
}: HeaderProps) => {
  useInitializeFiltersFromUrl()
  useSyncFiltersToUrl()

  const isMobile = useBreakpoint('md')
  const snap = useTableEditorTableStateSnapshot()
  const [isInputFocus, setIsInputFocus] = useState(false)
  const filterContainerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!isInputFocus) return

    const handleMouseDown = (e: MouseEvent) => {
      const target = e.target as Element
      const withinFilter = filterContainerRef.current?.contains(target)
      const withinPortal = target?.closest?.('[data-radix-popper-content-wrapper]')
      if (!withinFilter && !withinPortal) {
        setIsInputFocus(false)
      }
    }

    document.addEventListener('mousedown', handleMouseDown)
    return () => document.removeEventListener('mousedown', handleMouseDown)
  }, [isInputFocus])

  return (
    <div className="flex flex-wrap md:min-h-10 items-center bg-dash-sidebar dark:bg-surface-100">
      {customHeader ? (
        <div className="flex-1 px-1.5">{customHeader}</div>
      ) : snap.selectedRows.size > 0 ? (
        <div className="flex-1 px-1.5">
          <RowHeader rows={rows} tableQueriesEnabled={tableQueriesEnabled} />
        </div>
      ) : (
        <div
          ref={filterContainerRef}
          className="w-full flex items-center justify-between gap-2 pr-1.5 border-b border-border md:border-none pt-1 md:pt-0"
        >
          <FilterPopoverNew
            isRefetching={isRefetching}
            onInputFocus={() => setIsInputFocus(true)}
            onInputBlur={() => setIsInputFocus(false)}
          />

          {!isMobile && (
            <AnimatePresence>
              {!isInputFocus && (
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{
                    type: 'spring',
                    stiffness: 420,
                    damping: 30,
                    mass: 0.4,
                  }}
                  className="hidden md:flex items-center gap-2 overflow-x-auto"
                >
                  <SortPopover tableQueriesEnabled={tableQueriesEnabled} />
                  <GridHeaderActions table={snap.originalTable} isRefetching={isRefetching} />
                </motion.div>
              )}
            </AnimatePresence>
          )}
        </div>
      )}

      {isMobile && (
        <div className="flex items-center gap-2 overflow-x-auto px-1.5 py-1.5">
          <SortPopover tableQueriesEnabled={tableQueriesEnabled} />
          <GridHeaderActions table={snap.originalTable} isRefetching={isRefetching} />
        </div>
      )}
    </div>
  )
}

type RowHeaderProps = {
  rows?: SupaRow[]
  tableQueriesEnabled?: boolean
}

const RowHeader = ({ rows: visibleRows, tableQueriesEnabled = true }: RowHeaderProps) => {
  const _id = useParams({ strict: false, shouldThrow: false, select: (p) => p?.id })
  const tableId = _id ? Number(_id) : undefined

  const { data: project } = useSelectedProjectQuery()
  const track = useTrack()
  const tableEditorSnap = useTableEditorStateSnapshot()
  const snap = useTableEditorTableStateSnapshot()
  const { deleteRows } = useTableRowOperations()

  const roleImpersonationState = useRoleImpersonationStateSnapshot()
  const isImpersonatingRole = roleImpersonationState.role !== undefined

  const filters = snap.filters
  const { sorts } = useTableSort()

  const [isCopying, setIsCopying] = useState(false)
  const [isExporting, setIsExporting] = useState(false)
  const [showExportModal, setShowExportModal] = useState(false)

  const preflightCheck = !tableEditorSnap.tablesToIgnorePreflightCheck.includes(tableId ?? -1)

  const { data } = useTableRowsQuery(
    {
      projectRef: project?.ref,
      tableId: snap.table.id,
      sorts,
      filters,
      page: snap.page,
      preflightCheck,
      limit: tableEditorSnap.rowsPerPage,
      roleImpersonationState: roleImpersonationState as RoleImpersonationState,
    },
    { enabled: tableQueriesEnabled }
  )

  const { data: countData } = useTableRowsCountQuery(
    {
      projectRef: project?.ref,
      tableId: snap.table.id,
      filters,
      enforceExactCount: snap.enforceExactCount,
      roleImpersonationState: roleImpersonationState as RoleImpersonationState,
    },
    { placeholderData: keepPreviousData, enabled: tableQueriesEnabled }
  )

  const allRows = data?.rows ?? []
  const totalRows = countData?.count ?? 0

  const onSelectAllRows = () => {
    snap.setSelectedRows(new Set(allRows.map((row) => row.idx)), true)
  }

  const onToggleSelectAllInTable = () => {
    if (snap.allRowsSelected) {
      snap.setSelectedRows(new Set(), false)
    } else {
      onSelectAllRows()
    }
  }

  const onRowsDelete = () => {
    const rowIdxs = Array.from(snap.selectedRows) as number[]
    const rows = (visibleRows ?? allRows).filter((x) => rowIdxs.includes(x.idx))

    deleteRows({
      rows,
      table: snap.originalTable,
      allRowsSelected: snap.allRowsSelected,
      totalRows,
      callback: () => {
        snap.resetSelectedRows()
      },
    })
  }

  const onCopyRows = (type: 'csv' | 'json' | 'sql') => {
    if (!project) return toast.error('Project is required')

    const selected = allRows.filter((x) => snap.selectedRows.has(x.idx))

    const hasTruncated = selected.some((row) =>
      Object.values(row).some((v) => typeof v === 'string' && isValueTruncated(v))
    )
    if (hasTruncated && (!snap.table.primaryKey || snap.table.primaryKey.length === 0)) {
      return toast(
        <div>
          <p>Unable to copy selected rows</p>
          <p className="text-foreground-light text-sm">
            A selected row has a column value that needs to be fetched on demand due to its size,
            but the table has no primary key.
          </p>
        </div>,
        { duration: 8000 }
      )
    }

    setIsCopying(true)
    const formatted = (async () => {
      const hydrated = await hydrateTruncatedRows({
        rows: selected,
        table: snap.table,
        projectRef: project.ref,
        connectionString: project.connectionString ?? null,
        roleImpersonationState: roleImpersonationState as RoleImpersonationState,
        jsonAsText: type === 'sql',
      })
      if (hydrated.status !== 'ok') {
        throw new Error('Failed to fetch full values for truncated cells')
      }
      const rows = hydrated.rows
      if (type === 'csv') {
        return formatRowsForCSV({
          rows,
          columns: snap.table!.columns.map((column) => column.name),
        })
      } else if (type === 'sql') {
        // Grid rows carry json columns as text, mark it so SQL output emits it verbatim
        return formatTableRowsToSQL(snap.table, wrapGridJsonText(snap.table, rows))
      } else {
        return formatTableRowsToJSON(snap.table, rows)
      }
    })()

    copyToClipboard(formatted, () => toast.success('Copied rows to clipboard')).finally(() => {
      setIsCopying(false)
    })
  }

  const exportParams = snap.allRowsSelected
    ? ({
        type: 'fetch_all',
        filters,
        sorts,
        roleImpersonationState: roleImpersonationState as RoleImpersonationState,
      } as const)
    : ({
        type: 'provided_rows',
        table: snap.table,
        rows: allRows.filter((x) => snap.selectedRows.has(x.idx)),
        roleImpersonationState: roleImpersonationState as RoleImpersonationState,
      } as const)

  const { exportCsv, confirmationModal: exportCsvConfirmationModal } = useExportAllRowsAsCsv(
    project
      ? {
          enabled: true,
          projectRef: project.ref,
          connectionString: project?.connectionString ?? null,
          entity: snap.table,
          totalRows,
          ...exportParams,
        }
      : { enabled: false }
  )
  const onRowsExportCSV = async () => {
    if (!project) return toast.error('Project is required')

    track('table_editor_rows_export_clicked', {
      format: 'csv',
      allRowsSelected: snap.allRowsSelected,
    })
    setIsExporting(true)
    await exportCsv()
    setIsExporting(false)
  }

  const { exportSql, confirmationModal: exportSqlConfirmationModal } = useExportAllRowsAsSql(
    project
      ? {
          enabled: true,
          projectRef: project.ref,
          connectionString: project?.connectionString ?? null,
          entity: snap.table,
          ...exportParams,
        }
      : { enabled: false }
  )
  const onRowsExportSQL = async () => {
    if (!project) return toast.error('Project is required')

    track('table_editor_rows_export_clicked', {
      format: 'sql',
      allRowsSelected: snap.allRowsSelected,
    })
    setIsExporting(true)
    await exportSql()
    setIsExporting(false)
  }

  const { exportJson, confirmationModal: exportJsonConfirmationModal } = useExportAllRowsAsJson(
    project
      ? {
          enabled: true,
          projectRef: project.ref,
          connectionString: project?.connectionString ?? null,
          entity: snap.table,
          ...exportParams,
        }
      : { enabled: false }
  )
  const onRowsExportJSON = async () => {
    if (!project) return toast.error('Project is required')

    track('table_editor_rows_export_clicked', {
      format: 'json',
      allRowsSelected: snap.allRowsSelected,
    })
    setIsExporting(true)
    await exportJson()
    setIsExporting(false)
  }

  const onRowsExportCLI = () => {
    track('table_editor_rows_export_clicked', {
      format: 'cli',
      allRowsSelected: snap.allRowsSelected,
    })
    setShowExportModal(true)
  }

  useSubscribeToImpersonatedRole(() => {
    if (snap.allRowsSelected || snap.selectedRows.size > 0) {
      snap.resetSelectedRows()
    }
  })

  return (
    <>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-x-2">
          {!snap.allRowsSelected ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button size="tiny" iconRight={<ChevronDownIcon />} loading={isCopying}>
                  Copy
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-40">
                <DropdownMenuItem onClick={() => onCopyRows('csv')}>Copy as CSV</DropdownMenuItem>
                <DropdownMenuItem onClick={() => onCopyRows('sql')}>Copy as SQL</DropdownMenuItem>
                <DropdownMenuItem onClick={() => onCopyRows('json')}>Copy as JSON</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <ButtonTooltip
              disabled
              tooltip={{
                content: {
                  side: 'bottom',
                  className: 'w-64 text-center',
                  text: 'Copy to clipboard is not supported while all rows in the table are selected',
                },
              }}
            >
              Copy
            </ButtonTooltip>
          )}

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button size="tiny" iconRight={<ChevronDownIcon />} loading={isExporting}>
                Export
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className={snap.allRowsSelected ? 'w-52' : 'w-40'}>
              <DropdownMenuItem onClick={onRowsExportCSV}>Export as CSV</DropdownMenuItem>
              <DropdownMenuItem onClick={onRowsExportSQL}>Export as SQL</DropdownMenuItem>
              {snap.allRowsSelected ? (
                <DropdownMenuItem className="group" onClick={onRowsExportCLI}>
                  <div>
                    <p className="group-hover:text-foreground">Export via CLI</p>
                    <p className="text-foreground-lighter">Recommended for large tables</p>
                  </div>
                </DropdownMenuItem>
              ) : (
                <DropdownMenuItem onClick={onRowsExportJSON}>Export as JSON</DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>

          {snap.selectedRows.size > 0 && totalRows > allRows.length && (
            <>
              <div className="h-6 ml-0.5">
                <Separator orientation="vertical" className="bg-border" />
              </div>
              <Shortcut
                id={SHORTCUT_IDS.TABLE_EDITOR_SELECT_ALL_IN_TABLE}
                onTrigger={onToggleSelectAllInTable}
                options={{ registerInCommandMenu: true }}
                side="bottom"
              >
                <Button variant="text" onClick={onToggleSelectAllInTable}>
                  {snap.allRowsSelected ? 'Deselect all rows in table' : 'Select all rows in table'}
                </Button>
              </Shortcut>
            </>
          )}
        </div>

        {snap.editable && (
          <Shortcut
            id={SHORTCUT_IDS.TABLE_EDITOR_DELETE_SELECTED_ROWS}
            onTrigger={onRowsDelete}
            side="bottom"
            options={{
              registerInCommandMenu: true,
              enabled: !(snap.allRowsSelected && isImpersonatingRole),
            }}
          >
            <ButtonTooltip
              variant="danger"
              size="tiny"
              icon={<TrashIcon />}
              onClick={onRowsDelete}
              disabled={snap.allRowsSelected && isImpersonatingRole}
              tooltip={{
                content: {
                  side: 'bottom',
                  text:
                    snap.allRowsSelected && isImpersonatingRole
                      ? 'Table truncation is not supported when impersonating a role'
                      : undefined,
                },
              }}
            >
              {snap.allRowsSelected
                ? `Delete all rows in table`
                : snap.selectedRows.size > 1
                  ? `Delete ${snap.selectedRows.size} rows`
                  : `Delete ${snap.selectedRows.size} row`}
            </ButtonTooltip>
          </Shortcut>
        )}
      </div>

      <ExportDialog
        table={snap.table}
        filters={filters}
        sorts={sorts}
        open={showExportModal}
        onOpenChange={() => setShowExportModal(false)}
      />

      {exportCsvConfirmationModal}
      {exportSqlConfirmationModal}
      {exportJsonConfirmationModal}
    </>
  )
}
