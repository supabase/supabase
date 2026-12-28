import { useMemo } from 'react'

import type { StorageItemWithColumn } from '../Storage.types'
import { createBucketReader } from './createBucketReader'
import { getFolderPath } from './StorageExplorer.utils'
import { downloadFile, downloadFolder, downloadSelectedFiles } from './storageExplorerBulk.utils'
import { useStorageClientEndpoint } from './useStorageClientEndpoint'
import { useLatest } from '@/hooks/misc/useLatest'
import { useStorageExplorerState } from '@/state/storage-explorer'

export const useStorageExplorerDownloads = () => {
  const state = useStorageExplorerState()
  const { clientEndpoint } = useStorageClientEndpoint()
  const clientEndpointRef = useLatest(clientEndpoint)

  return useMemo(() => {
    const getBucket = () => createBucketReader(state)()

    return {
      downloadFile: (file: StorageItemWithColumn, showToast = true) =>
        downloadFile({ projectRef: state.projectRef, bucket: getBucket(), file, showToast }),

      downloadFolder: (folder: StorageItemWithColumn) =>
        downloadFolder({
          projectRef: state.projectRef,
          bucket: getBucket(),
          clientEndpoint: clientEndpointRef.current,
          folderName: folder.name,
          folderPath: getFolderPath(state, folder),
        }),

      downloadSelectedFiles: (files: StorageItemWithColumn[]) =>
        downloadSelectedFiles({
          projectRef: state.projectRef,
          bucket: getBucket(),
          files,
          openedFolders: state.openedFolders,
        }),
    }
  }, [state, clientEndpointRef])
}
