import pgMeta from '@supabase/pg-meta'
import { QueryClient, useQuery } from '@tanstack/react-query'
import { z } from 'zod'

import { databaseRoleKeys } from './keys'
import { unguarded } from '@/data/fetchers'
import { SCHEMA_DATA_STALE_TIME } from '@/data/schema-data-stale-time'
import { executeSql } from '@/data/sql/execute-sql-mutation'
import type { StudioError } from '@/lib/errors/studio-errors'
import { UseCustomQueryOptions } from '@/types'

export type DatabaseRolesVariables = {
  projectRef?: string
  connectionString?: string | null
}

export type PgRole = z.infer<typeof pgMeta.roles.zod>

const pgMetaRolesList = pgMeta.roles.list()

export async function getDatabaseRoles(
  { projectRef, connectionString }: DatabaseRolesVariables,
  signal?: AbortSignal
) {
  const { result } = await executeSql(
    {
      projectRef,
      connectionString,
      sqlOrigin: 'studio',
      queryName: 'database-roles',
      sql: pgMetaRolesList.sql,
      queryKey: ['database-roles'],
      grant: unguarded.migrating,
    },
    signal
  )

  return result as PgRole[]
}

export type DatabaseRolesData = z.infer<typeof pgMetaRolesList.zod>
export type DatabaseRolesError = StudioError

export const useDatabaseRolesQuery = <TData = DatabaseRolesData>(
  { projectRef, connectionString }: DatabaseRolesVariables,
  {
    enabled = true,
    ...options
  }: UseCustomQueryOptions<DatabaseRolesData, DatabaseRolesError, TData> = {}
) =>
  useQuery<DatabaseRolesData, DatabaseRolesError, TData>({
    queryKey: databaseRoleKeys.databaseRoles(projectRef),
    queryFn: ({ signal }) => getDatabaseRoles({ projectRef, connectionString }, signal),
    enabled: enabled && typeof projectRef !== 'undefined',
    staleTime: SCHEMA_DATA_STALE_TIME,
    ...options,
  })

export function invalidateRolesQuery(client: QueryClient, projectRef: string | undefined) {
  return client.invalidateQueries({ queryKey: databaseRoleKeys.databaseRoles(projectRef) })
}
