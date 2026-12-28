import { useMemo } from 'react'

import type { StorageItemWithColumn } from '../Storage.types'
import { getColumnItems, refetchAllOpenedFolders } from './columnListings.utils'
import { createBucketReader } from './createBucketReader'
import { getPathAlongFoldersToIndex } from './StorageExplorer.utils'
import { replaceFile, uploadFiles, type UploadContext } from './upload/uploadFiles'
import { useStorageClientEndpoint } from './useStorageClientEndpoint'
import { useLatest } from '@/hooks/misc/useLatest'
import { useStorageExplorerState } from '@/state/storage-explorer'

export const useStorageExplorerUploads = () => {
  const state = useStorageExplorerState()
  const { clientEndpoint } = useStorageClientEndpoint()
  const clientEndpointRef = useLatest(clientEndpoint)

  return useMemo(() => {
    const createUploadContext = (): UploadContext => ({
      projectRef: state.projectRef,
      resumableUploadUrl: `${clientEndpointRef.current}/storage/v1/upload/resumable`,
      getBucket: createBucketReader(state),
      isCurrent: () => !state.isReplaced,
      getColumnItems: (path) => getColumnItems(state, path),
      getColumnPath: (columnIndex) => state.getColumnPathAt(columnIndex),
      getOpenedFolderPath: (columnIndex) => getPathAlongFoldersToIndex(state, columnIndex),
      addTempRow: ({ path, ...row }) => state.addPendingRow(path, row),
      updateRowStatus: ({ path, ...args }) => state.setRowStatus(path, args),
      refetch: () => refetchAllOpenedFolders(state),
    })

    return {
      uploadFiles: (args: Parameters<typeof uploadFiles>[1]) =>
        uploadFiles(createUploadContext(), {
          ...args,
          columnIndex: args.columnIndex === -1 ? state.getLatestColumnIndex() : args.columnIndex,
        }),

      /**
       * Overwrites an object in place, which on a versioned bucket is what creates a new
       * version. Not `uploadFiles`: that renames rather than overwrites on a name clash.
       */
      replaceFile: (args: { file: File; item: StorageItemWithColumn }) =>
        replaceFile(createUploadContext(), args),
    }
  }, [state, clientEndpointRef])
}
