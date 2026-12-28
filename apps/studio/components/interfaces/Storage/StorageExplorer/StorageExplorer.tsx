import { useParams } from 'common'

import { useSelectedBucket } from '../FilesBuckets/useSelectedBucket'
import { ArchivedFilesProvider } from './ArchivedFilesContext'
import { StorageExplorerContent } from './StorageExplorerContent'
import { StorageExplorerNavigationProvider } from './StorageExplorerNavigation'
import { useStorageClientEndpoint } from './useStorageClientEndpoint'
import { useProjectStorageConfigQuery } from '@/data/config/project-storage-config-query'
import { useSelectedProjectQuery } from '@/hooks/misc/useSelectedProject'
import { IS_PLATFORM, PROJECT_STATUS } from '@/lib/constants'
import { useStorageExplorerStateSnapshot } from '@/state/storage-explorer'

export const StorageExplorer = () => {
  const { ref } = useParams()
  const { bucketId, isRestored, debouncedSearchString, itemSearchString, setItemSearchString } =
    useStorageExplorerStateSnapshot()
  useProjectStorageConfigQuery({ projectRef: ref }, { enabled: IS_PLATFORM })
  const { data: bucket, isLoading: isBucketQueryLoading } = useSelectedBucket()

  const { data: project } = useSelectedProjectQuery()
  const isProjectPaused = project?.status === PROJECT_STATUS.INACTIVE
  const { isReady: isEndpointReady } = useStorageClientEndpoint()

  // Nothing may be listed or written before the project, its endpoint and the bucket are known.
  const isBucketReady =
    !isBucketQueryLoading &&
    bucket?.id === bucketId &&
    !!project &&
    !isProjectPaused &&
    isEndpointReady

  // Deliberately not in the URL, so a shared link points at a folder, not someone's filter.

  return (
    <ArchivedFilesProvider>
      <div className="bg-studio flex h-full w-full flex-col">
        {/* `aria-live` rather than `role="status"`, which is how toasts announce here. */}
        <span aria-live="polite" aria-atomic="true" className="sr-only">
          {isBucketReady ? 'Bucket contents loaded' : 'Loading bucket contents'}
        </span>
        <StorageExplorerNavigationProvider
          isBucketReady={isBucketReady}
          searchString={debouncedSearchString}
        >
          <StorageExplorerContent
            itemSearchString={itemSearchString}
            setItemSearchString={setItemSearchString}
            isLoading={!isBucketReady || !isRestored}
          />
        </StorageExplorerNavigationProvider>
      </div>
    </ArchivedFilesProvider>
  )
}

StorageExplorer.displayName = 'StorageExplorer'
