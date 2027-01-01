import { getUpdateEnumeratedTypeSQL } from '@supabase/pg-meta'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'

import { enumeratedTypesKeys } from './keys'
import { databaseKeys } from '@/data/database/keys'
import { unguarded } from '@/data/fetchers'
import { executeSql } from '@/data/sql/execute-sql-mutation'
import { tableEditorKeys } from '@/data/table-editor/keys'
import { tableKeys } from '@/data/tables/keys'
import type { StudioError } from '@/lib/errors/studio-errors'
import type { UseCustomMutationOptions } from '@/types'

export type EnumeratedTypeUpdateVariables = {
  projectRef: string
  connectionString?: string | null
  schema: string
  name: { original: string; updated: string }
  description?: string
  values?: { original: string; updated: string; isNew: boolean }[]
}

export async function updateEnumeratedType({
  projectRef,
  connectionString,
  schema,
  name,
  description,
  values = [],
}: EnumeratedTypeUpdateVariables) {
  const sql = getUpdateEnumeratedTypeSQL({ schema, name, description, values })
  const { result } = await executeSql({
    projectRef,
    connectionString,
    sqlOrigin: 'studio',
    queryName: 'enumerated-type-update',
    sql,
    grant: unguarded.migrating,
  })
  return result
}

type EnumeratedTypeUpdateData = Awaited<ReturnType<typeof updateEnumeratedType>>

export const useEnumeratedTypeUpdateMutation = ({
  onSuccess,
  onError,
  ...options
}: Omit<
  UseCustomMutationOptions<EnumeratedTypeUpdateData, StudioError, EnumeratedTypeUpdateVariables>,
  'mutationFn'
> = {}) => {
  const queryClient = useQueryClient()

  return useMutation<EnumeratedTypeUpdateData, StudioError, EnumeratedTypeUpdateVariables>({
    mutationFn: (vars) => updateEnumeratedType(vars),
    async onSuccess(data, variables, context) {
      const { projectRef } = variables
      // Renaming a type also changes the type name shown on every column that uses it
      await Promise.all(
        [
          enumeratedTypesKeys.list(projectRef),
          databaseKeys.tableColumnsPrefix(projectRef),
          databaseKeys.databaseFunctions(projectRef),
          databaseKeys.tableDefinitionPrefix(projectRef),
          tableEditorKeys.tableEditor(projectRef),
          tableKeys.list(projectRef, undefined),
          tableKeys.retrievePrefix(projectRef),
        ].map((queryKey) => queryClient.invalidateQueries({ queryKey }))
      )
      await onSuccess?.(data, variables, context)
    },
    async onError(data, variables, context) {
      if (onError === undefined) {
        toast.error(`Failed to add value to enumerated type: ${data.message}`)
      } else {
        onError(data, variables, context)
      }
    },
    ...options,
  })
}
