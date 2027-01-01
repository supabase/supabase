import { focusManager, type QueryClient } from '@tanstack/react-query'

import { configKeys } from '@/data/config/keys'
import { databaseExtensionsKeys } from '@/data/database-extensions/keys'
import { databasePoliciesKeys } from '@/data/database-policies/keys'
import { databaseRoleKeys } from '@/data/database-roles/keys'
import { databaseKeys } from '@/data/database/keys'
import { entityTypeKeys } from '@/data/entity-types/keys'
import { enumeratedTypesKeys } from '@/data/enumerated-types/keys'
import { isQueryEndpointStatementTimeout } from '@/data/query-client'
import { tableEditorKeys } from '@/data/table-editor/keys'
import { tableKeys } from '@/data/tables/keys'

const getSchemaDataKeys = (projectRef: string) => [
  databaseExtensionsKeys.list(projectRef),
  databaseKeys.schemas(projectRef),
  databaseKeys.databaseFunctions(projectRef),
  databaseKeys.tableColumnsPrefix(projectRef),
  databaseKeys.foreignKeyConstraintsPrefix(projectRef),
  databasePoliciesKeys.list(projectRef),
  databaseRoleKeys.databaseRoles(projectRef),
  entityTypeKeys.list(projectRef),
  enumeratedTypesKeys.list(projectRef),
  tableEditorKeys.tableEditor(projectRef),
  tableKeys.names(projectRef),
  tableKeys.list(projectRef, undefined),
  tableKeys.retrievePrefix(projectRef),
]

/** For actions that can create or drop objects anywhere in the database. */
export const invalidateSchemaData = async (queryClient: QueryClient, projectRef: string) => {
  // Besides the objects themselves, a drop with cascade removes the columns, foreign keys and
  // policies that depend on them
  await Promise.all(
    [configKeys.upgradeEligibility(projectRef), ...getSchemaDataKeys(projectRef)].map((queryKey) =>
      queryClient.invalidateQueries({ queryKey })
    )
  )
}

/**
 * Schema data is cached for longer than other queries, but it can change while the tab is in the
 * background (CLI, psql, an agent), so returning to the tab has to mark it out of date.
 */
export const refreshSchemaDataOnTabReturn = (queryClient: QueryClient, projectRef: string) =>
  focusManager.subscribe((isFocused) => {
    if (!isFocused) return

    getSchemaDataKeys(projectRef).forEach((queryKey) => {
      // Same rule as refetch on focus: a query that timed out shouldn't run again by itself
      void queryClient.invalidateQueries({
        queryKey,
        predicate: (query) => !isQueryEndpointStatementTimeout(query.state.error),
      })
    })
  })
