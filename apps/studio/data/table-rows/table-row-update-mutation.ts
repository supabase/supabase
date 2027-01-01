import { Query } from '@supabase/pg-meta/src/query'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { IS_PLATFORM } from 'common'
import { toast } from 'sonner'

import { tableRowKeys } from './keys'
import { isUserFaultForValues } from '@/data/error-classification'
import { unguarded } from '@/data/fetchers'
import { executeSql } from '@/data/sql/execute-sql-mutation'
import type { StudioError } from '@/lib/errors/studio-errors'
import { RoleImpersonationState, wrapWithRoleImpersonation } from '@/lib/role-impersonation'
import {
  getSaveAttributes,
  measureTableEditorOperation,
  TABLE_EDITOR_SAVE,
} from '@/lib/table-editor-telemetry'
import { isRoleImpersonationEnabled } from '@/state/role-impersonation-state'
import type { UseCustomMutationOptions } from '@/types'

export type TableRowUpdateVariables = {
  projectRef: string
  connectionString?: string | null
  table: { id: number; name: string; schema?: string }
  configuration: { identifiers: any }
  payload: any
  enumArrayColumns: string[]
  returning?: boolean
  roleImpersonationState?: RoleImpersonationState
}

export function getTableRowUpdateSql({
  table,
  configuration,
  payload,
  returning = false,
  enumArrayColumns,
}: Pick<
  TableRowUpdateVariables,
  'table' | 'payload' | 'configuration' | 'enumArrayColumns' | 'returning'
>) {
  return new Query()
    .from(table.name, table.schema ?? undefined)
    .update(payload, { returning, enumArrayColumns })
    .match(configuration.identifiers)
    .toSql()
}

export async function updateTableRow({
  projectRef,
  connectionString,
  table,
  payload,
  configuration,
  enumArrayColumns,
  returning,
  roleImpersonationState,
}: TableRowUpdateVariables) {
  const sql = wrapWithRoleImpersonation(
    getTableRowUpdateSql({ table, configuration, payload, enumArrayColumns, returning }),
    roleImpersonationState
  )

  const isRoleImpersonation = isRoleImpersonationEnabled(roleImpersonationState?.role)

  return measureTableEditorOperation(
    {
      name: TABLE_EDITOR_SAVE,
      op: TABLE_EDITOR_SAVE,
      attributes: getSaveAttributes({
        saveMode: 'direct',
        editCellCount: Object.keys(payload ?? {}).length,
        isRoleImpersonation,
        isPlatform: IS_PLATFORM,
      }),
    },
    async () => {
      const { result } = await executeSql({
        projectRef,
        connectionString,
        sqlOrigin: 'studio',
        queryName: 'table-row-update',
        isUserFaultSqlState: isUserFaultForValues,
        sql,
        isRoleImpersonationEnabled: isRoleImpersonation,
        queryKey: ['table-row-update', table.id],
        grant: unguarded.migrating,
      })

      return result
    }
  )
}

type TableRowUpdateData = Awaited<ReturnType<typeof updateTableRow>>

export const useTableRowUpdateMutation = ({
  onSuccess,
  onError,
  ...options
}: Omit<
  UseCustomMutationOptions<TableRowUpdateData, StudioError, TableRowUpdateVariables>,
  'mutationFn'
> = {}) => {
  const queryClient = useQueryClient()

  return useMutation<TableRowUpdateData, StudioError, TableRowUpdateVariables>({
    mutationFn: (vars) => updateTableRow(vars),
    async onSuccess(data, variables, context) {
      const { projectRef, table } = variables
      await queryClient.invalidateQueries({
        queryKey: tableRowKeys.tableRows(projectRef, { table: { id: table.id } }),
      })
      await onSuccess?.(data, variables, context)
    },
    async onError(data, variables, context) {
      if (onError === undefined) {
        toast.error(`Failed to update table row: ${data.message}`)
      } else {
        onError(data, variables, context)
      }
    },
    ...options,
  })
}
