import { QueryClient } from '@tanstack/react-query'
import { describe, expect, test } from 'vitest'

import { invalidateAfterExtensionChange } from '@/data/database-extensions/database-extension-invalidation'
import { databasePoliciesKeys } from '@/data/database-policies/keys'
import { databaseKeys } from '@/data/database/keys'
import { entityTypeKeys } from '@/data/entity-types/keys'
import { enumeratedTypesKeys } from '@/data/enumerated-types/keys'
import { tableEditorKeys } from '@/data/table-editor/keys'
import { tableKeys } from '@/data/tables/keys'

const cachedSchemaQueries = (projectRef: string) => [
  databaseKeys.schemas(projectRef),
  databaseKeys.databaseFunctions(projectRef, 'public'),
  databaseKeys.tableColumns(projectRef, 'public', 'todos'),
  databasePoliciesKeys.list(projectRef, ['public']),
  entityTypeKeys.list(projectRef, { schemas: ['public'] }),
  enumeratedTypesKeys.list(projectRef, ['public']),
  tableEditorKeys.tableEditor(projectRef, 1),
  tableKeys.list(projectRef, 'public', { includeColumns: true }),
  tableKeys.infiniteList(projectRef, 'public', { pageSize: 100 }),
]

describe('invalidateAfterExtensionChange', () => {
  test('marks cached schema data stale for that project only', async () => {
    const queryClient = new QueryClient()
    const affected = cachedSchemaQueries('project-ref')
    const unaffected = cachedSchemaQueries('other-ref')
    for (const queryKey of [...affected, ...unaffected]) queryClient.setQueryData(queryKey, [])

    await invalidateAfterExtensionChange(queryClient, 'project-ref')

    for (const queryKey of affected) {
      expect(queryClient.getQueryState(queryKey)?.isInvalidated, String(queryKey)).toBe(true)
    }
    for (const queryKey of unaffected) {
      expect(queryClient.getQueryState(queryKey)?.isInvalidated, String(queryKey)).toBe(false)
    }
  })
})
