import { compact, uniq } from 'lodash'
import { useMemo } from 'react'
import { toast } from 'sonner'
import { SONNER_DEFAULT_DURATION, SonnerProgress } from 'ui'

import { STORAGE_ROW_STATUS } from '@/components/interfaces/Storage/Storage.constants'
import type {
  StorageItem,
  StorageItemWithColumn,
} from '@/components/interfaces/Storage/Storage.types'
import {
  getColumnItems,
  openFolder,
} from '@/components/interfaces/Storage/StorageExplorer/columnListings.utils'
import { createBucketReader } from '@/components/interfaces/Storage/StorageExplorer/createBucketReader'
import {
  EMPTY_FOLDER_PLACEHOLDER_FILE_NAME,
  getFolderPath,
  getPathAlongFoldersToIndex,
  getStorageItemPath,
  sanitizeNameForDuplicateInColumn,
  validateFolderName,
} from '@/components/interfaces/Storage/StorageExplorer/StorageExplorer.utils'
import {
  getAllItemsAlongFolder,
  moveObjectsWithRetry,
  validateParentFolderEmpty,
} from '@/components/interfaces/Storage/StorageExplorer/storageExplorerBulk.utils'
import { useStorageClientEndpoint } from '@/components/interfaces/Storage/StorageExplorer/useStorageClientEndpoint'
import { useStorageExplorerListings } from '@/components/interfaces/Storage/StorageExplorer/useStorageExplorerListings'
import { getQueryClient } from '@/data/query-client'
import { useBucketObjectDeleteMutation } from '@/data/storage/bucket-object-delete-mutation'
import { useBucketPrefixDeleteMutation } from '@/data/storage/bucket-prefix-delete-mutation'
import type { Bucket } from '@/data/storage/buckets-query'
import { storageKeys } from '@/data/storage/keys'
import { useObjectMoveMutation } from '@/data/storage/object-move-mutation'
import { useLatest } from '@/hooks/misc/useLatest'
import { useSelectedProjectQuery } from '@/hooks/misc/useSelectedProject'
import { createProjectSupabaseClient } from '@/lib/project-supabase-client'
import { useStorageExplorerState } from '@/state/storage-explorer'

const STORAGE_PROGRESS_INFO_TEXT = "Do not close the browser until it's completed"

// The actions raise their own toasts. `always` makes an offline request fail straight away
// instead of pausing, which would replay a delete once the connection returns.
const MUTATION_OPTIONS = { onError: () => {}, networkMode: 'always' } as const

type FileToDelete = {
  name: string
  columnIndex?: number
  /** Set on files found by walking a folder, which are not addressed by column. */
  prefix?: string
}

/**
 * The storage explorer's write operations. They read the live store rather than a snapshot, since
 * they read state again after awaiting and can be called from handlers captured on mount.
 */
