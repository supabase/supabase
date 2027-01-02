import { useCallback, useMemo } from 'react'

import { parseStoragePath, serializeStoragePath } from './StorageExplorer.utils'
import { createQueryHooks } from '@/hooks/misc/createQueryHooks'

const { useQueryStates } = createQueryHooks('/project/$ref/storage/files/buckets/$bucketId')

export interface StorageExplorerUrlWriteOptions {
  history?: 'push' | 'replace'
}

/**
 * Owns the two query params that address a location inside a bucket:
 * - `path` — the slash-joined folder path, e.g. `?path=images/2024`
 * - `preview` — the name of the file whose preview panel is open in that folder
 *
 * Both are written in one navigation so that opening a folder can clear `preview`
 * and set `path` without pushing two history entries per drill-down.
 *
 * `path` pushes history (`history: 'push'`) — Back should walk back up the folder chain.
 * `preview` replaces (`history: 'replace'`), because opening or closing a panel is not a navigation.
 */
export function useStorageExplorerUrlState() {
  const [{ path = '', preview = '' }, setLocation] = useQueryStates(['path', 'preview'])

  const urlFolderPaths = useMemo(() => parseStoragePath(path), [path])

  const setUrlLocation = useCallback(
    (
      { paths, preview: previewedName }: { paths: string[]; preview: string | null },
      options?: StorageExplorerUrlWriteOptions
    ) => {
      const serializedPath = serializeStoragePath(paths)
      return setLocation(
        {
          path: serializedPath || undefined,
          preview: previewedName || undefined,
        },
        { history: options?.history ?? 'push' }
      )
    },
    [setLocation]
  )

  const setUrlPreview = useCallback(
    (name: string | null) => setLocation({ preview: name || null }),
    [setLocation]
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
