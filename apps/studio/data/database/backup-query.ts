import { useQuery } from '@tanstack/react-query'

import { databaseKeys } from './keys'
import { get, handleError, unguarded } from '@/data/fetchers'
import type { StudioError } from '@/lib/errors/studio-errors'
import type { UseCustomQueryOptions } from '@/types'

export type DownloadableBackupVariables = {
  projectRef?: string
}

export async function getDownloadableBackup(
  { projectRef }: DownloadableBackupVariables,
  signal?: AbortSignal
) {
  if (!projectRef) throw new Error('Project ref is required')

  const { data, error } = await get(`/platform/database/{ref}/backups/downloadable-backups`, {
    params: { path: { ref: projectRef } },
    signal,
    grant: unguarded.migrating,
  })

  if (error) handleError(error)
  return data
}

export type DownloadableBackupData = Awaited<ReturnType<typeof getDownloadableBackup>>
export type DownloadableBackupError = StudioError

export const useDownloadableBackupQuery = <TData = DownloadableBackupData>(
  { projectRef }: DownloadableBackupVariables,
  {
    enabled = true,
    ...options
  }: UseCustomQueryOptions<DownloadableBackupData, DownloadableBackupError, TData> = {}
) =>
  useQuery<DownloadableBackupData, DownloadableBackupError, TData>({
    queryKey: databaseKeys.downloadableBackups(projectRef),
    queryFn: ({ signal }) => getDownloadableBackup({ projectRef }, signal),
    enabled: enabled && typeof projectRef !== 'undefined',
    ...options,
  })
