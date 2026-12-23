import { getRouteApi, Link } from '@tanstack/react-router'
import { useCallback } from 'react'
import { Button } from 'ui'
import { Admonition } from 'ui-patterns/Admonition'
import { GenericSkeletonLoader } from 'ui-patterns/ShimmeringLoader'

import { DeleteConfirmationDialogs } from './DeleteConfirmationDialogs'
import { SidePanelEditor } from './SidePanelEditor/SidePanelEditor'
import { TableDefinition } from './TableDefinition'
import { useCloseDeletedTableTab } from './useCloseDeletedTableTab'
import { SupabaseGrid } from '@/components/grid/SupabaseGrid'
import { useSyncTableEditorStateFromLocalStorageWithUrl } from '@/components/grid/SupabaseGrid.utils'
import {
  Entity,
  isForeignTable,
  isMaterializedView,
  isTableLike,
  isView,
  TableLike,
} from '@/data/table-editor/table-editor-types'
import { FGA_PERMISSIONS, useAsyncCheckPermissionsV2 } from '@/hooks/misc/useCheckPermissionsV2'
import { useDashboardHistory } from '@/hooks/misc/useDashboardHistory'
import { useQuerySchemaState } from '@/hooks/misc/useSchemaQueryState'
import { useIsProtectedSchema } from '@/hooks/useProtectedSchemas'
import { TableEditorTableStateContextProvider } from '@/state/table-editor-table'
import { useTabRouter, useTabsStateSnapshot } from '@/state/tabs'

const editorEntityRoute = getRouteApi('/project/$ref/editor/$id')

export interface TableGridEditorProps {
  isLoadingSelectedTable?: boolean
  selectedTable?: Entity
}

export const TableGridEditor = ({
  isLoadingSelectedTable = false,
  selectedTable,
}: TableGridEditorProps) => {
  const router = useTabRouter()
  const { ref: projectRef, id } = editorEntityRoute.useParams()
  const { setLastVisitedTable } = useDashboardHistory()
  const { selectedSchema } = useQuerySchemaState()

  const tabs = useTabsStateSnapshot()

  useSyncTableEditorStateFromLocalStorageWithUrl({
    projectRef,
    table: selectedTable,
  })

  const selectedView = editorEntityRoute.useSearch({
    select: (search) => search.view ?? 'data',
  })

  const { can: canEditTables } = useAsyncCheckPermissionsV2(FGA_PERMISSIONS.PROJECT.DATABASE_WRITE)
  const { can: canEditColumns } = useAsyncCheckPermissionsV2(FGA_PERMISSIONS.PROJECT.DATABASE_WRITE)
  const isReadOnly = !canEditTables && !canEditColumns
  const tabId = !!id ? tabs.openTabs.find((x) => x.endsWith(id)) : undefined
  const openTabs = tabs.openTabs.filter((x) => !x.startsWith('sql'))

  const onTableCreated = useCallback(
    (table: { id: number; schema: string }) => {
      router.push(
        `/project/${projectRef}/editor/${table.id}${table.schema ? `?schema=${encodeURIComponent(table.schema)}` : ''}`
      )
    },
    [projectRef, router]
  )

  const { closeDeletedTableTab } = useCloseDeletedTableTab()

  const { isSchemaLocked } = useIsProtectedSchema({ schema: selectedTable?.schema ?? '' })

  // NOTE: DO NOT PUT HOOKS AFTER THIS LINE
  if (isLoadingSelectedTable) {
    return (
      <>
        <div className="flex flex-col">
          <div className="h-10 bg-dash-sidebar dark:bg-surface-100" />
          <div className="h-9 border-y" />
          <div className="p-2 col-span-full">
            <GenericSkeletonLoader />
          </div>
        </div>
        <SidePanelEditor onTableCreated={onTableCreated} />
        <DeleteConfirmationDialogs onTableDeleted={closeDeletedTableTab} />
      </>
    )
  }

  const isViewSelected = isView(selectedTable) || isMaterializedView(selectedTable)
  const isTableSelected = isTableLike(selectedTable)
  const isForeignTableSelected = isForeignTable(selectedTable)

  const canEditViaTableEditor = isTableSelected && !isSchemaLocked
  const editable = !isReadOnly && canEditViaTableEditor

  const gridKey = !!selectedTable
    ? `${selectedTable.schema}_${selectedTable.name}`
    : 'unknown-table'

  /** [Joshen] We're going to need to refactor SupabaseGrid eventually to make the code here more readable
   * For context we previously built the SupabaseGrid as a reusable npm component, but eventually decided
   * to just integrate it directly into the dashboard. The header, and body (+footer) should be decoupled.
   */

  return (
    // When any click happens in a table tab, the tab becomes permanent
    <div className="h-full" onClick={() => tabs.makeActiveTabPermanent()}>
      {!selectedTable ? (
        <div className="flex items-center justify-center h-full">
          <div className="w-[400px]">
            <Admonition
              type="default"
              title={`Unable to find your table with ID ${id}`}
              description="This table doesn't exist in your database"
            >
              {!!tabId ? (
                <Button
                  className="mt-2"
                  onClick={() => {
                    tabs.handleTabClose({
                      id: tabId,
                      router: { ...router, query: { ...router.query, schema: selectedSchema } },
                      editor: 'table',
                      onClearDashboardHistory: () => setLastVisitedTable(undefined),
                    })
                  }}
                >
                  Close tab
                </Button>
              ) : openTabs.length > 0 ? (
                <Button asChild className="mt-2" onClick={() => setLastVisitedTable(undefined)}>
                  <Link
                    to="/project/$ref/editor/$id"
                    params={{ ref: projectRef, id: openTabs[0].split('-')[1] }}
                  >
                    Close tab
                  </Link>
                </Button>
              ) : (
                <Button asChild className="mt-2" onClick={() => setLastVisitedTable(undefined)}>
                  <Link to="/project/$ref/editor" params={{ ref: projectRef }}>
                    Head back
                  </Link>
                </Button>
              )}
            </Admonition>
          </div>
        </div>
      ) : (
        <TableEditorTableStateContextProvider
          // Table ids are per-database OIDs, so the same id can exist in another project.
          key={`table-editor-table-${projectRef}-${selectedTable.id}`}
          projectRef={projectRef}
          table={selectedTable}
          editable={editable}
        >
          <SupabaseGrid
            key={gridKey}
            gridProps={{ height: '100%' }}
            customHeader={
              (isViewSelected || isTableSelected) && selectedView === 'definition' ? (
                <div className="px-2 flex items-center gap-x-2">
                  <p>
                    SQL Definition of <code className="text-sm">{selectedTable.name}</code>{' '}
                  </p>
                  <p className="text-foreground-light text-sm">(Read only)</p>
                </div>
              ) : null
            }
          >
            {(isViewSelected || isTableSelected) && selectedView === 'definition' && (
              <TableDefinition entity={selectedTable} />
            )}
          </SupabaseGrid>

          <DeleteConfirmationDialogs
            selectedTable={selectedTable}
            onTableDeleted={closeDeletedTableTab}
          />
        </TableEditorTableStateContextProvider>
      )}

      {!selectedTable && <DeleteConfirmationDialogs onTableDeleted={closeDeletedTableTab} />}

      <SidePanelEditor
        editable={editable}
        selectedTable={
          isTableSelected || isForeignTableSelected ? (selectedTable as TableLike) : undefined
        }
        onTableCreated={onTableCreated}
      />
    </div>
  )
}
