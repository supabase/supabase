import { useQuery } from '@tanstack/react-query'

import { privilegeKeys } from './keys'
import {
  queryUnsafeEntitiesInApi,
  type ExposedEntity,
} from '@/components/interfaces/Settings/API/DataApiEnableSwitch.utils'
import type { StudioError } from '@/lib/errors/studio-errors'
import type { UseCustomQueryOptions } from '@/types'

type UnsafeApiEntitiesVariables = {
  projectRef?: string
  connectionString?: string | null
  schemas: string[]
}

/**
 * Tables, views and foreign tables in the given schemas that the Data API serves without Row
 * Level Security standing in the way: the same check the Data API runs before it's enabled.
 */
export const useUnsafeApiEntitiesQuery = <TData = ExposedEntity[]>(
  { projectRef, connectionString, schemas }: UnsafeApiEntitiesVariables,
  { enabled = true, ...options }: UseCustomQueryOptions<ExposedEntity[], StudioError, TData> = {}
) =>
  useQuery<ExposedEntity[], StudioError, TData>({
    queryKey: privilegeKeys.unsafeApiEntities(projectRef, schemas),
    queryFn: () => {
      if (!projectRef) throw new Error('projectRef is required')
      return queryUnsafeEntitiesInApi({ projectRef, connectionString, schemas })
    },
    enabled: enabled && typeof projectRef !== 'undefined' && schemas.length > 0,
    ...options,
  })
