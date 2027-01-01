import { ident, safeSql } from '@supabase/pg-meta'
import { Query } from '@supabase/pg-meta/src/query'
import { useMutation } from '@tanstack/react-query'
import { toast } from 'sonner'

import { unguarded } from '@/data/fetchers'
import { executeSql } from '@/data/sql/execute-sql-mutation'
import type { StudioError } from '@/lib/errors/studio-errors'
import { RoleImpersonationState, wrapWithRoleImpersonation } from '@/lib/role-impersonation'
import { isRoleImpersonationEnabled } from '@/state/role-impersonation-state'
import type { UseCustomMutationOptions } from '@/types'

const CASTS = {
  text: safeSql`::text`,
  'text[]': safeSql`::text[]`,
}

export type GetCellValueVariables = {
  projectRef: string
  connectionString?: string | null
  table: { schema: string; name: string }
  column: string
  pkMatch: { [key: string]: any }
  roleImpersonationState?: RoleImpersonationState
  /**
   * Return the value as text, or an array with its entries as text. This keeps the exact JSON text
   * and numbers, whereas the default returns parsed values that can lose number precision.
   */
  castTo?: keyof typeof CASTS
}

export function getCellValueSql({
  table,
  column,
  pkMatch,
  castTo,
}: Pick<GetCellValueVariables, 'table' | 'column' | 'pkMatch' | 'castTo'>) {
  return new Query()
    .from(table.name, table.schema ?? undefined)
    .select(castTo ? safeSql`${ident(column)}${CASTS[castTo]} as ${ident(column)}` : ident(column))
    .match(pkMatch)
    .toSql()
}

export async function getCellValue({
  projectRef,
  connectionString,
  table,
  column,
  pkMatch,
  roleImpersonationState,
  castTo,
}: GetCellValueVariables) {
  const sql = wrapWithRoleImpersonation(
    getCellValueSql({ table, column, pkMatch, castTo }),
    roleImpersonationState
  )
  const { result } = await executeSql({
    projectRef,
    connectionString,
    sqlOrigin: 'studio',
    queryName: 'get-cell-value',
    sql,
    isRoleImpersonationEnabled: isRoleImpersonationEnabled(roleImpersonationState?.role),
    grant: unguarded.migrating,
  })
  // Without a match, a custom impersonated role returns the ROLE_IMPERSONATION_NO_RESULTS row instead of no rows
  const row = result?.[0]
  if (!row || !Object.hasOwn(row, column)) throw new Error('Row not found')
  return row[column]
}

type TableRowCreateData = Awaited<ReturnType<typeof getCellValue>>

export const useGetCellValueMutation = ({
  onSuccess,
  onError,
  ...options
}: Omit<
  UseCustomMutationOptions<TableRowCreateData, StudioError, GetCellValueVariables>,
  'mutationFn'
> = {}) => {
  return useMutation<TableRowCreateData, StudioError, GetCellValueVariables>({
    mutationFn: (vars) => getCellValue(vars),
    async onSuccess(data, variables, context) {
      await onSuccess?.(data, variables, context)
    },
    async onError(data, variables, context) {
      if (onError === undefined) {
        toast.error(data.message)
      } else {
        onError(data, variables, context)
      }
    },
    ...options,
  })
}
