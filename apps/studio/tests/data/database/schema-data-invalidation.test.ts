import { focusManager, QueryClient } from '@tanstack/react-query'
import { describe, expect, test } from 'vitest'

import { databasePoliciesKeys } from '@/data/database-policies/keys'
import { databaseRoleKeys } from '@/data/database-roles/keys'
import { databaseKeys } from '@/data/database/keys'
import {
  invalidateSchemaData,
  refreshSchemaDataOnTabReturn,
} from '@/data/database/schema-data-invalidation'
import { entityTypeKeys } from '@/data/entity-types/keys'
import { enumeratedTypesKeys } from '@/data/enumerated-types/keys'
import { tableEditorKeys } from '@/data/table-editor/keys'
import { tableKeys } from '@/data/tables/keys'

const cachedSchemaQueries = (projectRef: string) => [
  databaseKeys.schemas(projectRef),
  databaseKeys.databaseFunctions(projectRef, 'public'),
  databaseKeys.tableColumns(projectRef, 'public', 'todos'),
  databaseKeys.foreignKeyConstraints(projectRef, 'public'),
  databasePoliciesKeys.list(projectRef, ['public']),
  databaseRoleKeys.databaseRoles(projectRef),
  tableKeys.retrieve(projectRef, 'todos', 'public'),
  entityTypeKeys.list(projectRef, { schemas: ['public'] }),
  enumeratedTypesKeys.list(projectRef, ['public']),
  tableEditorKeys.tableEditor(projectRef, 1),
  tableKeys.list(projectRef, 'public', { includeColumns: true }),
  tableKeys.infiniteList(projectRef, 'public', { pageSize: 100 }),
]

describe('invalidateSchemaData', () => {
  test('marks cached schema data stale for that project only', async () => {
    const queryClient = new QueryClient()
    const affected = cachedSchemaQueries('project-ref')
    const unaffected = cachedSchemaQueries('other-ref')
    for (const queryKey of [...affected, ...unaffected]) queryClient.setQueryData(queryKey, [])

    await invalidateSchemaData(queryClient, 'project-ref')

    for (const queryKey of affected) {
      expect(queryClient.getQueryState(queryKey)?.isInvalidated, String(queryKey)).toBe(true)
    }
    for (const queryKey of unaffected) {
      expect(queryClient.getQueryState(queryKey)?.isInvalidated, String(queryKey)).toBe(false)
    }
  })
})

describe('refreshSchemaDataOnTabReturn', () => {
  test('marks schema data stale when the tab is focused again', () => {
    const queryClient = new QueryClient()
    const columns = databaseKeys.tableColumns('project-ref', 'public', 'todos')
    const closedTable = tableEditorKeys.tableEditor('project-ref', 1)
    queryClient.setQueryData(columns, [])
    queryClient.setQueryData(closedTable, {})
    const unsubscribe = refreshSchemaDataOnTabReturn(queryClient, 'project-ref')

    focusManager.setFocused(false)
    expect(queryClient.getQueryState(columns)?.isInvalidated).toBe(false)

    focusManager.setFocused(true)
    expect(queryClient.getQueryState(columns)?.isInvalidated).toBe(true)
    // The table editor ignores staleness on mount, so it has to be dropped instead
    expect(queryClient.getQueryState(closedTable)).toBeUndefined()

    unsubscribe()
    focusManager.setFocused(undefined)
  })
})
