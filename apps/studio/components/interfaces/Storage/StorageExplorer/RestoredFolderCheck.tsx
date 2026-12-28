import { useEffect, useEffectEvent } from 'react'

import { STORAGE_ROW_TYPES } from '../Storage.constants'
import { useStorageExplorerColumn } from './useStorageExplorerColumn'
import { useStorageExplorerStateSnapshot } from '@/state/storage-explorer'

interface RestoredFolderCheckProps {
  /** The column listing the folder's parent, which is also the folder's index in `openedFolders`. */
  columnIndex: number
  onMissing: (columnIndex: number) => void
}

/**
 * Renders nothing. Watches the parent listing of a folder restored from the URL, then either
 * confirms the folder or reports it missing. Only a complete listing can prove it missing.
 */
export const RestoredFolderCheck = ({ columnIndex, onMissing }: RestoredFolderCheckProps) => {
  const snap = useStorageExplorerStateSnapshot()
  const name = snap.openedFolders[columnIndex]?.name
  const { items, isPending, isError, isFetching, hasMoreItems } =
    useStorageExplorerColumn(columnIndex)

  const folder = items.find((item) => item.type === STORAGE_ROW_TYPES.FOLDER && item.name === name)
  const isMissing = !folder && !isPending && !isFetching && !isError && !hasMoreItems

  const settle = useEffectEvent(() => {
    if (folder) snap.confirmOpenedFolder(columnIndex, folder.name)
    else if (isMissing) onMissing(columnIndex)
  })

  useEffect(() => settle(), [folder, isMissing])

  return null
}
