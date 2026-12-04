import { Loader2Icon } from 'lucide-react'
import { useEffect, useEffectEvent, useState } from 'react'

import {
  buildEntitySelectSql,
  entityQueryId,
  tableViewSchema,
  type QueryEntityBinding,
  type TableView,
} from '@/components/interfaces/Explorer/entityQuery.utils'
import { ExplorerTableTab } from '@/components/interfaces/Explorer/ExplorerTableTab'
import { useCreateQuery } from '@/components/interfaces/Explorer/hooks'
import { useSelectedProjectQuery } from '@/hooks/misc/useSelectedProject'
import { explorerQueryState, useExplorerQueryStateSnapshot } from '@/state/explorer-query'

/**
 * A table's rows, filters and details: the view the Explorer opens a table in, on a page of its
 * own rather than in a tab. Filters and sorts are kept per table, so coming back to one picks up
 * where it was left.
 */
export const ProjectTableView = ({
  entity,
  hideRelationAddAction,
  tableView,
}: {
  entity: QueryEntityBinding
  /** For pages whose header already offers the relation's add action, like Add user */
  hideRelationAddAction?: boolean
  /**
   * Filters and sorts to open with, replacing the ones kept for this table, such as a preset
   * view. Read once on mount, so key the component by the view to apply another one.
   */
  tableView?: TableView
}) => {
  const { data: project } = useSelectedProjectQuery()
  const projectRef = project?.ref
  const querySnap = useExplorerQueryStateSnapshot()
  const { createQuery } = useCreateQuery()
  const id = entityQueryId(entity)

  // The table reads its filters once when it mounts, so it waits until any given view is applied
  const [isReady, setIsReady] = useState(tableView === undefined)

  const ensureDraft = useEffectEvent(() => {
    if (!projectRef) return
    if (!explorerQueryState.restoreDraft({ id, projectRef })) {
      explorerQueryState.createDraft({
        id,
        projectRef,
        name: `${entity.schema}.${entity.name}`,
        sql: buildEntitySelectSql(entity),
        entity,
      })
    }
    if (tableView) {
      explorerQueryState.setTableView({ id, tableView })
      setIsReady(true)
    }
  })
  useEffect(() => ensureDraft(), [id, projectRef])

  const stateDraft = querySnap.drafts[id]
  const draft = stateDraft?.projectRef === projectRef ? stateDraft : undefined

  if (!isReady || draft?._tag !== 'database' || !draft.entity) {
    return (
      <div
        role="status"
        aria-label="Loading table"
        className="flex h-full items-center justify-center"
      >
        <Loader2Icon className="animate-spin text-foreground-muted" size={18} />
      </div>
    )
  }

  return (
    <ExplorerTableTab
      key={id}
      id={id}
      entity={{ ...draft.entity }}
      // A plain copy of the stored view, which the snapshot hands out read-only
      tableView={draft.tableView ? tableViewSchema.parse(draft.tableView) : undefined}
      pendingOpenRow={draft.pendingOpenRow ? { ...draft.pendingOpenRow } : undefined}
      rowLimit={draft.rowLimit}
      result={querySnap.results[id]}
      onResultChange={(result) =>
        explorerQueryState.setResult({ id, result: { ...result, executedAt: Date.now() } })
      }
      onOpenQuery={(sql) => createQuery({ sql, autoRun: true })}
      hideRelationAddAction={hideRelationAddAction}
    />
  )
}
