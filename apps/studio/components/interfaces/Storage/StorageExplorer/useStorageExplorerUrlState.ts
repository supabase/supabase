import { getRouteApi } from '@tanstack/react-router'
import { useCallback, useMemo } from 'react'

import { parseStoragePath, serializeStoragePath } from './StorageExplorer.utils'
import { useUpdateSearch } from '@/hooks/misc/useUpdateSearch'

const bucketRouteApi = getRouteApi('/project/$ref/storage/files/buckets/$bucketId')

export interface StorageExplorerUrlWriteOptions {
  history?: 'push' | 'replace'
}

/**
 * Owns the two query params that address a location inside a bucket:
 * - `path` — the slash-joined folder path, e.g. `?path=images/2024`
 * - `preview` — the name of the file whose preview panel is open in that folder
 *
 * Both are written in one atomic `updateSearch` call so that opening a folder can clear `preview`
 * and set `path` without pushing two history entries per drill-down.
 *
 * `path` pushes history (`replace: false`) — Back should walk back up the folder chain.
 * `preview` replaces (`replace: true`), because opening or closing a panel is not a navigation.
 */
export function useStorageExplorerUrlState() {
  const path = bucketRouteApi.useSearch({ select: (s) => s.path ?? '' })
  const preview = bucketRouteApi.useSearch({ select: (s) => s.preview ?? '' })
  const updateSearch = useUpdateSearch('/project/$ref/storage/files/buckets/$bucketId')

  const urlFolderPaths = useMemo(() => parseStoragePath(path), [path])

  const setUrlLocation = useCallback(
    (
      { paths, preview: previewedName }: { paths: string[]; preview: string | null },
      options?: StorageExplorerUrlWriteOptions
    ) => {
      const serializedPath = serializeStoragePath(paths)
      return updateSearch(
        {
          path: serializedPath || undefined,
          preview: previewedName || undefined,
        },
        { replace: (options?.history ?? 'push') === 'replace' }
      )
    },
    [updateSearch]
  )

  const setUrlPreview = useCallback(
    (name: string | null) =>
      updateSearch(
        {
          preview: name || undefined,
        },
        { replace: true }
      ),
    [updateSearch]
  )

  return useMemo(
    () => ({
      urlPath: path,
      urlFolderPaths,
      urlPreview: preview,
      setUrlLocation,
      setUrlPreview,
    }),
    [path, urlFolderPaths, preview, setUrlLocation, setUrlPreview]
  )
}
