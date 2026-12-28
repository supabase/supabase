import { IS_PLATFORM } from 'common'
import { capitalize, chunk, compact, debounce, find, findIndex, has, uniq, uniqBy } from 'lodash'
import { createContext, PropsWithChildren, useContext, useEffect, useState } from 'react'
import { useLatest } from 'react-use'
import { toast } from 'sonner'
import * as tus from 'tus-js-client'
import { Button, SONNER_DEFAULT_DURATION, SonnerProgress } from 'ui'
import { proxy, useSnapshot } from 'valtio'

import { useSelectedBucket } from '@/components/interfaces/Storage/FilesBuckets/useSelectedBucket'
import {
  STORAGE_ROW_STATUS,
  STORAGE_ROW_TYPES,
} from '@/components/interfaces/Storage/Storage.constants'
import {
  StorageColumn,
  StorageItem,
  StorageItemMetadata,
  StorageItemWithColumn,
} from '@/components/interfaces/Storage/Storage.types'
import {
  calculateTotalRemainingTime,
  describeUploadFailure,
  EMPTY_FOLDER_PLACEHOLDER_FILE_NAME,
  formatFolderItemsV2,
  formatTime,
  getFilesDataTransferItems,
  getPathAlongFoldersToIndex,
  getReplaceableFileNames,
  getStorageItemPath,
  getUploadNameConflicts,
  sanitizeNameForDuplicateInColumn,
  sortStorageItems,
  validateFolderName,
  type UploadConflictResolution,
  type UploadConflicts,
} from '@/components/interfaces/Storage/StorageExplorer/StorageExplorer.utils'
import {
  downloadFile,
  downloadFileAsBlob,
  downloadFolder,
  downloadSelectedFiles,
  getAllItemsAlongFolder,
  moveObjectsWithRetry,
} from '@/components/interfaces/Storage/StorageExplorer/storageExplorerBulk.utils'
import {
  getStoragePreference,
  toListV2SortColumn,
} from '@/components/interfaces/Storage/StorageExplorer/useStoragePreference'
import { convertFromBytes } from '@/components/interfaces/Storage/StorageSettings/StorageSettings.utils'
import {
  getBucketVersioningState,
  hasVersioningHistory,
  isVersioningActive,
} from '@/components/interfaces/Storage/StorageVersioning.constants'
import { InlineLink } from '@/components/ui/InlineLink'
import { getOrRefreshTemporaryApiKey } from '@/data/api-keys/temp-api-keys-utils'
import { configKeys } from '@/data/config/keys'
import { useProjectApiUrl } from '@/data/config/project-endpoint-query'
import type { ProjectStorageConfigResponse } from '@/data/config/project-storage-config-query'
import { isRequestAborted } from '@/data/error-classification'
import { getQueryClient } from '@/data/query-client'
import { deleteBucketObject } from '@/data/storage/bucket-object-delete-mutation'
import { listBucketObjectsV2, toListV2Prefix } from '@/data/storage/bucket-objects-list-mutation'
import { deleteBucketPrefix } from '@/data/storage/bucket-prefix-delete-mutation'
import type { Bucket } from '@/data/storage/buckets-query'
import { storageKeys } from '@/data/storage/keys'
import { moveStorageObject } from '@/data/storage/object-move-mutation'
import { archivedObjectNamesQueryOptions } from '@/data/storage/versioning/archived-object-names-query'
import { useSelectedProjectQuery } from '@/hooks/misc/useSelectedProject'
import { PROJECT_STATUS } from '@/lib/constants'
import type { StudioError } from '@/lib/errors/studio-errors'
import { lookupMime } from '@/lib/mime'
import { createProjectSupabaseClient } from '@/lib/project-supabase-client'

type UploadProgress = {
  percentage: number
  elapsed: number
  uploadSpeed: number
  remainingBytes: number
  remainingTime: number
}

const LIMIT = 200

const STORAGE_PROGRESS_INFO_TEXT = "Do not close the browser until it's completed"

let abortController: AbortController
if (typeof window !== 'undefined') {
  abortController = new AbortController()
}

