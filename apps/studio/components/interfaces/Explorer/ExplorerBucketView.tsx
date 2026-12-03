import { useParams } from 'common'

import { PublicBucketWarning } from '@/components/interfaces/Storage/FilesBuckets/PublicBucketWarning'
import { useSelectedBucket } from '@/components/interfaces/Storage/FilesBuckets/useSelectedBucket'
import StorageBucketsError from '@/components/interfaces/Storage/StorageBucketsError'
import { StorageExplorer } from '@/components/interfaces/Storage/StorageExplorer/StorageExplorer'
import { StorageExplorerStateContextProvider } from '@/state/storage-explorer'

/**
 * A Storage bucket's files: the Storage page's file browser, with its uploads and previews, and
 * the warning a public bucket carries. Bucket settings and policies stay on the Storage page.
 */
export const ExplorerBucketView = () => {
  const { ref, bucketId } = useParams()
  const { error, isError } = useSelectedBucket()

  if (isError) return <StorageBucketsError error={error} />

  return (
    <StorageExplorerStateContextProvider key={`storage-explorer-state-${ref}`}>
      <div className="flex h-full flex-col bg-studio">
        {ref && bucketId && (
          <div className="px-4 py-4 empty:hidden">
            <PublicBucketWarning projectRef={ref} bucketId={bucketId} />
          </div>
        )}
        <div className="min-h-0 flex-1">
          <StorageExplorer />
        </div>
      </div>
    </StorageExplorerStateContextProvider>
  )
}
