import { useMemo } from 'react'

import type { StorageItem } from '../Storage.types'
import { useArchivedFilesContext } from './ArchivedFilesContext'
import { getArchivedOverlayItems } from './archivedOverlay.utils'
import { compareStorageItems } from './StorageExplorer.utils'
import { useStoragePreference } from './useStoragePreference'
import { useStorageExplorerStateSnapshot } from '@/state/storage-explorer'

/** Archived rows have no creation date, so they rank by the archive date instead. */
const withArchiveDate = (item: StorageItem): StorageItem =>
  item.archived ? { ...item, created_at: item.created_at ?? item.updated_at } : item

/** A column's rows with the bucket's archived objects layered in, when that overlay is on. */
export const useArchivedOverlaidItems = (path: string, items: StorageItem[]): StorageItem[] => {
  const { projectRef } = useStorageExplorerStateSnapshot()
  const { sortBy, sortByOrder } = useStoragePreference(projectRef)
  const { isOverlayEnabled, archivedObjects } = useArchivedFilesContext()

  return useMemo(() => {
    if (!isOverlayEnabled || archivedObjects.length === 0) return items

    const archivedItems = getArchivedOverlayItems({
      folderSegments: path.split('/').filter((segment) => segment !== ''),
      archivedObjects,
      existingItemNames: new Set(items.map((item) => item.name)),
    })
    if (archivedItems.length === 0) return items

    // The server-side sort never saw the archived rows.
    const compare = compareStorageItems({ column: sortBy, order: sortByOrder })
    return [...items, ...archivedItems].sort((a, b) =>
      compare(withArchiveDate(a), withArchiveDate(b))
    )
  }, [items, path, archivedObjects, isOverlayEnabled, sortBy, sortByOrder])
}
