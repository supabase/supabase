import { queryOptions } from '@tanstack/react-query'

import { parseDbIntegritySnapshot, type DbIntegrityOperation } from './db-integrity.schema'
import { databaseKeys } from './keys'
import { get, handleError } from '@/data/fetchers'
import { IS_PLATFORM } from '@/lib/constants'
import type { StudioError } from '@/lib/errors/studio-errors'

export type DbIntegrityVariables = {
  projectRef?: string
  operation: DbIntegrityOperation
}

export type DbIntegrityError = StudioError

/** A 404 means no task exists for this operation yet, and an unreadable payload reads the same way. */
async function getDbIntegrityTask(
  { projectRef, operation }: DbIntegrityVariables,
  signal?: AbortSignal
) {
  if (!projectRef) throw new Error('projectRef is required')

  const { data, error } = await get('/platform/database/{ref}/db-integrity/operations/{op}', {
    params: { path: { ref: projectRef, op: operation } },
    signal,
  })

  if (error) {
    if ((error as { code?: number }).code === 404) return null
    handleError(error)
  }

  return parseDbIntegritySnapshot(data)
}

export type DbIntegrityData = Awaited<ReturnType<typeof getDbIntegrityTask>>

export const dbIntegrityQueryOptions = ({ projectRef, operation }: DbIntegrityVariables) =>
  queryOptions<DbIntegrityData, DbIntegrityError>({
    queryKey: databaseKeys.dbIntegrity(projectRef, operation),
    queryFn: ({ signal }) => getDbIntegrityTask({ projectRef, operation }, signal),
    enabled: IS_PLATFORM && typeof projectRef !== 'undefined',
  })