export function createStorageExplorerState({
  projectRef,
  connectionString,
  bucket,
  resumableUploadUrl,
  clientEndpoint,
}: {
  projectRef: string
  connectionString: string
  bucket?: Bucket
  resumableUploadUrl: string
  clientEndpoint: string
}) {
  const getSortOptions = () => {
    const { sortBy, sortByOrder } = getStoragePreference(projectRef)
    return { column: toListV2SortColumn(sortBy), order: sortByOrder }
  }

  /** Lists one v2 page of a folder's contents and formats it into a StorageColumn-shaped result. */
  const listFolderPage = async (
    {
      bucketId,
      path,
      searchString,
      cursor,
    }: {
      bucketId?: string
      path: string
      searchString?: string
      cursor?: string
    },
    signal?: AbortSignal
  ) => {
    const sortOptions = getSortOptions()
    const page = await listBucketObjectsV2(
      {
        projectRef,
        bucketId,
        prefix: toListV2Prefix(path, searchString),
        cursor,
        options: { limit: LIMIT, sortBy: sortOptions },
      },
      signal
    )
    // A backend that says there's more but doesn't advance the cursor would otherwise send
    // load-more into an infinite loop re-fetching the same page forever; treat it as the end.
    const nextCursor = page.hasNext && page.nextCursor !== cursor ? (page.nextCursor ?? null) : null
    return {
      items: formatFolderItemsV2(page, sortOptions, path),
      hasMoreItems: nextCursor !== null,
      cursor: nextCursor,
      sortBy: sortOptions,
    }
  }

  const getFolderPath = ({
    name,
    columnIndex,
    prefix,
  }: {
    name: string
    columnIndex: number
    prefix?: string
  }) => {
    if (prefix !== undefined) return `${prefix}/${name}`
    const pathToFolder = state.openedFolders
      .slice(0, columnIndex)
      .map((folder) => folder.name)
      .join('/')
    return pathToFolder.length > 0 ? `${pathToFolder}/${name}` : name
  }

  const state = proxy({
    projectRef,
    connectionString,
    itemSearchString: '',
    debouncedSearchString: '',
    setItemSearchString: (value: string) => {
      state.itemSearchString = value
      state.setDebouncedSearchString(value)
    },
    setDebouncedSearchString: debounce((value: string) => {
      state.debouncedSearchString = value
    }, 500),
    resumableUploadUrl,
    uploadProgresses: [] as UploadProgress[],
    selectedBucket: bucket as Bucket,

    abortApiCalls: () => {
      if (abortController) {
        abortController.abort()
        abortController = new AbortController()
      }
    },

    abortUploadCallbacks: {} as { [key: string]: (() => void)[] },
    abortUploads: (toastId: string | number) => {
      state.abortUploadCallbacks[toastId].forEach((callback) => callback())
      state.abortUploadCallbacks[toastId] = []
    },

    columns: [] as StorageColumn[],
    popColumn: () => {
      state.abortApiCalls()
      state.columns = state.columns.slice(0, state.getLatestColumnIndex())
    },
    popColumnAtIndex: (index: number) => {
      state.columns = state.columns.slice(0, index + 1)
    },
    pushColumnAtIndex: (column: StorageColumn, index: number) => {
      state.columns = state.columns.slice(0, index + 1).concat([column])
    },

    openedFolders: [] as StorageItem[],
    pushOpenedFolderAtIndex: (folder: StorageItem, index: number) => {
      state.openedFolders = state.openedFolders.slice(0, index).concat(folder)
    },
    popOpenedFolders: () => {
      state.openedFolders = state.openedFolders.slice(0, state.openedFolders.length - 1)
    },
    popOpenedFoldersAtIndex: (index: number) => {
      state.openedFolders = state.openedFolders.slice(0, index + 1)
    },
    clearOpenedFolders: () => {
      state.openedFolders = []
    },

    selectedItems: [] as StorageItemWithColumn[],
    setSelectedItems: (items: StorageItemWithColumn[]) => (state.selectedItems = items),
    clearSelectedItems: (columnIndex?: number) => {
      if (columnIndex !== undefined) {
        state.selectedItems = state.selectedItems.filter((item) => item.columnIndex !== columnIndex)
      } else {
        state.selectedItems = []
      }
    },

    selectedItemsToDelete: [] as StorageItemWithColumn[],
    setSelectedItemsToDelete: (items: StorageItemWithColumn[]) => {
      state.selectedItemsToDelete = items
    },

    // Separate from `selectedItemsToDelete`, which only archives on a versioned bucket.
    itemsToPurge: [] as StorageItemWithColumn[],
    setItemsToPurge: (items: StorageItemWithColumn[]) => {
      state.itemsToPurge = items
    },

    selectedItemsToMove: [] as StorageItemWithColumn[],
    setSelectedItemsToMove: (items: StorageItemWithColumn[]) => {
      state.selectedItemsToMove = items
    },

    setSelectedItemToRename: (file: { name: string; columnIndex: number }) => {
      state.updateRowStatus({
        name: file.name,
        status: STORAGE_ROW_STATUS.EDITING,
        columnIndex: file.columnIndex,
      })
    },

    isSearching: false,
    setIsSearching: (value: boolean) => (state.isSearching = value),

    isRefreshing: false,

    selectedFilePreview: undefined as StorageItemWithColumn | undefined,
    setSelectedFilePreview: (file?: StorageItemWithColumn) => (state.selectedFilePreview = file),

    selectedFileCustomExpiry: undefined as StorageItem | undefined,
    selectedFileCustomExpiryVersionId: undefined as string | undefined,
    setSelectedFileCustomExpiry: (item?: StorageItem, versionId?: string) => {
      state.selectedFileCustomExpiry = item
      state.selectedFileCustomExpiryVersionId = versionId
    },

    // Functions that manage the UI of the Storage Explorer

    getLatestColumnIndex: () => {
      return state.columns.length - 1
    },

    setColumnIsLoadingMore: (index: number, isLoadingMoreItems: boolean = true) => {
      state.columns = state.columns.map((col, idx) => {
        return idx === index ? { ...col, isLoadingMoreItems } : col
      })
    },

    // ======== Folders CRUD ========

    addNewFolderPlaceholder: (columnIndex: number) => {
      const isPrepend = true
      const folderName = 'Untitled folder'
      const folderType = STORAGE_ROW_TYPES.FOLDER
      const columnIdx = columnIndex === -1 ? state.getLatestColumnIndex() : columnIndex
      state.addTempRow({
        type: folderType,
        name: folderName,
        status: STORAGE_ROW_STATUS.EDITING,
        columnIndex: columnIdx,
        metadata: null,
        isPrepend,
      })
    },

    addNewFolder: async ({
      folderName,
      columnIndex,
      onError,
    }: {
      folderName: string
      columnIndex: number
      onError?: () => void
    }) => {
      const autofix = false
      const formattedName = sanitizeNameForDuplicateInColumn(state, {
        name: folderName,
        autofix,
        columnIndex,
      })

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

      const client = await createProjectSupabaseClient(state.projectRef, clientEndpoint)
      await client.storage
        .from(state.selectedBucket.name)
        .upload(
          formattedPathToEmptyPlaceholderFile,
          new File([], EMPTY_FOLDER_PLACEHOLDER_FILE_NAME)
        )

      if (pathToFolder.length > 0) {
        await deleteBucketObject({
          projectRef: state.projectRef,
          bucketId: state.selectedBucket.id,
          paths: [`${pathToFolder}/${EMPTY_FOLDER_PLACEHOLDER_FILE_NAME}`],
        })
      }

      const newFolder = state.columns[columnIndex]?.items?.find((x) => x?.name === formattedName)
      if (newFolder) state.openFolder(columnIndex, newFolder)
    },

    fetchFolderContents: async ({
      bucketId,
      folderId,
      folderName,
      index,
      searchString,
    }: {
      bucketId: string
      folderId: string | null
      folderName: string
      index: number
      searchString?: string
    }) => {
      state.abortApiCalls()
      state.updateRowStatus({
        name: folderName,
        status: STORAGE_ROW_STATUS.LOADING,
        columnIndex: index,
      })
      const prefix = state.openedFolders
        .slice(0, index + 1)
        .map((folder) => folder.name)
        .join('/')
      state.pushColumnAtIndex(
        {
          id: folderId,
          name: folderName,
          path: prefix,
          status: STORAGE_ROW_STATUS.LOADING,
          items: [],
          cursor: null,
        },
        index
      )

      try {
        const { items, hasMoreItems, cursor } = await listFolderPage(
          { bucketId, path: prefix, searchString },
          abortController?.signal
        )

        state.updateRowStatus({
          name: folderName,
          status: STORAGE_ROW_STATUS.READY,
          columnIndex: index,
        })
        state.pushColumnAtIndex(
          {
            id: folderId || folderName,
            name: folderName,
            path: prefix,
            status: STORAGE_ROW_STATUS.READY,
            items,
            hasMoreItems,
            cursor,
            isLoadingMoreItems: false,
          },
          index
        )
      } catch (error: any) {
        if (isRequestAborted(error)) {
          state.updateRowStatus({
            name: folderName,
            status: STORAGE_ROW_STATUS.READY,
            columnIndex: index,
          })
        } else {
          toast.error(`Failed to retrieve folder contents from "${folderName}": ${error.message}`)
        }
      }
    },

    fetchMoreFolderContents: async ({
      index,
      column,
      searchString = '',
    }: {
      index: number
      column: StorageColumn
      searchString?: string
    }) => {
      state.setColumnIsLoadingMore(index)

      try {
        const { items, hasMoreItems, cursor, sortBy } = await listFolderPage(
          {
            bucketId: state.selectedBucket.id,
            path: column.path,
            searchString,
            cursor: column.cursor ?? undefined,
          },
          abortController?.signal
        )

        state.columns = state.columns.map((col, idx) => {
          if (idx !== index) return col
          // The column was replaced (e.g. a refresh completed) mid-flight — drop this page
          // rather than appending it onto contents it no longer follows on from.
          const isStale = col.path !== column.path || col.cursor !== column.cursor
          if (isStale) return { ...col, isLoadingMoreItems: false }
          return {
            ...col,
            // Each page is sorted on its own; concatenating two sorted pages doesn't produce
            // a sorted list, so the combined items need re-sorting.
            items: sortStorageItems(col.items.concat(items), sortBy),
            isLoadingMoreItems: false,
            hasMoreItems,
            cursor,
          }
        })
      } catch (error: any) {
        if (!isRequestAborted(error)) {
          toast.error(`Failed to retrieve more folder contents: ${error.message}`)
        }
        state.columns = state.columns.map((col, idx) =>
          idx === index ? { ...col, isLoadingMoreItems: false } : col
        )
      }
    },

    refetchAllOpenedFolders: async () => {
      const paths = state.openedFolders.map((folder) => folder.name)

      if (state.itemSearchString && paths.length === 0) {
        await state.fetchFoldersByPath({ paths, searchString: state.itemSearchString })
      } else if (state.itemSearchString) {
        await state.fetchFoldersByPath({ paths })
        // Reapply the filter to the current column only.
        await state.fetchFolderContents({
          bucketId: state.selectedBucket.id,
          folderId: state.openedFolders[paths.length - 1].id,
          folderName: paths[paths.length - 1],
          index: paths.length - 1,
          searchString: state.itemSearchString,
        })
      } else {
        await state.fetchFoldersByPath({ paths })
      }

      // The archived overlay is part of what the explorer shows, and an archive or a
      // restore moves an object across that boundary, so both halves refresh together.
      await getQueryClient().invalidateQueries({
        queryKey: storageKeys.archivedObjects(state.projectRef, state.selectedBucket?.id),
      })
    },

    refreshAll: async () => {
      state.isRefreshing = true
      try {
        await state.refetchAllOpenedFolders()
      } finally {
        state.isRefreshing = false
      }
    },

    /**
     * Rebuilds the column stack (and `openedFolders`) from an absolute folder path,
     * returning the segments it could not find so a URL restore can recover.
     */
    fetchFoldersByPath: async ({
      paths,
      searchString = '',
      showLoading = false,
    }: {
      paths: string[]
      searchString?: string
      showLoading?: boolean
    }): Promise<{ missingPaths: string[] }> => {
      if (state.selectedBucket.id === undefined) return { missingPaths: [] }

      // The listings below are issued against this bucket. The provider is keyed per
      // project rather than per bucket, so a bucket switch mid-flight would otherwise
      // commit these items under the *new* bucket's name — and because columns[0].name
      // would then match, nothing downstream would notice and refetch.
      const bucketIdAtStart = state.selectedBucket.id

      const pathsWithEmptyPrefix = [''].concat(paths)

      if (showLoading) {
        state.columns = [state.selectedBucket.name].concat(paths).map((path) => {
          return {
            id: path,
            name: path,
            path,
            status: STORAGE_ROW_STATUS.LOADING,
            items: [],
            cursor: null,
          }
        })
      }

      const foldersItems = await Promise.all(
        pathsWithEmptyPrefix.map(async (_path, idx) => {
          const prefix = paths.slice(0, idx).join('/')
          try {
            const page = await listFolderPage({
              bucketId: bucketIdAtStart,
              path: prefix,
              searchString,
            })
            return { ...page, isComplete: true }
          } catch (error: any) {
            toast.error(`Failed to fetch folders: ${error.message}`)
            // Flagged so an empty listing isn't read as "the folder has nothing in it"
            return { items: [], hasMoreItems: false, cursor: null, isComplete: false }
          }
        })
      )

      const formattedFolders = foldersItems.map(({ items, hasMoreItems, cursor }, idx) => {
        const prefix = paths.slice(0, idx).join('/')
        return {
          id: null,
          status: STORAGE_ROW_STATUS.READY,
          name: idx === 0 ? state.selectedBucket.name : pathsWithEmptyPrefix[idx],
          path: prefix,
          items,
          hasMoreItems,
          cursor,
          isLoadingMoreItems: false,
        }
      })

      if (state.selectedBucket.id !== bucketIdAtStart) return { missingPaths: [] }

      // Package into columns and update this.columns
      state.columns = formattedFolders

      // Update openedFolders as well
      const missingPaths: string[] = []
      const updatedOpenedFolders: StorageItem[] = paths.map((path, idx) => {
        const parentColumn = formattedFolders[idx]
        const folderInfo = find(parentColumn.items, { name: path })
        // Folder doesnt exist, FE just scaffolds a "fake" folder
        if (!folderInfo) {
          // Only report a missing segment when the parent listing proves it: a failed
          // request, a search filter, or a LIMIT cap can all drop a folder that exists.
          const isParentListingExhaustive =
            foldersItems[idx].isComplete && !searchString && !parentColumn.hasMoreItems
          if (isParentListingExhaustive) missingPaths.push(path)
          return {
            id: null,
            name: path,
            type: STORAGE_ROW_TYPES.FOLDER,
            status: STORAGE_ROW_STATUS.READY,
            metadata: null,
            isCorrupted: false,
            created_at: null,
            updated_at: null,
            last_accessed_at: null,
          }
        }
        return folderInfo
      })
      state.openedFolders = updatedOpenedFolders

      return { missingPaths }
    },

    /**
     * Check parent folder if its empty, if yes, reinstate .emptyFolderPlaceholder. Used when deleting folder or deleting files
     */
    validateParentFolderEmpty: async (parentFolderPrefix: string) => {
      try {
        const page = await listBucketObjectsV2({
          projectRef: state.projectRef,
          bucketId: state.selectedBucket.id,
          prefix: toListV2Prefix(parentFolderPrefix),
          options: { limit: 1 },
        })

        if (page.folders.length === 0 && page.objects.length === 0) {
          const prefixToPlaceholder = `${parentFolderPrefix}/${EMPTY_FOLDER_PLACEHOLDER_FILE_NAME}`
          const client = await createProjectSupabaseClient(state.projectRef, clientEndpoint)
          await client.storage
            .from(state.selectedBucket.name)
            .upload(prefixToPlaceholder, new File([], EMPTY_FOLDER_PLACEHOLDER_FILE_NAME))
        }
      } catch (error) {}
    },

    deleteFolder: async (
      folder: StorageItemWithColumn,
      { isArchive = false }: { isArchive?: boolean } = {}
    ) => {
      try {
        const isDeleteFolder = true
        const files = await state.getAllItemsAlongFolder(folder)

        if (files.length === 0) {
          // [Joshen] This is to self-remediate orphan prefixes
          await deleteBucketPrefix({
            projectRef: state.projectRef,
            connectionString: state.connectionString,
            bucketId: state.selectedBucket.id,
            prefix: folder.path,
          })
        } else {
          await state.deleteFiles({ files: files as any[], isDeleteFolder, isArchive })
        }

        state.popColumnAtIndex(folder.columnIndex)
        state.popOpenedFoldersAtIndex(folder.columnIndex - 1)

        if (folder.columnIndex > 0) {
          const parentFolderPrefix = state.openedFolders
            .slice(0, folder.columnIndex)
            .map((folder) => folder.name)
            .join('/')
          if (parentFolderPrefix.length > 0)
            await state.validateParentFolderEmpty(parentFolderPrefix)
        }

        await state.refetchAllOpenedFolders()
        state.setSelectedItemsToDelete([])
        toast.success(
          isArchive ? `Successfully archived ${folder.name}` : `Successfully deleted ${folder.name}`
        )
      } catch (error: any) {
        toast.error(
          isArchive
            ? `Failed to archive folder: ${error.message}`
            : `Failed to delete folder: ${error.message}`
        )
      }
    },

    renameFolder: async ({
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

      try {
        state.updateRowStatus({
          name: originalName,
          status: STORAGE_ROW_STATUS.LOADING,
          columnIndex,
          updatedName: newName,
        })
        const files = await state.getAllItemsAlongFolder(folder)

        const { failedFiles } = await moveObjectsWithRetry({
          projectRef: state.projectRef,
          bucketId: state.selectedBucket.id,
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

        if (state.openedFolders[columnIndex]?.name === folder.name) {
          state.setSelectedFilePreview(undefined)
          state.popOpenedFoldersAtIndex(columnIndex - 1)
        }
        await state.refetchAllOpenedFolders()

        // TODO: Should we invalidate the file preview cache when renaming folders?
      } catch (e: any) {
        toast.error(`Failed to rename folder to ${newName}: ${e.message}`, {
          id: toastId,
          closeButton: true,
          duration: SONNER_DEFAULT_DURATION,
        })
        // Reload rather than restore the old name, since some files may already have moved.
        // Callers don't await the rename, so a failed reload must not reject.
        await state.refetchAllOpenedFolders().catch(() => {})
      }
    },

    updateFolderAfterEdit: ({
      folderName,
      columnIndex,
      status = STORAGE_ROW_STATUS.READY,
    }: {
      folderName: string
      columnIndex?: number
      status?: STORAGE_ROW_STATUS
    }) => {
      const columnIndex_ = columnIndex !== undefined ? columnIndex : state.getLatestColumnIndex()
      const updatedColumns = state.columns.map((column, idx) => {
        if (idx === columnIndex_) {
          const updatedItems = column.items.map((item): StorageItem => {
            if (item.status === STORAGE_ROW_STATUS.EDITING) {
              const currentTime = new Date().toISOString()
              return {
                ...item,
                status,
                name: folderName,
                created_at: currentTime,
                last_accessed_at: currentTime,
                updated_at: currentTime,
                metadata: null,
                id: null,
              }
            }
            return item
          })
          return { ...column, items: updatedItems }
        }
        return column
      })
      state.columns = updatedColumns
    },

    openFolder: async (columnIndex: number, folder: StorageItem) => {
      state.setSelectedFilePreview(undefined)
      state.clearSelectedItems(columnIndex + 1)
      state.popOpenedFoldersAtIndex(columnIndex - 1)
      state.pushOpenedFolderAtIndex(folder, columnIndex)
      await state.fetchFolderContents({
        bucketId: state.selectedBucket.id,
        folderId: folder.id,
        folderName: folder.name,
        index: columnIndex,
        searchString: state.itemSearchString,
      })
    },

    downloadFolder: (folder: StorageItemWithColumn) =>
      downloadFolder({
        projectRef: state.projectRef,
        bucket: state.selectedBucket,
        clientEndpoint,
        folderName: folder.name,
        folderPath: getFolderPath(folder),
      }),

    /**
     * Recursively returns a list of items along every directory within the specified base folder
     * Each item has an extra property 'prefix' which has the prefix that leads to the item
     * Used specifically for any operation that deals with every file along the folder
     * e.g Delete folder, rename folder
     */
    getAllItemsAlongFolder: (folder: { name: string; columnIndex: number; prefix?: string }) =>
      getAllItemsAlongFolder({
        projectRef: state.projectRef,
        bucketId: state.selectedBucket.id,
        folderPath: getFolderPath(folder),
      }),

    // ======== Files CRUD ========

    uploadFiles: async ({
      files,
      columnIndex,
      isDrop = false,
      onConflict,
    }: {
      files: FileList | DataTransferItemList
      columnIndex: number
      isDrop?: boolean
      /**
       * Offered the names an upload would land on, when the bucket's versioning state makes
       * the choice meaningful. Without it — or on a bucket where it isn't offered — the
       * upload falls back to renaming, which is what every caller did before the prompt.
       */
      onConflict?: (conflicts: UploadConflicts) => Promise<UploadConflictResolution>
    }) => {
      const queryClient = getQueryClient()
      const storageConfiguration = queryClient
        .getQueryCache()
        .find({ queryKey: configKeys.storage(state.projectRef) })?.state.data as
        | ProjectStorageConfigResponse
        | undefined
      const fileSizeLimit = storageConfiguration?.fileSizeLimit

      const t1 = new Date()

      const autofix = true
      // Resolved before the awaits below so the destination can be checked for drift
      // afterwards: the user is free to navigate while a drop is being read and prompted on.
      const derivedColumnIndex = columnIndex === -1 ? state.getLatestColumnIndex() : columnIndex
      const bucketIdAtStart = state.selectedBucket.id
      const destinationPath = state.columns?.[derivedColumnIndex]?.path ?? ''

      const canPromptOnConflict =
        onConflict !== undefined && hasVersioningHistory(state.selectedBucket)
      const archivedNamesRequest = canPromptOnConflict
        ? queryClient
            .fetchQuery({
              ...archivedObjectNamesQueryOptions({
                projectRef: state.projectRef,
                bucketId: bucketIdAtStart,
                path: destinationPath,
              }),
              staleTime: 0,
            })
            // An auxiliary check never blocks an upload; without it the clash just goes
            // unannounced, which is the behavior that shipped before.
            .catch(() => [] as string[])
        : Promise.resolve([] as string[])

      // We filter out any folders which are just '#' until we can properly encode such characters in the URL
      const filesToUpload: (File & { path?: string })[] = isDrop
        ? (await getFilesDataTransferItems(files as DataTransferItemList)).filter(
            (file) => !file.path.includes('#/')
          )
        : Array.from(files as FileList)

      const filesWithinUploadLimit =
        fileSizeLimit !== undefined
          ? filesToUpload.filter((file) => file.size <= fileSizeLimit)
          : filesToUpload

      if (filesWithinUploadLimit.length < filesToUpload.length) {
        const numberOfFilesRejected = filesToUpload.length - filesWithinUploadLimit.length
        const { value, unit } = convertFromBytes(fileSizeLimit as number)
        const projectRef = state.projectRef

        toast.error(
          <div className="flex flex-col gap-y-1">
            <p className="text-foreground">
              Failed to upload {numberOfFilesRejected} file
              {numberOfFilesRejected > 1 ? <span>s</span> : ''} <span>as</span>{' '}
              {numberOfFilesRejected > 1 ? <span>their</span> : <span>its</span>} <span>size</span>
              {numberOfFilesRejected > 1 ? <span>s are</span> : <span>{' is'}</span>}{' '}
              <span>beyond the global upload limit of</span> {value} {unit}
              <span>.</span>
            </p>
            <p className="text-foreground-light">
              You can change the global file size upload limit in{' '}
              <InlineLink href={`/project/${projectRef}/storage/settings`}>
                Storage Settings
              </InlineLink>
              .
            </p>
          </div>,
          { duration: 8000 }
        )

        if (numberOfFilesRejected === filesToUpload.length) return
      }

      const filesWithNonZeroSize = filesWithinUploadLimit.filter((file) => file.size > 0)
      if (filesWithNonZeroSize.length < filesWithinUploadLimit.length) {
        const numberOfFilesRejected = filesWithinUploadLimit.length - filesWithNonZeroSize.length
        toast.error(
          <div className="flex flex-col gap-y-1">
            <p className="text-foreground">
              Failed to upload {numberOfFilesRejected} file
              {numberOfFilesRejected > 1 ? <span>s</span> : ''} <span>as</span>{' '}
              {numberOfFilesRejected > 1 ? <span>their</span> : <span>its</span>} <span>size</span>
              {numberOfFilesRejected > 1 ? <span>s are</span> : <span>{' is'}</span>}{' '}
              <span>0.</span>
            </p>
          </div>
        )

        if (numberOfFilesRejected === filesWithinUploadLimit.length) return
      }

      // If we're uploading a folder which name already exists in the same folder that we're uploading to
      // We sanitize the folder name and let all file uploads through. (This is only via drag drop)
      const topLevelFolders: string[] = (state.columns?.[derivedColumnIndex]?.items ?? [])
        .filter((item) => !item.id)
        .map((item) => item.name)
      const formattedFilesToUpload = filesWithinUploadLimit
        .filter((file) => file.name !== '.DS_Store')
        .map((file) => {
          // If the files are from clicking "Upload button", just take them as they are since users cannot
          // upload folders from clicking that button, only via drag drop
          if (!file.path) return file

          const path = file.path.split('/')
          const topLevelFolder = path.length > 1 ? path[0] : null
          if (topLevelFolders.includes(topLevelFolder as string)) {
            const newTopLevelFolder = sanitizeNameForDuplicateInColumn(state, {
              name: topLevelFolder as string,
              autofix,
              columnIndex,
            })
            path[0] = newTopLevelFolder as string
            file.path = path.join('/')
          }
          return file
        })

      // Asked before anything is written, because the answer changes where the bytes land: a
      // replace overwrites the object in place, which on a versioned bucket turns the file it
      // lands on into a previous version. Only the top level of a drop can clash — a folder
      // upload merges into its destination — and only against files, since a name that belongs
      // to a folder has nothing to overwrite.
      const topLevelFileNames = formattedFilesToUpload
        .filter((file) => (file.path ?? '').split('/').length <= 1)
        .map((file) => file.name)
      const existingFileNames = (state.columns?.[derivedColumnIndex]?.items ?? [])
        .filter(
          (item) =>
            item.type === STORAGE_ROW_TYPES.FILE && item.status !== STORAGE_ROW_STATUS.EDITING
        )
        .map((item) => item.name)

      const versioningState = getBucketVersioningState(state.selectedBucket)
      const replaceableNames = getReplaceableFileNames({
        items: state.columns?.[derivedColumnIndex]?.items ?? [],
        versioningState,
      })
      const liveNames = getUploadNameConflicts({
        fileNames: topLevelFileNames,
        existingNames: replaceableNames,
      })
      // A delete marker can outlive the delete it recorded, so anything the archived listing
      // reports that is also live belongs to the live half, where replacing is what it says.
      const liveFileNames = new Set(existingFileNames)
      const archivedFolderNames = (await archivedNamesRequest).filter(
        (name) => !liveFileNames.has(name)
      )
      const archivedNames = getUploadNameConflicts({
        fileNames: topLevelFileNames,
        existingNames: archivedFolderNames,
      })

      const conflicts: UploadConflicts = {
        liveNames: canPromptOnConflict ? liveNames : [],
        archivedNames: canPromptOnConflict ? archivedNames : [],
        isVersioningSuspended: versioningState === 'suspended',
      }

      let shouldReplaceConflicts = false
      if (
        onConflict !== undefined &&
        conflicts.liveNames.length + conflicts.archivedNames.length > 0
      ) {
        const resolution = await onConflict(conflicts)
        if (resolution === 'cancel') return
        shouldReplaceConflicts = resolution === 'replace'
      }

      const destinationColumn = state.columns?.[derivedColumnIndex]
      if (
        destinationColumn === undefined ||
        destinationColumn.path !== destinationPath ||
        state.selectedBucket.id !== bucketIdAtStart
      ) {
        toast.error('Upload cancelled: the folder you dropped into is no longer open')
        return
      }

      const conflictingNames = [...conflicts.liveNames, ...conflicts.archivedNames]
      const archivedConflictNames = new Set(conflicts.archivedNames)

      /** Overwritten paths, whose cached preview bytes and version list go stale. */
      const replacedPaths: string[] = []

      state.uploadProgresses = new Array(formattedFilesToUpload.length).fill({
        percentage: 0,
        elapsed: 0,
        uploadSpeed: 0,
        remainingBytes: 0,
        remainingTime: 0,
      })
      const uploadedTopLevelFolders: string[] = []
      const numberOfFilesToUpload = formattedFilesToUpload.length
      let numberOfFilesUploadedSuccess = 0
      let numberOfFilesUploadedFail = 0

      const pathToFile = state.openedFolders
        .slice(0, derivedColumnIndex)
        .map((folder) => folder.name)
        .join('/')

      const toastId = state.onUploadProgress()

      // Upload files in batches
      const promises = formattedFilesToUpload.map((file, index) => {
        const extension = file.name.split('.').pop()
        const metadata = {
          mimetype: (file.type || lookupMime(extension)) ?? '',
          size: file.size,
        } as StorageItemMetadata
        const fileOptions = { cacheControl: '3600', contentType: metadata.mimetype }

        const isWithinFolder = (file?.path ?? '').split('/').length > 1
        const isReplacingExisting =
          shouldReplaceConflicts && !isWithinFolder && conflictingNames.includes(file.name)
        const isReplacingArchived = isReplacingExisting && archivedConflictNames.has(file.name)

        const getUploadName = () => {
          if (isWithinFolder || isReplacingExisting) return file.name
          return sanitizeNameForDuplicateInColumn(state, {
            name: file.name,
            autofix,
            columnIndex: derivedColumnIndex,
            reservedNames: archivedFolderNames,
          })
        }
        const fileName = getUploadName()
        const unsanitizedFormattedFileName =
          has(file, ['path']) && isWithinFolder ? file.path : fileName
        /**
         * Storage maintains a list of allowed characters, which excludes
         * characters such as the narrow no-break space used in Mac screenshots.
         * [Joshen] Am limiting to just replacing nbsp with a blank space instead of
         * all non-word characters per before
         * */
        const formattedFileName = (unsanitizedFormattedFileName ?? 'unknown').replaceAll(
          /\u{202F}/gu,
          ' '
        )
        const formattedPathToFile =
          pathToFile.length > 0
            ? `${pathToFile}/${formattedFileName}`
            : (formattedFileName as string)

        if (isWithinFolder) {
          const topLevelFolder = file.path?.split('/')[0] || ''
          if (!uploadedTopLevelFolders.includes(topLevelFolder)) {
            state.addTempRow({
              type: STORAGE_ROW_TYPES.FOLDER,
              name: topLevelFolder,
              status: STORAGE_ROW_STATUS.LOADING,
              columnIndex: derivedColumnIndex,
              metadata,
            })
            uploadedTopLevelFolders.push(topLevelFolder)
          }
        } else if (isReplacingExisting && !isReplacingArchived) {
          replacedPaths.push(formattedPathToFile)
          // The row is already in the column, so a temp row would duplicate it until the refetch.
          state.updateRowStatus({
            name: fileName!,
            status: STORAGE_ROW_STATUS.LOADING,
            columnIndex: derivedColumnIndex,
          })
        } else {
          // An archived row lives in the rendered overlay rather than the column, so it needs
          // a temp row like any new file — which also hides the overlay's copy of it, since
          // the overlay skips names the column already holds.
          if (isReplacingArchived) replacedPaths.push(formattedPathToFile)
          state.addTempRow({
            type: STORAGE_ROW_TYPES.FILE,
            name: fileName!,
            status: STORAGE_ROW_STATUS.LOADING,
            columnIndex: derivedColumnIndex,
            metadata,
          })
        }

        let startingBytes = 0
        const bucketName = state.selectedBucket.name

        return () => {
          return new Promise<void>(async (resolve, reject) => {
            const fileSizeInMB = file.size / (1024 * 1024)
            const startTime = Date.now()

            let chunkSize: number

            if (fileSizeInMB < 30) {
              chunkSize = 6 * 1024 * 1024 // 6MB
            } else if (fileSizeInMB < 100) {
              chunkSize = Math.floor(file.size / 8) // maximum 8 chunks, 12,5MB each
            } else if (fileSizeInMB < 500) {
              chunkSize = Math.floor(file.size / 10) // maximum 10 chunks, 50MB each
            } else if (fileSizeInMB < 1024) {
              chunkSize = Math.floor(file.size / 20) // maximum 20 chunks, 50MB each
            } else if (fileSizeInMB < 10 * 1024) {
              chunkSize = Math.floor(file.size / 30) // maximum 30 chunks, 333MB each
            } else {
              chunkSize = Math.floor(file.size / 50) // maximum 50 chunks
            }

            // Max chunk size is 500MB
            chunkSize = Math.min(chunkSize, 500 * 1024 * 1024)
            const uploadDataDuringCreation = file.size <= chunkSize

            const upload = new tus.Upload(file, {
              endpoint: state.resumableUploadUrl,
              retryDelays: [0, 200, 500, 1500, 3000, 5000],
              // Without upsert the write is rejected as a conflict, since the path exists.
              headers: isReplacingExisting
                ? { 'x-source': 'supabase-dashboard', 'x-upsert': 'true' }
                : { 'x-source': 'supabase-dashboard' },
              uploadDataDuringCreation: uploadDataDuringCreation,
              removeFingerprintOnSuccess: true,
              metadata: {
                bucketName,
                objectName: formattedPathToFile,
                ...fileOptions,
              },
              chunkSize,
              onBeforeRequest: async (req) => {
                try {
                  // Use the shared temporary key for batch uploads
                  // This checks if the key is still valid and refreshes if needed
                  const { apiKey } = await getOrRefreshTemporaryApiKey(state.projectRef)
                  req.setHeader('apikey', apiKey)
                  if (!IS_PLATFORM) {
                    req.setHeader('Authorization', `Bearer ${apiKey}`)
                  }
                } catch (error) {
                  throw error
                }
              },
              onShouldRetry(error) {
                const status = error.originalResponse ? error.originalResponse.getStatus() : 0
                const doNotRetryStatuses = [400, 403, 404, 409, 413, 415, 429]

                return !doNotRetryStatuses.includes(status)
              },
              onError: (error) => {
                numberOfFilesUploadedFail += 1
                if (error instanceof tus.DetailedError) {
                  const status = error.originalResponse?.getStatus()

                  switch (status) {
                    case 415: {
                      // Unsupported mime type
                      toast.error(
                        capitalize(
                          error?.originalResponse?.getBody() ||
                            `Failed to upload ${file.name}: ${metadata.mimetype} is not allowed`
                        ),
                        {
                          description: `Allowed MIME types: ${state.selectedBucket.allowed_mime_types?.join(', ')}`,
                        }
                      )
                      break
                    }
                    case 413: {
                      // Payload too large
                      toast.error(
                        `Failed to upload ${file.name}: File size exceeds the bucket file size limit.`
                      )
                      break
                    }
                    case 409: {
                      // Resource already exists
                      toast.error(`Failed to upload ${file.name}: File name already exists.`)
                      break
                    }
                    case 400: {
                      const responseBody = error.originalResponse?.getBody()
                      if (typeof responseBody === 'string') {
                        if (responseBody.includes('Invalid key:')) {
                          toast.error(`Failed to upload ${file.name}: File name is invalid.`)
                          break
                        }

                        if (responseBody.includes('Invalid Compact JWS')) {
                          toast.error(`Failed to upload ${file.name}: Invalid Compact JWS.`)
                          break
                        }
                      }
                      // if it's not handled by the two ifs, fallthrough to the default case which shows the generic error message
                    }
                    default: {
                      toast.error(`Failed to upload ${file.name}: ${error.message}`)
                      break
                    }
                  }
                } else {
                  toast.error(`Failed to upload ${file.name}: ${error.message}`)
                }
                reject(error)
              },
              onProgress: (bytesSent, bytesTotal) => {
                if (startingBytes === 0 && bytesSent > chunkSize) {
                  startingBytes = bytesSent
                }

                const percentage = bytesTotal === 0 ? 0 : bytesSent / bytesTotal
                const realBytesSent = bytesSent - startingBytes
                const elapsed = (Date.now() - startTime) / 1000 // in seconds
                const uploadSpeed = realBytesSent / elapsed // in bytes per second
                const remainingBytes = bytesTotal - realBytesSent
                const remainingTime = remainingBytes / uploadSpeed // in seconds

                state.uploadProgresses[index] = {
                  percentage,
                  elapsed,
                  uploadSpeed,
                  remainingBytes,
                  remainingTime,
                }
                state.onUploadProgress(toastId)
              },
              onSuccess() {
                numberOfFilesUploadedSuccess += 1
                resolve()
              },
            })

            if (!Array.isArray(state.abortUploadCallbacks[toastId])) {
              state.abortUploadCallbacks[toastId] = []
            }
            state.abortUploadCallbacks[toastId].push(() => {
              // abort(true) returns a promise that rejects if the terminate request fails
              // (e.g. network unreachable). The upload is already stopped locally, so the
              // failure is safe to ignore, but it must be caught to avoid an unhandled rejection.
              upload.abort(true).catch((error) => {
                console.warn('Failed to terminate upload on the server', error)
              })
              reject(new Error('Upload aborted by user'))
            })

            // Check if there are any previous uploads to continue.
            return upload.findPreviousUploads().then((previousUploads) => {
              // Found previous uploads so we select the first one.
              if (previousUploads.length) {
                upload.resumeFromPreviousUpload(previousUploads[0])
              }

              upload.start()
            })
          })
        }
      })

      // For file uploads specifically, we have to lower the batch size for now as the client side
      // is just unable to handle such volumes of transfer
      // [Joshen] I realised this can be simplified with just a vanilla for loop, no need for reduce
      // Just take note, but if it's working fine, then it's okay
      const batchedPromises = chunk(promises, 10)
      try {
        await batchedPromises.reduce(async (previousPromise, nextBatch) => {
          await previousPromise
          await Promise.allSettled(nextBatch.map((batch) => batch()))
          state.onUploadProgress(toastId)
        }, Promise.resolve())

        if (numberOfFilesUploadedSuccess > 0) {
          await deleteBucketObject({
            projectRef: state.projectRef,
            bucketId: state.selectedBucket.id,
            paths: [`${pathToFile}/${EMPTY_FOLDER_PLACEHOLDER_FILE_NAME}`],
          })
        }

        await state.refetchAllOpenedFolders()

        // The preview URL is cached against the path for a week, so without this the panel
        // keeps rendering the bytes from before the replace, and the version list stays short.
        await Promise.all(
          replacedPaths.flatMap((path) => [
            queryClient.invalidateQueries({
              queryKey: storageKeys.objectVersions(state.projectRef, state.selectedBucket.id, path),
            }),
            queryClient.invalidateQueries({
              queryKey: storageKeys.fileUrl({
                projectRef: state.projectRef,
                isBucketPublic: state.selectedBucket.public,
                bucketId: state.selectedBucket.id,
                path,
              }),
            }),
          ])
        )

        if (
          numberOfFilesToUpload === 0 ||
          (numberOfFilesUploadedSuccess === 0 && numberOfFilesUploadedFail === 0)
        ) {
          toast.dismiss(toastId)
        } else if (numberOfFilesUploadedFail === numberOfFilesToUpload) {
          if (numberOfFilesToUpload === 1) {
            // [Joshen] We'd already be showing a toast when the upload files, so this is to prevent a
            // duplicate error toast if its only one file that's getting uploaded
            toast.dismiss(toastId)
          } else {
            toast.error(
              `Failed to upload ${numberOfFilesToUpload} file${numberOfFilesToUpload > 1 ? 's' : ''}!`,
              { id: toastId, closeButton: true, duration: SONNER_DEFAULT_DURATION }
            )
          }
        } else if (numberOfFilesUploadedSuccess === numberOfFilesToUpload) {
          toast.success(
            `Successfully uploaded ${numberOfFilesToUpload} file${
              numberOfFilesToUpload > 1 ? 's' : ''
            }!`,
            { id: toastId, closeButton: true, duration: SONNER_DEFAULT_DURATION }
          )
        } else {
          toast.success(
            `Successfully uploaded ${numberOfFilesUploadedSuccess} out of ${numberOfFilesToUpload} file${
              numberOfFilesToUpload > 1 ? 's' : ''
            }!`,
            { id: toastId, closeButton: true, duration: SONNER_DEFAULT_DURATION }
          )
        }
      } catch (e) {
        toast.error('Failed to upload files', {
          id: toastId,
          closeButton: true,
          duration: SONNER_DEFAULT_DURATION,
        })
      }

      const t2 = new Date()
      console.log(
        `Total time taken for ${formattedFilesToUpload.length} files: ${((t2 as any) - (t1 as any)) / 1000} seconds`
      )
    },

    moveFiles: async (newPathToFile: string) => {
      const newPaths = compact(newPathToFile.split('/'))
      const formattedNewPathToFile = newPaths.join('/')
      let numberOfFilesMovedFail = 0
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
            await moveStorageObject({
              projectRef: state.projectRef,
              bucketId: state.selectedBucket.id,
              from: fromPath,
              to: toPath,
            })
          } catch (error: any) {
            numberOfFilesMovedFail += 1
            toast.error(error.message)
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

      // TODO: invalidate the file preview cache when moving files
      await state.refetchAllOpenedFolders()
      state.setSelectedItemsToMove([])
    },

    /**
     * Overwrites an object in place, which on a versioned bucket is what creates a new
     * version. Not `uploadFiles`: that renames rather than overwrites on a name clash.
     */
    replaceFile: async ({ file, item }: { file: File; item: StorageItemWithColumn }) => {
      const path = getStorageItemPath(state, item)
      // Mirrors the action label the user clicked, which follows the bucket rather than
      // whether this particular write happens to retain a version.
      const copy = isVersioningActive(state.selectedBucket)
        ? {
            loading: `Uploading a new version of ${item.name}...`,
            success: `Uploaded a new version of ${item.name}`,
          }
        : { loading: `Replacing ${item.name}...`, success: `Replaced ${item.name}` }
      const toastId = toast.loading(copy.loading)

      state.updateRowStatus({
        name: item.name,
        status: STORAGE_ROW_STATUS.LOADING,
        columnIndex: item.columnIndex,
      })

      try {
        await new Promise<void>((resolve, reject) => {
          const upload = new tus.Upload(file, {
            endpoint: state.resumableUploadUrl,
            retryDelays: [0, 200, 500, 1500, 3000, 5000],
            // Without upsert the write is rejected as a conflict: the path exists.
            headers: { 'x-source': 'supabase-dashboard', 'x-upsert': 'true' },
            uploadDataDuringCreation: true,
            removeFingerprintOnSuccess: true,
            metadata: {
              bucketName: state.selectedBucket.name,
              objectName: path,
              contentType: file.type || 'application/octet-stream',
              cacheControl: '3600',
            },
            onBeforeRequest: async (req) => {
              const { apiKey } = await getOrRefreshTemporaryApiKey(state.projectRef)
              req.setHeader('apikey', apiKey)
              if (!IS_PLATFORM) req.setHeader('Authorization', `Bearer ${apiKey}`)
            },
            onError: (error) => reject(error),
            onSuccess: () => resolve(),
          })

          // No `findPreviousUploads`: a resumed upload would write the wrong file's bytes.
          upload.start()
        })

        toast.success(copy.success, { id: toastId })
        await state.refetchAllOpenedFolders()
        await Promise.all([
          getQueryClient().invalidateQueries({
            queryKey: storageKeys.objectVersions(state.projectRef, state.selectedBucket.id, path),
          }),
          // The preview URL is cached for a week against the path, so without this the
          // panel keeps rendering the bytes from before the replace.
          getQueryClient().invalidateQueries({
            queryKey: storageKeys.fileUrl({
              projectRef: state.projectRef,
              isBucketPublic: state.selectedBucket.public,
              bucketId: state.selectedBucket.id,
              path,
            }),
          }),
        ])
      } catch (error) {
        const status =
          error instanceof tus.DetailedError ? error.originalResponse?.getStatus() : undefined
        const reason = describeUploadFailure({
          status,
          fallback: error instanceof Error ? error.message : 'the upload failed.',
          allowedMimeTypes: state.selectedBucket.allowed_mime_types,
        })
        toast.error(`Failed to upload a new version of ${item.name}: ${reason}`, { id: toastId })
        state.updateRowStatus({
          name: item.name,
          status: STORAGE_ROW_STATUS.READY,
          columnIndex: item.columnIndex,
        })
      }
    },

    deleteFiles: async ({
      files,
      isDeleteFolder = false,
      isArchive = false,
    }: {
      files: (StorageItemWithColumn & { prefix?: string })[]
      isDeleteFolder?: boolean
      /** On a versioned bucket the object survives behind a delete marker, so the copy says archive. */
      isArchive?: boolean
    }) => {
      state.setSelectedFilePreview(undefined)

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
        await deleteBucketObject({
          projectRef: state.projectRef,
          bucketId: state.selectedBucket.id,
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
            parentFolderPrefixes.map((prefix) => state.validateParentFolderEmpty(prefix))
          )

          toast.success(copy.success, {
            id: toastId,
            closeButton: true,
            duration: SONNER_DEFAULT_DURATION,
            description: undefined,
          })
          await state.refetchAllOpenedFolders()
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
            description: (err as StudioError).message,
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
    },

    downloadFile: (file: StorageItemWithColumn, showToast = true) =>
      downloadFile({ projectRef: state.projectRef, bucket: state.selectedBucket, file, showToast }),

    downloadFileAsBlob: (file: StorageItemWithColumn) =>
      downloadFileAsBlob({ projectRef: state.projectRef, bucket: state.selectedBucket, file }),

    downloadSelectedFiles: (files: StorageItemWithColumn[]) =>
      downloadSelectedFiles({
        projectRef: state.projectRef,
        bucket: state.selectedBucket,
        files,
        openedFolders: state.openedFolders,
      }),

    renameFile: async (file: StorageItem, newName: string, columnIndex: number) => {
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
          await moveStorageObject({
            projectRef: state.projectRef,
            bucketId: state.selectedBucket.id,
            from: fromPath,
            to: toPath,
          })

          toast.success(`Successfully renamed "${originalName}" to "${newName}"`)

          // TODO: Should we invalidate the file preview cache when renaming files?

          if (state.selectedFilePreview?.name === originalName) {
            const { previewUrl, ...fileData } = file as any
            state.setSelectedFilePreview({ ...fileData, name: newName })
          }

          await state.refetchAllOpenedFolders()
        } catch (error: any) {
          toast.error(`Failed to rename file: ${error.message}`)
          state.updateRowStatus({
            name: originalName,
            status: STORAGE_ROW_STATUS.READY,
            columnIndex,
          })
        }
      }
    },

    // ======== UI Helper functions ========

    selectRangeItems: (columnIndex: number, toItemId: string | null) => {
      const columnItems = state.columns[columnIndex].items
      // Addressed by id, not by the row's own position: the rendered column can carry
      // archived rows this list has never held, which shifts every index below them.
      const toItemIndex = toItemId === null ? -1 : findIndex(columnItems, { id: toItemId })
      if (toItemIndex === -1) return
      const toItem = columnItems[toItemIndex]
      const selectedItemIds = state.selectedItems.map((item) => item.id)
      const lastSelectedItemId = selectedItemIds[selectedItemIds.length - 1]
      const lastSelectedItemIndex = findIndex(columnItems, { id: lastSelectedItemId })

      // Get the start and end index of the range to select
      const start = Math.min(toItemIndex, lastSelectedItemIndex)
      const end = Math.max(toItemIndex, lastSelectedItemIndex)

      // Get the range to select and reverse the order if necessary
      const rangeToSelect = columnItems
        .slice(start, end + 1)
        // An archived row has no live object, so the bulk actions have nothing to act on.
        .filter((item) => item.archived === undefined)
        // we need `columnIndex` in all item of `selectedItems`
        .map((item) => ({ ...item, columnIndex }))
      if (toItemIndex < lastSelectedItemIndex) {
        rangeToSelect.reverse()
      }

      if (selectedItemIds.includes(toItem.id)) {
        const rangeToDeselectIds = rangeToSelect.map((item) => item.id)
        // Deselect all items within the selection range
        state.setSelectedItems(
          state.selectedItems.filter(
            (item) => item.id === toItem.id || !rangeToDeselectIds.includes(item.id)
          )
        )
      } else {
        // Select items within the range
        state.setSelectedItems(uniqBy(state.selectedItems.concat(rangeToSelect), 'id'))
      }
    },

    addTempRow: ({
      type,
      name,
      status,
      columnIndex,
      metadata,
      isPrepend = false,
    }: {
      type: STORAGE_ROW_TYPES
      name: string
      status: STORAGE_ROW_STATUS
      columnIndex: number
      metadata: StorageItemMetadata | null
      isPrepend?: boolean
    }) => {
      const updatedColumns = state.columns.map((column, idx) => {
        if (idx === columnIndex) {
          const tempRow = { type, name, status, metadata } as StorageItem
          const updatedItems = isPrepend
            ? [tempRow].concat(column.items)
            : column.items.concat([tempRow])
          return { ...column, items: updatedItems }
        }
        return column
      })
      state.columns = updatedColumns
    },

    removeTempRows: (columnIndex: number) => {
      const updatedColumns = state.columns.map((column, idx) => {
        if (idx === columnIndex) {
          const updatedItems = column.items.filter((item) => has(item, 'id'))
          return { ...column, items: updatedItems }
        }
        return column
      })
      state.columns = updatedColumns
    },

    onUploadProgress: (toastId?: string | number) => {
      const totalFiles = state.uploadProgresses.length
      const progress =
        (state.uploadProgresses.reduce((acc, { percentage }) => acc + percentage, 0) / totalFiles) *
        100
      const remainingTime = calculateTotalRemainingTime(state.uploadProgresses)

      return toast(
        <SonnerProgress
          progress={progress}
          message={`Uploading ${totalFiles} file${totalFiles > 1 ? 's' : ''}...`}
          progressPrefix={`${remainingTime && !isNaN(remainingTime) && isFinite(remainingTime) && remainingTime !== 0 ? `${formatTime(remainingTime)} remaining – ` : ''}`}
          action={
            toastId && (
              <Button size="tiny" className="ml-6" onClick={() => state.abortUploads(toastId)}>
                Cancel
              </Button>
            )
          }
        />,
        { id: toastId, closeButton: false, position: 'top-right', duration: Infinity }
      )
    },

    updateRowStatus: ({
      name,
      status,
      columnIndex,
      updatedName,
    }: {
      name: string
      status: STORAGE_ROW_STATUS
      columnIndex?: number
      updatedName?: string
    }) => {
      const columnIndex_ = columnIndex !== undefined ? columnIndex : state.getLatestColumnIndex()
      const updatedColumns = state.columns.map((column, idx) => {
        if (idx === columnIndex_) {
          const updatedColumnItems = column.items.map((item) => {
            return item.name === name
              ? {
                  ...item,
                  status,
                  ...(updatedName && { name: updatedName }),
                }
              : item
          })
          return { ...column, items: updatedColumnItems }
        }
        return column
      })
      state.columns = updatedColumns
    },
  })

  return state
}

export type StorageExplorerState = ReturnType<typeof createStorageExplorerState>

const createDefaultStateConfig = () => ({
  projectRef: '',
  connectionString: '',
  resumableUploadUrl: '',
  clientEndpoint: '',
  bucket: {} as Bucket,
})

const StorageExplorerStateContext = createContext<StorageExplorerState>(
  createStorageExplorerState(createDefaultStateConfig())
)

export const StorageExplorerStateContextProvider = ({ children }: PropsWithChildren) => {
  const { data: project } = useSelectedProjectQuery()
  const { data: bucket } = useSelectedBucket()
  const isPaused = project?.status === PROJECT_STATUS.INACTIVE

  const [state, setState] = useState(() => createStorageExplorerState(createDefaultStateConfig()))
  const stateRef = useLatest(state)

  const {
    storageEndpoint,
    hostEndpoint,
    isSuccess: isSuccessSettings,
  } = useProjectApiUrl({ projectRef: project?.ref })

  // [Joshen] JFYI opting with the useEffect here as the storage explorer state was being loaded
  // before the project details were ready, hence the store kept returning project ref as undefined
  // Can be verified when we're saving the storage explorer preferences into local storage, that ref is undefined
  // So the useEffect here is to make sure that the project ref is loaded into the state properly
  // Although I'd be keen to re-investigate this to see if we can remove this
  useEffect(() => {
    const hasDataReady = !!project && !!bucket
    const storeAlreadyLoaded = state.projectRef === project?.ref

    if (!isPaused && hasDataReady && !storeAlreadyLoaded && isSuccessSettings) {
      const clientEndpoint = storageEndpoint ?? hostEndpoint ?? ''
      const resumableUploadUrl = `${clientEndpoint}/storage/v1/upload/resumable`

      setState(
        createStorageExplorerState({
          projectRef: project.ref,
          connectionString: project.connectionString ?? '',
          bucket,
          resumableUploadUrl,
          clientEndpoint,
        })
      )
    }
  }, [
    state.projectRef,
    project,
    stateRef,
    isPaused,
    hostEndpoint,
    storageEndpoint,
    isSuccessSettings,
    bucket,
  ])

  // [Monica] The effect above only refreshes `selectedBucket` when the project changes, so
  // editing the current bucket (e.g. toggling public/private) doesn't update it there. This
  // keeps `selectedBucket` synced to the bucket query on every change, so Get URL always
  // uses the current public/private state instead of a stale one from initial load.
  useEffect(() => {
    if (bucket && state.projectRef === project?.ref) {
      state.selectedBucket = bucket
    }
  }, [bucket, project?.ref, state.projectRef])

  return (
    <StorageExplorerStateContext.Provider value={state}>
      {children}
    </StorageExplorerStateContext.Provider>
  )
}

export function useStorageExplorerStateSnapshot(options?: Parameters<typeof useSnapshot>[1]) {
  const state = useContext(StorageExplorerStateContext)
  return useSnapshot(state, options) as StorageExplorerState
}
