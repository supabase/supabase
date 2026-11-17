import { Query } from '@supabase/pg-meta/src/query'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { IS_PLATFORM } from 'common'
import { toast } from 'sonner'

import { tableRowKeys } from './keys'
import { getPrimaryKeys } from './utils'
import type { SupaRow } from '@/components/grid/types'
import { Markdown } from '@/components/interfaces/Markdown'
import { DocsButton } from '@/components/ui/DocsButton'
import { unguarded } from '@/data/fetchers'
import { executeSql } from '@/data/sql/execute-sql-mutation'
import { Entity } from '@/data/table-editor/table-editor-types'
import { DOCS_URL } from '@/lib/constants'
import type { StudioError } from '@/lib/errors/studio-errors'
import { RoleImpersonationState, wrapWithRoleImpersonation } from '@/lib/role-impersonation'
import {
  getSaveAttributes,
  measureTableEditorOperation,
  TABLE_EDITOR_SAVE,
} from '@/lib/table-editor-telemetry'
import { isRoleImpersonationEnabled } from '@/state/role-impersonation-state'
import type { UseCustomMutationOptions } from '@/types'

export type TableRowDeleteVariables = {
  projectRef: string
  connectionString?: string | null
  table: Entity
  rows: SupaRow[]
  roleImpersonationState?: RoleImpersonationState
}

export function getTableRowDeleteSql({
  table,
  rows,
}: Pick<TableRowDeleteVariables, 'table' | 'rows'>) {
  const { primaryKeys, error } = getPrimaryKeys({ table })
  if (error) throw error

  const queryChains = new Query().from(table.name, table.schema ?? undefined).delete()
  if (!primaryKeys || primaryKeys.length === 0) return queryChains.toSql()

  if (primaryKeys.length === 1) {
    const [key] = primaryKeys
    const values = rows.map((row) => row[key])
    return queryChains.filter(key, 'in', values).toSql()
  }

  // Composite primary keys must be matched as whole tuples. Filtering each key
  // column independently matches the cartesian product of the selected values
  // and would delete rows that were never selected.
  const tuples = rows.map((row) => primaryKeys.map((key) => row[key]))
  return queryChains.filter(primaryKeys, 'in', tuples).toSql()
}

export async function deleteTableRow({
  projectRef,
  connectionString,
  table,
  rows,
  roleImpersonationState,
}: TableRowDeleteVariables) {
  const sql = wrapWithRoleImpersonation(
    getTableRowDeleteSql({ table, rows }),
    roleImpersonationState
  )

  const isRoleImpersonation = isRoleImpersonationEnabled(roleImpersonationState?.role)

  return measureTableEditorOperation(
    {
      name: TABLE_EDITOR_SAVE,
      op: TABLE_EDITOR_SAVE,
      attributes: getSaveAttributes({
        saveMode: 'direct',
        deleteRowCount: rows.length,
        isRoleImpersonation,
        isPlatform: IS_PLATFORM,
      }),
    },
    async () => {
      const { result } = await executeSql({
        projectRef,
        connectionString,
        sqlOrigin: 'studio',
        queryName: 'table-row-delete',
        sql,
        isRoleImpersonationEnabled: isRoleImpersonation,
        grant: unguarded.migrating,
      })

      return result
    }
  )
}

type TableRowDeleteData = Awaited<ReturnType<typeof deleteTableRow>>

export const useTableRowDeleteMutation = ({
  onSuccess,
  onError,
  ...options
}: Omit<
  UseCustomMutationOptions<TableRowDeleteData, StudioError, TableRowDeleteVariables>,
  'mutationFn'
> = {}) => {
  const queryClient = useQueryClient()

  return useMutation<TableRowDeleteData, StudioError, TableRowDeleteVariables>({
    mutationFn: (vars) => deleteTableRow(vars),
    async onSuccess(data, variables, context) {
      const { projectRef, table } = variables
      await queryClient.invalidateQueries({
        queryKey: tableRowKeys.tableRowsAndCount(projectRef, table.id),
      })
      await onSuccess?.(data, variables, context)
    },
    async onError(data, variables, context) {
      if (onError === undefined) {
        const { table, rows } = variables
        const isPkError = data.message.includes('Please add a primary key column')
        const isFkError = data.message.includes('violates foreign key constraint')
        const isMultipleRows = rows.length > 1

        if (isFkError) {
          const sourceTable = table.name
          const referencingTable = data.message.split('on table ')[2].replaceAll('"', '')
          const fkName = data.message
            .split('foreign key constraint')[1]
            .split('on table')[0]
            .replaceAll('"', '')
          const initialMessage = isMultipleRows
            ? `Unable to delete rows as one of them is currently referenced by a foreign key constraint from the table \`${referencingTable}\`.`
            : `Unable to delete row as it is currently referenced by a foreign key constraint from the table \`${referencingTable}\`.`
          const resolutionCTA = `Set an on delete behavior on the foreign key relation \`${fkName}\` in the \`${referencingTable}\` table to automatically respond when row(s) are being deleted in the \`${sourceTable}\` table.`

          toast(initialMessage, {
            description: <Markdown content={resolutionCTA} className="[&>p]:m-0" />,
            action: (
              <div className="w-full flex gap-x-2 mx-0! mt-3">
                {/* [Joshen] Ideally we also are able to add this CTA but we can't guarantee this info without an on-demand fetch */}
                {/* <Button asChild key="cta-1" variant="default">
                    <Link href={`/project/${projectRef}/editor`}>
                      View "{referencingTable}" table
                    </Link>
                  </Button> */}
                <DocsButton href={`${DOCS_URL}/guides/database/postgres/cascade-deletes`} />
              </div>
            ),
          })
        } else if (isPkError) {
          toast('Unable to delete row(s) as table has no primary keys', {
            description: (
              <div>
                <p className="text-sm text-foreground-light">
                  Add a primary key column to your table first to serve as a unique identifier for
                  each row before updating or deleting the row.
                </p>
                <div className="mt-3">
                  <DocsButton href={`${DOCS_URL}/guides/database/tables#primary-keys`} />
                </div>
              </div>
            ),
          })
        } else {
          toast.error(`Failed to delete table row: ${data.message}`)
        }
      } else {
        onError(data, variables, context)
      }
    },
    ...options,
  })
}
