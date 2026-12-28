import { useMemo } from 'react'

import type { StorageItem } from '../Storage.types'
import {
  getColumnItems,
  openFolder,
  refetchAllOpenedFolders,
  restoreOpenedFolders,
  selectRangeItems,
} from './columnListings.utils'
import { useStorageExplorerState } from '@/state/storage-explorer'

/** `columnListings.utils` bound to the live store. */
export const useStorageExplorerListings = () => {
  const state = useStorageExplorerState()

  return useMemo(
    () => ({
      getColumnItems: (path: string) => getColumnItems(state, path),
      openFolder: (columnIndex: number, folder: StorageItem) =>
        openFolder(state, columnIndex, folder),
      refetchAllOpenedFolders: () => refetchAllOpenedFolders(state),
      restoreOpenedFolders: (paths: string[]) => restoreOpenedFolders(state, paths),
      selectRangeItems: (columnIndex: number, toItemId: string | null) =>
        selectRangeItems(state, columnIndex, toItemId),
    }),
    [state]
  )
}
