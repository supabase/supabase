import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useContext, useEffect, useEffectEvent } from 'react'

import { buildTableEditorUrl } from '@/components/grid/SupabaseGrid.utils'
import { DeleteConfirmationDialogs } from '@/components/interfaces/TableGridEditor/DeleteConfirmationDialogs'
import { SidePanelEditor } from '@/components/interfaces/TableGridEditor/SidePanelEditor/SidePanelEditor'
import { useCloseDeletedTableTab } from '@/components/interfaces/TableGridEditor/useCloseDeletedTableTab'
import { NewTab } from '@/components/layouts/Tabs/NewTab'
import { useDashboardHistory } from '@/hooks/misc/useDashboardHistory'
import { useQuerySchemaState } from '@/hooks/misc/useSchemaQueryState'
import { splitInternalUrl } from '@/lib/internal-url'
import { TableEditorStateContext } from '@/state/table-editor'
import { editorEntityTypes, useTabsStateSnapshot } from '@/state/tabs'

export const Route = createFileRoute('/project/$ref/editor/')({
  component: TableEditorPage,
})

function TableEditorPage() {
  const navigate = useNavigate()
  const { closeDeletedTableTab } = useCloseDeletedTableTab()
  const { ref: projectRef } = Route.useParams()
  const explicitSchema = Route.useSearch({ select: (search) => search.schema })
  const tabStore = useTabsStateSnapshot()
  const { selectedSchema, setSelectedSchema } = useQuerySchemaState()
  const tableEditor = useContext(TableEditorStateContext)
  const { history, isHistoryLoaded } = useDashboardHistory()

  const onTableCreated = (table: { id: number; schema: string }) => {
    void navigate({
      to: '/project/$ref/editor/$id',
      params: { ref: projectRef, id: String(table.id) },
      search: table.schema ? { schema: table.schema } : undefined,
    })
  }

  // buildTableEditorUrl returns an absolute URL (origin + basePath); split it so the
  // router navigates client-side instead of treating it as a document navigation.
  // Use `replace: true` so the automatic index redirect does not trap browser Back.
  const navigateToTable = (url: string) => {
    const { to, search } = splitInternalUrl(url)
    void navigate({ to, search, replace: true })
  }

  const redirectToLastTable = useEffectEvent(() => {
    // A create link opens the panel and consumes its search parameter before
    // history may finish loading. Keep the panel on this route.
    if (tableEditor.ui.open !== 'none') return

    const lastOpenedTableId = Number(history.editor)
    const lastTableTabId = tabStore.openTabs.find((id) =>
      editorEntityTypes.table.includes(tabStore.tabsMap[id]?.type)
    )
    const lastTableTab = lastTableTabId ? tabStore.tabsMap[lastTableTabId] : undefined
    const lastTabId = lastTableTab?.metadata?.tableId

    // Handle redirect to last opened table tab, or last table tab
    if (Number.isInteger(lastOpenedTableId)) {
      // Tabs are keyed by a prefixed id (e.g. "r-293522"), but history only stores
      // the bare table id, so look up the tab by its metadata instead of by key.
      const lastOpenedTableData = Object.values(tabStore.tabsMap).find(
        (tab) =>
          editorEntityTypes.table.includes(tab.type) && tab.metadata?.tableId === lastOpenedTableId
      )
      const targetSchema = lastOpenedTableData?.metadata?.schema
      // Respect explicit `?schema=` deep links (e.g. `/editor?schema=auth`) instead of
      // blindly redirecting to a last-opened table in a different or unknown schema.
      if (explicitSchema && targetSchema !== explicitSchema) return

      navigateToTable(
        buildTableEditorUrl({
          projectRef,
          tableId: lastOpenedTableId,
          schema: targetSchema,
        })
      )
    } else if (lastTabId !== undefined) {
      const targetSchema = lastTableTab?.metadata?.schema
      if (explicitSchema && targetSchema !== explicitSchema) return

      navigateToTable(
        buildTableEditorUrl({
          projectRef,
          tableId: lastTabId,
          schema: targetSchema,
        })
      )
    } else if (!explicitSchema && selectedSchema !== 'public') {
      setSelectedSchema(selectedSchema)
    }
  })

  useEffect(() => {
    if (isHistoryLoaded && projectRef) {
      redirectToLastTable()
    }
  }, [isHistoryLoaded, projectRef])

  return (
    <>
      <NewTab />
      <SidePanelEditor onTableCreated={onTableCreated} />
      <DeleteConfirmationDialogs onTableDeleted={closeDeletedTableTab} />
    </>
  )
}
