import { createFileRoute } from '@tanstack/react-router'
import { useEffect } from 'react'
import { z } from 'zod'

import { TableGridEditor } from '@/components/interfaces/TableGridEditor/TableGridEditor'
import { useTableEditorQuery } from '@/data/table-editor/table-editor-query'
import { useSelectedProjectQuery } from '@/hooks/misc/useSelectedProject'
import { searchBoolean, searchEnum, searchStringArray } from '@/lib/search-params'
import { createTabId, useTabsStateSnapshot } from '@/state/tabs'

const TableEditorEntitySearchSchema = z.object({
  view: searchEnum(['data', 'definition']),
  showWarning: searchBoolean(),
  filter: searchStringArray(),
  sort: searchStringArray(),
})

export const Route = createFileRoute('/project/$ref/editor/$id')({
  validateSearch: TableEditorEntitySearchSchema,
  component: TableEditorPage,
})

function TableEditorPage() {
  const { id: _id } = Route.useParams()
  const id = Number(_id)
  const store = useTabsStateSnapshot()

  const { data: project } = useSelectedProjectQuery()
  const { data: selectedTable, isPending: isLoading } = useTableEditorQuery({
    projectRef: project?.ref,
    connectionString: project?.connectionString,
    id,
  })

  /**
   * Effect: Creates or updates tab when table is loaded
   * Runs when:
   * - selectedTable changes (when a new table is loaded)
   * - id changes (when URL parameter changes)
   */

  useEffect(() => {
    if (selectedTable) {
      const tabId = createTabId(selectedTable.entity_type, { id: selectedTable.id })
      if (!store.tabsMap[tabId]) {
        store.addTab({
          id: tabId,
          type: selectedTable.entity_type,
          label: selectedTable.name,
          metadata: {
            schema: selectedTable.schema,
            name: selectedTable.name,
            tableId: id,
          },
        })
      } else {
        // If tab already exists, just make it active
        store.makeTabActive(tabId)
      }
    }
  }, [selectedTable, id])

  return <TableGridEditor isLoadingSelectedTable={isLoading} selectedTable={selectedTable} />
}
