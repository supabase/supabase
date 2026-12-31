import { ident, safeSql } from '@supabase/pg-meta/src/pg-format'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'

import { materializedViewKeys } from './keys'
import { databaseKeys } from '@/data/database/keys'
import { entityTypeKeys } from '@/data/entity-types/keys'
import { unguarded } from '@/data/fetchers'
import { executeSql } from '@/data/sql/execute-sql-mutation'
import { tableEditorKeys } from '@/data/table-editor/keys'
import type { StudioError } from '@/lib/errors/studio-errors'
import type { UseCustomMutationOptions } from '@/types'

export type MaterializedViewDeleteVariables = {
  projectRef: string
  connectionString?: string | null
  id: number
  name: string
  schema: string
  cascade?: boolean
}

export async function deleteMaterializedView({
  projectRef,
  connectionString,
  id,
  name,
  schema,
  cascade = false,
}: MaterializedViewDeleteVariables) {
  const sql = safeSql`DROP MATERIALIZED VIEW ${ident(schema)}.${ident(name)}${cascade ? safeSql` CASCADE` : safeSql``};`

  const { result } = await executeSql<void>({
    projectRef,
    connectionString,
    sqlOrigin: 'studio',
    queryName: 'materialized-view-delete',
    sql,
    queryKey: ['materialized-view', 'delete', id],
    grant: unguarded.migrating,
  })

  return result
}

type MaterializedViewDeleteData = Awaited<ReturnType<typeof deleteMaterializedView>>

export const useMaterializedViewDeleteMutation = ({
  onSuccess,
  onError,
  ...options
}: Omit<
  UseCustomMutationOptions<
    MaterializedViewDeleteData,
    StudioError,
    MaterializedViewDeleteVariables
  >,
  'mutationFn'
> = {}) => {
  const queryClient = useQueryClient()

  return useMutation<MaterializedViewDeleteData, StudioError, MaterializedViewDeleteVariables>({
    mutationFn: (vars) => deleteMaterializedView(vars),
    async onSuccess(data, variables, context) {
      const { id, projectRef, schema } = variables
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: tableEditorKeys.tableEditor(projectRef, id) }),
        queryClient.invalidateQueries({
          queryKey: materializedViewKeys.listBySchema(projectRef, [schema]),
        }),
        queryClient.invalidateQueries({ queryKey: entityTypeKeys.list(projectRef) }),
        queryClient.invalidateQueries({ queryKey: databaseKeys.tableColumnsPrefix(projectRef) }),
      ])

      await onSuccess?.(data, variables, context)
    },
    async onError(data, variables, context) {
      if (onError === undefined) {
        toast.error(`Failed to delete materialized view: ${data.message}`)
      } else {
        onError(data, variables, context)
      }
    },
    ...options,
  })
}
