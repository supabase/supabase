import { getApiFunctionPrivilegesSql } from '@supabase/pg-meta'
import { useQuery } from '@tanstack/react-query'
import { z } from 'zod'

import { privilegeKeys } from './keys'
import { executeSql } from '@/data/sql/execute-sql-mutation'
import type { StudioError } from '@/lib/errors/studio-errors'
import type { GrantFor } from '@/lib/grants'
import type { UseCustomQueryOptions } from '@/types'

const apiFunctionPrivilegeSchema = z.object({
  schema: z.string(),
  name: z.string(),
  anon: z.boolean(),
  authenticated: z.boolean(),
  service_role: z.boolean(),
})
const apiFunctionPrivilegesResultSchema = z.array(
  z.object({ functions: z.array(apiFunctionPrivilegeSchema) })
)

export type ApiFunctionPrivilege = z.infer<typeof apiFunctionPrivilegeSchema>

type ApiFunctionPrivilegesVariables = {
  projectRef?: string
  connectionString?: string | null
  schemas: string[]
  grant?: GrantFor<'post', '/platform/pg-meta/{ref}/query', 'read'>
}

async function getApiFunctionPrivileges(
  { projectRef, connectionString, schemas, grant }: ApiFunctionPrivilegesVariables,
  signal?: AbortSignal
): Promise<ApiFunctionPrivilege[]> {
  if (!projectRef) throw new Error('projectRef is required')
  if (!grant) throw new Error('grant is required')

  const { result } = await executeSql(
    {
      projectRef,
      connectionString,
      sql: getApiFunctionPrivilegesSql({ schemas }),
      sqlOrigin: 'studio',
      queryName: 'api-function-privileges',
      queryKey: ['api-function-privileges', schemas.join(',')],
      grant,
    },
    signal
  )

  return apiFunctionPrivilegesResultSchema.parse(result)[0]?.functions ?? []
}

/** Which API roles can call each function in the schemas the Data API serves */
export const useApiFunctionPrivilegesQuery = <TData = ApiFunctionPrivilege[]>(
  { projectRef, connectionString, schemas, grant }: ApiFunctionPrivilegesVariables,
  {
    enabled = true,
    ...options
  }: UseCustomQueryOptions<ApiFunctionPrivilege[], StudioError, TData> = {}
) =>
  useQuery<ApiFunctionPrivilege[], StudioError, TData>({
    queryKey: privilegeKeys.apiFunctionPrivileges(projectRef, schemas),
    queryFn: ({ signal }) =>
      getApiFunctionPrivileges({ projectRef, connectionString, schemas, grant }, signal),
    enabled: enabled && typeof projectRef !== 'undefined' && schemas.length > 0 && !!grant,
    ...options,
  })