export const useStorageExplorerActions = () => {
  const state = useStorageExplorerState()
  const { refetchAllOpenedFolders } = useStorageExplorerListings()
  const { clientEndpoint } = useStorageClientEndpoint()
  const clientEndpointRef = useLatest(clientEndpoint)
  const { data: project } = useSelectedProjectQuery()
  const connectionStringRef = useLatest(project?.connectionString ?? '')
  const { mutateAsync: moveObject } = useObjectMoveMutation(MUTATION_OPTIONS)
  const { mutateAsync: deleteObjects } = useBucketObjectDeleteMutation(MUTATION_OPTIONS)
  const { mutateAsync: deletePrefix } = useBucketPrefixDeleteMutation(MUTATION_OPTIONS)

  return useMemo(() => {
    const restoreEmptyFolderPlaceholder = (bucket: Bucket, parentFolderPrefix: string) =>
      validateParentFolderEmpty({
        projectRef: state.projectRef,
        bucket,
        clientEndpoint: clientEndpointRef.current,
        parentFolderPrefix,
      })

    const walkFolder = (folder: StorageItemWithColumn) =>
      getAllItemsAlongFolder({
        projectRef: state.projectRef,
        bucketId: state.bucketId,
        folderPath: getFolderPath(state, folder),
      })

    /**
     * A moved object leaves the URLs and version lists cached for both its old and new path wrong.
     * Marked stale only, since an open preview may still be on the old path.
     */
    const invalidatePreviews = () => {
      const { projectRef, bucketId } = state
      const queryKeys = [
        storageKeys.bucketFileUrls({ projectRef, bucketId, isBucketPublic: true }),
        storageKeys.bucketFileUrls({ projectRef, bucketId, isBucketPublic: false }),
        storageKeys.bucketObjectVersions(projectRef, bucketId),
      ]
      return Promise.all(
        queryKeys.map((queryKey) =>
          getQueryClient().invalidateQueries({ queryKey, refetchType: 'none' })
        )
      )
    }

    const addNewFolder = async ({
      folderName,
      columnIndex,
      onError,
    }: {
      folderName: string
      columnIndex: number
      onError?: () => void
    }) => {
      const autofix = false
      const formattedName = sanitizeNameForDuplicateInColumn(
        {
          getColumnPathAt: state.getColumnPathAt,
          getColumnItems: (path) => getColumnItems(state, path),
        },
        { name: folderName, autofix, columnIndex }
      )

      if (formattedName === null) {
        onError?.()
        return
      }

      if (formattedName.length === 0) {
        return state.removeTempRows(columnIndex)
      }

      const folderNameError = validateFolderName(formattedName)
      if (folderNameError) {
        onError?.()
        return toast.error(folderNameError)
      }

      state.updateFolderAfterEdit({ folderName: formattedName, columnIndex })

      const emptyPlaceholderFile = `${formattedName}/${EMPTY_FOLDER_PLACEHOLDER_FILE_NAME}`
      const pathToFolder = state.openedFolders
        .slice(0, columnIndex)
        .map((folder) => folder.name)
        .join('/')
      const formattedPathToEmptyPlaceholderFile =
        pathToFolder.length > 0 ? `${pathToFolder}/${emptyPlaceholderFile}` : emptyPlaceholderFile

      const getBucket = createBucketReader(state)
      const client = await createProjectSupabaseClient(state.projectRef, clientEndpointRef.current)
      await client.storage
        .from(getBucket().name)
        .upload(
          formattedPathToEmptyPlaceholderFile,
          new File([], EMPTY_FOLDER_PLACEHOLDER_FILE_NAME)
        )

      if (pathToFolder.length > 0) {
        await deleteObjects({
          projectRef: state.projectRef,
          bucketId: state.bucketId,
          paths: [`${pathToFolder}/${EMPTY_FOLDER_PLACEHOLDER_FILE_NAME}`],
        })
      }

      // Listings cached under other sort orders lack the folder. Stale ones refetch on remount.
      await getQueryClient().invalidateQueries({
        queryKey: storageKeys.bucketObjects(state.projectRef, state.bucketId),
        refetchType: 'none',
      })

      const columnPath = state.getColumnPathAt(columnIndex)
      const newFolder =
        columnPath === undefined
          ? undefined
          : getColumnItems(state, columnPath)?.find((x) => x?.name === formattedName)
      if (newFolder) openFolder(state, columnIndex, newFolder)
    }

    const deleteFiles = async ({
      files,
      isDeleteFolder = false,
      isArchive = false,
    }: {
      files: readonly FileToDelete[]
      isDeleteFolder?: boolean
      /** On a versioned bucket the object survives behind a delete marker, so the copy says archive. */
      isArchive?: boolean
    }) => {
      // A folder delete closes the preview only if the folder is open, once it is gone.
      if (!isDeleteFolder) state.setSelectedFilePreview(undefined)
      const getBucket = createBucketReader(state)

      // If every file has the 'prefix' property, then just construct the prefix
      // directly (from delete folder). Otherwise go by the opened folders.
      const prefixes = !files.some((f) => f.prefix)
        ? files.map((file) => {
            const { name, columnIndex } = file
            const pathToFile = state.openedFolders
              .slice(0, columnIndex)
              .map((folder) => folder.name)
              .join('/')
            state.updateRowStatus({ name, status: STORAGE_ROW_STATUS.LOADING, columnIndex })
            return pathToFile.length > 0 ? `${pathToFile}/${name}` : name
          })
        : files.map((file) => `${file.prefix}/${file.name}`)

      state.clearSelectedItems()

      const copy = isArchive
        ? {
            loading: `Archiving ${prefixes.length} file(s)...`,
            success: `Successfully archived ${prefixes.length} file(s)`,
            error: `Failed to archive ${prefixes.length} file(s)`,
          }
        : {
            loading: `Deleting ${prefixes.length} file(s)...`,
            success: `Successfully deleted ${prefixes.length} file(s)`,
            error: `Failed to delete ${prefixes.length} file(s)`,
          }

      const toastId = toast.loading(copy.loading)

      try {
        await deleteObjects({
          projectRef: state.projectRef,
          bucketId: state.bucketId,
          paths: prefixes,
        })

        if (!isDeleteFolder) {
          // If parent folders are empty, reinstate .emptyFolderPlaceholder to persist them
          const parentFolderPrefixes = uniq(
            prefixes.map((prefix) => {
              const segments = prefix.split('/')
              return segments.slice(0, segments.length - 1).join('/')
            })
          )
          await Promise.all(
            parentFolderPrefixes.map((prefix) => restoreEmptyFolderPlaceholder(getBucket(), prefix))
          )

          toast.success(copy.success, {
            id: toastId,
            closeButton: true,
            duration: SONNER_DEFAULT_DURATION,
            description: undefined,
          })
          await refetchAllOpenedFolders()
          state.setSelectedItemsToDelete([])
        } else {
          toast.dismiss(toastId)
        }
      } catch (err) {
        if (!isDeleteFolder) {
          toast.error(copy.error, {
            id: toastId,
            closeButton: true,
            duration: SONNER_DEFAULT_DURATION,
            description: (err as Error).message,
          })

          if (!files.some((f) => f.prefix)) {
            files.forEach((file) => {
              const { name, columnIndex } = file
              state.updateRowStatus({ name, status: STORAGE_ROW_STATUS.READY, columnIndex })
            })
          }
        } else {
          toast.dismiss(toastId)
          throw err
        }
      }
    }

    const deleteFolder = async (
      folder: StorageItemWithColumn,
      { isArchive = false }: { isArchive?: boolean } = {}
    ) => {
      try {
        const isDeleteFolder = true
        const getBucket = createBucketReader(state)
        // Read before the first await, since the user can navigate elsewhere meanwhile.
        const folderPath = getFolderPath(state, folder)
        const parentPath = getPathAlongFoldersToIndex(state, folder.columnIndex)
        const files = await walkFolder(folder)

        if (files.length === 0) {
          // [Joshen] This is to self-remediate orphan prefixes
          await deletePrefix({
            projectRef: state.projectRef,
            connectionString: connectionStringRef.current,
            bucketId: state.bucketId,
            prefix: folder.path,
          })
        } else {
          await deleteFiles({ files, isDeleteFolder, isArchive })
        }

        state.settleOpenedFolder(folderPath)

        if (parentPath.length > 0) {
          await restoreEmptyFolderPlaceholder(getBucket(), parentPath)
        }

        await refetchAllOpenedFolders()
        state.setSelectedItemsToDelete([])
        toast.success(
          isArchive ? `Successfully archived ${folder.name}` : `Successfully deleted ${folder.name}`
        )
      } catch (error) {
        const { message } = error as Error
        toast.error(
          isArchive ? `Failed to archive folder: ${message}` : `Failed to delete folder: ${message}`
        )
      }
    }

    const renameFolder = async ({
      folder,
      newName,
      columnIndex,
      onError,
    }: {
      folder: StorageItemWithColumn
      newName: string
      columnIndex: number
      onError?: () => void
    }) => {
      const originalName = folder.name
      if (originalName === newName) {
        return state.updateRowStatus({
          name: originalName,
          status: STORAGE_ROW_STATUS.READY,
          columnIndex,
        })
      }

      const folderNameError = validateFolderName(newName)
      if (folderNameError) {
        onError?.()
        return toast.error(folderNameError)
      }

      const toastId = toast(
        <SonnerProgress progress={0} message={`Renaming folder to ${newName}`} />,
        { closeButton: false, position: 'top-right' }
      )

      const folderPath = getStorageItemPath(state, { name: originalName, columnIndex })

      try {
        state.updateRowStatus({
          name: originalName,
          status: STORAGE_ROW_STATUS.LOADING,
          columnIndex,
          updatedName: newName,
        })
        const files = await walkFolder(folder)

        const { failedFiles } = await moveObjectsWithRetry({
          projectRef: state.projectRef,
          bucketId: state.bucketId,
          moves: files.map((file) => {
            const fromPath = `${file.prefix}/${file.name}`
            const pathSegments = fromPath.split('/')
            const toPath = pathSegments
              .slice(0, columnIndex)
              .concat(newName)
              .concat(pathSegments.slice(columnIndex + 1))
              .join('/')
            return { from: fromPath, to: toPath }
          }),
          toastId,
          message: `Renaming folder to ${newName}`,
        })

        if (failedFiles === 0) {
          toast.success(`Successfully renamed folder to ${newName}`, {
            id: toastId,
            closeButton: true,
            duration: SONNER_DEFAULT_DURATION,
          })
        } else {
          toast.error(
            <div>
              <p>
                Renamed folder to {newName} with {failedFiles} error
                {failedFiles > 1 ? <span>s</span> : ''}
              </p>
              <p className="text-foreground-light">
                You may try again to rename the folder {originalName} to {newName}
              </p>
            </div>,
            {
              id: toastId,
              closeButton: true,
              duration: Infinity,
            }
          )
        }

        await invalidatePreviews()
        // After a partial failure the old folder still holds files, so stay in it.
        if (files.length > 0 && failedFiles === 0) state.settleOpenedFolder(folderPath, newName)
        await refetchAllOpenedFolders()
      } catch (e) {
        toast.error(`Failed to rename folder to ${newName}: ${(e as Error).message}`, {
          id: toastId,
          closeButton: true,
          duration: SONNER_DEFAULT_DURATION,
        })
        // Reload rather than restore the old name, since some files may already have moved.
        // Callers don't await the rename, so a failed reload must not reject.
        await refetchAllOpenedFolders().catch(() => {})
      }
    }

    const moveFiles = async (newPathToFile: string) => {
      const newPaths = compact(newPathToFile.split('/'))
      const formattedNewPathToFile = newPaths.join('/')
      let numberOfFilesMovedFail = 0
      const movedIds = new Set<string | null>()
      state.clearSelectedItems()

      const toastId = toast(
        `Moving ${state.selectedItemsToMove.length} file${state.selectedItemsToMove.length > 1 ? 's' : ''}...`,
        {
          description: STORAGE_PROGRESS_INFO_TEXT,
          duration: Infinity,
        }
      )

      await Promise.all(
        state.selectedItemsToMove.map(async (item) => {
          const pathToFile = state.openedFolders
            .slice(0, item.columnIndex)
            .map((folder) => folder.name)
            .join('/')

          const fromPath = pathToFile.length > 0 ? `${pathToFile}/${item.name}` : item.name
          const toPath =
            newPathToFile.length > 0 ? `${formattedNewPathToFile}/${item.name}` : item.name

          try {
            await moveObject({
              projectRef: state.projectRef,
              bucketId: state.bucketId,
              from: fromPath,
              to: toPath,
            })
            movedIds.add(item.id)
          } catch (error) {
            numberOfFilesMovedFail += 1
            toast.error((error as Error).message)
          }
        })
      )

      if (numberOfFilesMovedFail === state.selectedItemsToMove.length) {
        toast.error('Failed to move files')
      } else {
        toast(
          `Successfully moved ${
            state.selectedItemsToMove.length - numberOfFilesMovedFail
          } files to ${formattedNewPathToFile.length > 0 ? formattedNewPathToFile : 'the root of your bucket'}`
        )
      }

      toast.dismiss(toastId)

      await invalidatePreviews()
      if (state.selectedFilePreview && movedIds.has(state.selectedFilePreview.id)) {
        state.setSelectedFilePreview(undefined)
      }
      await refetchAllOpenedFolders()
      state.setSelectedItemsToMove([])
    }

    const renameFile = async (file: StorageItem, newName: string, columnIndex: number) => {
      const originalName = file.name
      if (originalName === newName || newName.length === 0) {
        state.updateRowStatus({ name: originalName, status: STORAGE_ROW_STATUS.READY, columnIndex })
      } else {
        state.updateRowStatus({
          name: originalName,
          status: STORAGE_ROW_STATUS.LOADING,
          columnIndex,
          updatedName: newName,
        })
        const pathToFile = getPathAlongFoldersToIndex(state, columnIndex)

        const fromPath = pathToFile.length > 0 ? `${pathToFile}/${originalName}` : originalName
        const toPath = pathToFile.length > 0 ? `${pathToFile}/${newName}` : newName

        try {
          await moveObject({
            projectRef: state.projectRef,
            bucketId: state.bucketId,
            from: fromPath,
            to: toPath,
          })

          toast.success(`Successfully renamed "${originalName}" to "${newName}"`)

          await invalidatePreviews()
          if (state.selectedFilePreview?.id === file.id) {
            const { previewUrl, ...fileData } = file as StorageItem & { previewUrl?: string }
            state.setSelectedFilePreview({ ...fileData, name: newName, path: toPath, columnIndex })
          }

          await refetchAllOpenedFolders()
        } catch (error) {
          toast.error(`Failed to rename file: ${(error as Error).message}`)
          state.updateRowStatus({
            name: originalName,
            status: STORAGE_ROW_STATUS.READY,
            columnIndex,
          })
        }
      }
    }

    return { renameFile, moveFiles, deleteFiles, addNewFolder, deleteFolder, renameFolder }
  }, [
    state,
    clientEndpointRef,
    connectionStringRef,
    refetchAllOpenedFolders,
    moveObject,
    deleteObjects,
    deletePrefix,
  ])
}
