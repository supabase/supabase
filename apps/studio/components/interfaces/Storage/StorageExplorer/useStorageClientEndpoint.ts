import { useProjectApiUrl } from '@/data/config/project-endpoint-query'
import { useStorageExplorerState } from '@/state/storage-explorer'

/** The origin the explorer sends its direct Storage API requests to. */
export const useStorageClientEndpoint = () => {
  const { projectRef } = useStorageExplorerState()
  const { storageEndpoint, hostEndpoint, isSuccess } = useProjectApiUrl({ projectRef })
  const endpoint = storageEndpoint ?? hostEndpoint

  return {
    clientEndpoint: endpoint ?? '',
    // A known endpoint survives a failed background refetch, so the explorer isn't blanked by one.
    isReady: isSuccess || endpoint !== undefined,
  }
}
