import { useQuery, type QueryClient } from '@tanstack/react-query'
import { LOCAL_STORAGE_KEYS, safeLocalStorage, useFeatureFlags, useFlag, useParams } from 'common'

import { replicaKeys } from './keys'
import { DashboardPreference } from '@/components/interfaces/Settings/General/DashboardPreferences'
import type { components } from '@/data/api'
import { get, handleError } from '@/data/fetchers'
import { useLocalStorageQuery } from '@/hooks/misc/useLocalStorage'
import { useSelectedProjectQuery } from '@/hooks/misc/useSelectedProject'
import type { StudioError } from '@/lib/errors/studio-errors'
import { EMPTY_ARR } from '@/lib/void'
import type { UseCustomQueryOptions } from '@/types'

/**
 * Unless explicitly defined here, caps default to `READ_REPLICAS_MAX_COUNT`.
 */
export const READ_REPLICA_COMPUTE_CAPS: Record<string, number> = {
  ci_pico: 0,
  ci_nano: 0,
  ci_micro: 0,
  ci_small: 4,
  ci_medium: 4,
  ci_large: 4,
}

export const READ_REPLICAS_MAX_COUNT = 5

export function getMaxReplicas(computeAddon?: string): number {
  return READ_REPLICA_COMPUTE_CAPS[`${computeAddon}`] ?? READ_REPLICAS_MAX_COUNT
}

export type ReadReplicasVariables = {
  projectRef?: string
}

export type Database = components['schemas']['DatabaseDetailResponse_Output']

export async function getReadReplicas(
  { projectRef }: ReadReplicasVariables,
  signal?: AbortSignal,
  headers?: HeadersInit
) {
  if (!projectRef) throw new Error('Project ref is required')

  const { data, error } = await get(`/platform/projects/{ref}/databases`, {
    params: { path: { ref: projectRef } },
    headers,
    signal,
  })

  if (error) handleError(error)
  return Array.isArray(data) ? data : EMPTY_ARR
}

export type ReadReplicasData = Awaited<ReturnType<typeof getReadReplicas>>
export type ReadReplicasError = StudioError

export const useReadReplicasQuery = <TData = ReadReplicasData>(
  { projectRef }: ReadReplicasVariables,
  {
    enabled = true,
    ...options
  }: UseCustomQueryOptions<ReadReplicasData, ReadReplicasError, TData> = {}
) => {
  return useQuery<ReadReplicasData, ReadReplicasError, TData>({
    queryKey: replicaKeys.list(projectRef),
    queryFn: ({ signal }) => getReadReplicas({ projectRef }, signal),
    enabled: enabled && typeof projectRef !== 'undefined',
    ...options,
  })
}

export const usePrimaryDatabase = ({ projectRef }: { projectRef?: string }) => {
  const {
    data: databases = [],
    error,
    isPending: isLoading,
    isError,
    isSuccess,
  } = useReadReplicasQuery({ projectRef })
  const primaryDatabase = databases.find((x) => x.identifier === projectRef)
  return { database: primaryDatabase, error, isLoading, isError, isSuccess }
}

let isDashboardPreferencesFlagEnabled = false

export function setDashboardPreferencesFlagEnabled(enabled: boolean) {
  isDashboardPreferencesFlagEnabled = enabled
}

function resolveReadOpsDatabase(
  project: { ref: string; connectionString?: string | null },
  databases: ReadReplicasData | undefined,
  defaultDatabase: string | undefined,
  showDashboardPreferences: boolean
) {
  if (!showDashboardPreferences) {
    return {
      type: 'primary' as const,
      identifier: project.ref,
      connectionString: project.connectionString,
    }
  }

  const readReplica =
    defaultDatabase && defaultDatabase !== project.ref
      ? databases?.find(
          (x) =>
            x.identifier !== project.ref &&
            x.status === 'ACTIVE_HEALTHY' &&
            x.identifier === defaultDatabase
        )
      : undefined

  return readReplica
    ? {
        type: 'replica' as const,
        identifier: readReplica.identifier,
        connectionString: readReplica.connectionString,
      }
    : {
        type: 'primary' as const,
        identifier: project.ref,
        connectionString: project.connectionString,
      }
}

export function getConnectionStringForReadOps(
  queryClient: QueryClient,
  project: { ref: string; connectionString?: string | null }
) {
  if (!isDashboardPreferencesFlagEnabled) {
    return resolveReadOpsDatabase(project, undefined, undefined, false)
  }

  const item = safeLocalStorage.getItem(LOCAL_STORAGE_KEYS.DASHBOARD_PREFERENCES(project.ref))
  let defaultDatabase: string | undefined
  if (item) {
    try {
      defaultDatabase = (JSON.parse(item) as DashboardPreference)?.defaultDatabase
    } catch {
      // Ignore corrupt localStorage and fall back to primary
    }
  }

  const databases = defaultDatabase
    ? queryClient.getQueryData<ReadReplicasData>(replicaKeys.list(project.ref))
    : undefined
  return resolveReadOpsDatabase(project, databases, defaultDatabase, true)
}

/**
 * [Joshen] JFYI this logic here can and should be optimized
 * Returns the connection string of read replica if available, otherwise default to project's (primary)
 * If multiple read replicas available, (naively) prioritise replica in the same region as primary
 * to minimize any latency. Otherwise just use the first available read replica
 */
export const useConnectionStringForReadOps = (): {
  type: 'replica' | 'primary' | undefined
  identifier: string | undefined
  connectionString: string | undefined | null
} => {
  const { ref: projectRef } = useParams()
  const { hasLoaded: flagsLoaded } = useFeatureFlags()
  const showDashboardPreferences = useFlag('dashboardPreferences')

  const [dashboardPreferences, , { isLoading: isLoadingLocalStorage }] =
    useLocalStorageQuery<DashboardPreference>(
      LOCAL_STORAGE_KEYS.DASHBOARD_PREFERENCES(projectRef ?? '_'),
      {}
    )

  const { data: project, isSuccess: isSuccessProject } = useSelectedProjectQuery()
  const { data: databases = [], isLoading: isLoadingDatabases } = useReadReplicasQuery({
    projectRef: project?.ref,
  })

  if (!isSuccessProject || isLoadingDatabases || !flagsLoaded || isLoadingLocalStorage) {
    return { connectionString: undefined, type: undefined, identifier: undefined }
  }

  return resolveReadOpsDatabase(
    project,
    databases,
    dashboardPreferences.defaultDatabase,
    showDashboardPreferences
  )
}
