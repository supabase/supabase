import type { QueryClient } from '@tanstack/react-query'

import { configKeys } from '@/data/config/keys'
import { databaseExtensionsKeys } from '@/data/database-extensions/keys'
import { databasePoliciesKeys } from '@/data/database-policies/keys'
import { databaseKeys } from '@/data/database/keys'
import { entityTypeKeys } from '@/data/entity-types/keys'
import { enumeratedTypesKeys } from '@/data/enumerated-types/keys'
import { tableEditorKeys } from '@/data/table-editor/keys'
import { tableKeys } from '@/data/tables/keys'

/** For actions that can create or drop objects anywhere in the database. */
export const invalidateSchemaData = async (queryClient: QueryClient, projectRef: string) => {
  // Besides the objects themselves, a drop with cascade removes the columns and policies that
  // depend on them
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
