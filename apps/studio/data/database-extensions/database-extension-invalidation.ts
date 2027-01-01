import type { QueryClient } from '@tanstack/react-query'

import { databaseExtensionsKeys } from './keys'
import { configKeys } from '@/data/config/keys'
import { databasePoliciesKeys } from '@/data/database-policies/keys'
import { databaseKeys } from '@/data/database/keys'
import { entityTypeKeys } from '@/data/entity-types/keys'
import { enumeratedTypesKeys } from '@/data/enumerated-types/keys'
import { tableEditorKeys } from '@/data/table-editor/keys'
import { tableKeys } from '@/data/tables/keys'

export const invalidateAfterExtensionChange = async (
  queryClient: QueryClient,
  projectRef: string
) => {
  // An extension can add or drop schemas, tables, types and functions, and dropping one with
  // cascade also removes the columns and policies that depend on it
  await Promise.all(
    [
      databaseExtensionsKeys.list(projectRef),
      configKeys.upgradeEligibility(projectRef),
      databaseKeys.schemas(projectRef),
      databaseKeys.databaseFunctions(projectRef),
      databaseKeys.tableColumnsPrefix(projectRef),
      databasePoliciesKeys.list(projectRef),
      entityTypeKeys.list(projectRef),
      enumeratedTypesKeys.list(projectRef),
      tableEditorKeys.tableEditor(projectRef),
      tableKeys.names(projectRef),
      tableKeys.list(projectRef, undefined),
    ].map((queryKey) => queryClient.invalidateQueries({ queryKey }))
  )
}
