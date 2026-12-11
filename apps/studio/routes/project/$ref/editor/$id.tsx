import { createFileRoute } from '@tanstack/react-router'
import { useEffect } from 'react'

import {
  formatFilterURLParams,
  formatSortURLParams,
  loadTableEditorStateFromLocalStorage,
} from '@/components/grid/SupabaseGrid.utils'
import { TableGridEditor } from '@/components/interfaces/TableGridEditor/TableGridEditor'
import { isValidConnString } from '@/data/fetchers'
import { projectDetailQueryOptions } from '@/data/projects/project-detail-query'
import { getConnectionStringForReadOps } from '@/data/read-replicas/replicas-query'
import {
  tableEditorQueryOptions,
  useTableEditorQuery,
} from '@/data/table-editor/table-editor-query'
import { tableRowsQueryOptions } from '@/data/table-rows/table-rows-query'
import { useSelectedProjectQuery } from '@/hooks/misc/useSelectedProject'
import { IS_PLATFORM, PROJECT_STATUS } from '@/lib/constants'
import { getRoleImpersonationState } from '@/state/role-impersonation-state'
import { isPreflightCheckIgnored, TABLE_EDITOR_DEFAULT_ROWS_PER_PAGE } from '@/state/table-editor'
import { createTabId, useTabsStateSnapshot } from '@/state/tabs'

function toStringArray(value: unknown): string[] | undefined {
  if (typeof value === 'string') return [value]
  if (Array.isArray(value)) return value.filter((item): item is string => typeof item === 'string')
  return undefined
}

export const Route = createFileRoute('/project/$ref/editor/$id')({
  loaderDeps: ({ search }) => {
    const record = search as Record<string, unknown>
    return {
      sort: toStringArray(record.sort),
      filter: toStringArray(record.filter),
    }
  },
  loader: ({ context, params, deps, cause }) => {
    const id = Number(params.id)
    if (!params.ref || params.ref === '_' || !id || isNaN(id)) return

    void (async () => {
      const project = await context.queryClient.ensureQueryData(
        projectDetailQueryOptions({
          ref: params.ref,
          skipWake: cause === 'preload',
        })
      )
      if (
        !isValidConnString(project.connectionString) ||
        (IS_PLATFORM && project.status !== PROJECT_STATUS.ACTIVE_HEALTHY)
      ) {
        return
      }

      const { connectionString, identifier: readReplicaIdentifier } = getConnectionStringForReadOps(
        context.queryClient,
        project
      )

      const entity = await context.queryClient.ensureQueryData(
        tableEditorQueryOptions({
          projectRef: project.ref,
          connectionString,
          id,
        })
      )
      if (!entity) return

      const { sorts: localSorts = [], filters: localFilters = [] } =
        loadTableEditorStateFromLocalStorage(project.ref, entity.id) ?? {}
      const roleImpersonationState = getRoleImpersonationState(project.ref)
      const preflightCheck = !isPreflightCheckIgnored(project.ref, id)

      await context.queryClient.ensureQueryData(
        tableRowsQueryOptions({
          projectRef: project.ref,
          connectionString,
          readReplicaIdentifier,
          tableId: id,
          sorts: formatSortURLParams(entity, deps.sort ?? localSorts),
          filters: formatFilterURLParams(deps.filter ?? localFilters),
          page: 1,
          limit: TABLE_EDITOR_DEFAULT_ROWS_PER_PAGE,
          preflightCheck,
          roleImpersonationState,
        })
      )
    })().catch(() => {})
  },
  component: TableEditorPage,
})

function TableEditorPage() {
  const { id: _id, ref: projectRef } = Route.useParams()
  const id = _id ? Number(_id) : undefined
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
    if (selectedTable && projectRef) {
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
  }, [selectedTable, id, projectRef])

  return <TableGridEditor isLoadingSelectedTable={isLoading} selectedTable={selectedTable} />
}
