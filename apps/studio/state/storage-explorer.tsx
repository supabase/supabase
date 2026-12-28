import { isCancelledError } from '@tanstack/react-query'
import { compact, debounce, findIndex, has, uniq, uniqBy } from 'lodash'
import { createContext, PropsWithChildren, useContext, useEffect, useState } from 'react'
import { useLatest } from 'react-use'
import { toast } from 'sonner'
import { SONNER_DEFAULT_DURATION, SonnerProgress } from 'ui'
import { proxy, useSnapshot } from 'valtio'

import { useSelectedBucket } from '@/components/interfaces/Storage/FilesBuckets/useSelectedBucket'
import {
  STORAGE_ROW_STATUS,
  STORAGE_ROW_TYPES,
} from '@/components/interfaces/Storage/Storage.constants'
import {
  StorageItem,
  StorageItemMetadata,
  StorageItemWithColumn,
} from '@/components/interfaces/Storage/Storage.types'
import {
  mergeColumnRows,
  type PendingRow,
  type RowOverride,
} from '@/components/interfaces/Storage/StorageExplorer/columnOverlay.utils'
import {
  formatColumnPages,
  getColumnQueryOptions,
} from '@/components/interfaces/Storage/StorageExplorer/columnQuery.utils'
import {
  EMPTY_FOLDER_PLACEHOLDER_FILE_NAME,
  formatFolderItemsV2,
  getPathAlongFoldersToIndex,
  sanitizeNameForDuplicateInColumn,
  validateFolderName,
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
  uploadFiles,
  replaceFile,
  type UploadContext,
} from '@/components/interfaces/Storage/StorageExplorer/upload/uploadFiles'
import {
  getStoragePreference,
  toListV2SortColumn,
} from '@/components/interfaces/Storage/StorageExplorer/useStoragePreference'
import { useProjectApiUrl } from '@/data/config/project-endpoint-query'
import { getQueryClient } from '@/data/query-client'
import { deleteBucketObject } from '@/data/storage/bucket-object-delete-mutation'
import { listBucketObjectsV2, toListV2Prefix } from '@/data/storage/bucket-objects-list-mutation'
import { deleteBucketPrefix } from '@/data/storage/bucket-prefix-delete-mutation'
import type { Bucket } from '@/data/storage/buckets-query'
import { storageKeys } from '@/data/storage/keys'
import { moveStorageObject } from '@/data/storage/object-move-mutation'
import { useSelectedProjectQuery } from '@/hooks/misc/useSelectedProject'
import { PROJECT_STATUS } from '@/lib/constants'
import type { StudioError } from '@/lib/errors/studio-errors'
import { getErrorMessage } from '@/lib/get-error-message'
import { createProjectSupabaseClient } from '@/lib/project-supabase-client'

const STORAGE_PROGRESS_INFO_TEXT = "Do not close the browser until it's completed"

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
  let bucketScope = new AbortController()
  let latestRefresh = 0

  const getSortOptions = () => {
    const { sortBy, sortByOrder } = getStoragePreference(projectRef)
    return { column: toListV2SortColumn(sortBy), order: sortByOrder }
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

  const uploadContext: UploadContext = {
    projectRef,
    resumableUploadUrl,
    getSelectedBucket: () => state.selectedBucket,
    getColumnItems: (path) => state.getColumnItems(path),
    getColumnPath: (columnIndex) => state.getColumnPathAt(columnIndex),
    getOpenedFolderPath: (columnIndex) => getPathAlongFoldersToIndex(state, columnIndex),
    addTempRow: ({ path, ...row }) => state.addPendingRow(path, row),
    updateRowStatus: ({ path, ...args }) => state.setRowStatus(path, args),
    refetch: () => state.refetchAllOpenedFolders(),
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
    selectedBucket: bucket as Bucket,
    setSelectedBucket: (bucket: Bucket) => {
      if (state.selectedBucket.id !== bucket.id) {
        bucketScope.abort()
        bucketScope = new AbortController()
        state.restoredBucketId = undefined
        state.openedFolders = []
        state.setSelectedFilePreview(undefined)
        state.clearOverlay()
      }
      state.selectedBucket = bucket
    },

    /** Browser-only rows (new-folder placeholder, files mid-upload), keyed by folder path. */
    pendingRows: {} as Record<string, PendingRow[]>,
    /** Status and optimistic name of rows the server lists, keyed by folder path then row name. */
    rowOverrides: {} as Record<string, Record<string, RowOverride>>,
    clearOverlay: () => {
      state.pendingRows = {}
      state.rowOverrides = {}
    },
    /**
     * A column's rows as rendered: the cached server listing with the overlay merged in.
     * The overlay can already contain rows while the server listing is loading.
     */
    getColumnItems: (path: string): StorageItem[] | undefined => {
      const columnIndex = state.getColumnIndexAt(path)
      if (columnIndex === undefined) return undefined

      const sortBy = getSortOptions()
      const { queryKey } = getColumnQueryOptions({
        projectRef: state.projectRef,
        bucketId: state.selectedBucket.id,
        path,
        sortBy,
        search:
          columnIndex === state.openedFolders.length ? state.debouncedSearchString : undefined,
      })
      const data = getQueryClient().getQueryData(queryKey)
      const pendingRows = state.pendingRows[path]
      if (!data && !pendingRows?.length) return undefined

      return mergeColumnRows(formatColumnPages(data, sortBy, path), {
        pendingRows,
        rowOverrides: state.rowOverrides[path],
      })
    },

    getColumnIndexAt: (path: string): number | undefined => {
      for (let index = 0; index <= state.openedFolders.length; index++) {
        if (getPathAlongFoldersToIndex(state, index) === path) return index
      }
      return undefined
    },

    /** Which bucket `openedFolders` belongs to; a mismatch with `selectedBucket` means a restore is due. */
    restoredBucketId: undefined as string | undefined,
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
      return state.openedFolders.length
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

      const columnPath = state.getColumnPathAt(columnIndex)
      const newFolder =
        columnPath === undefined
          ? undefined
          : state.getColumnItems(columnPath)?.find((x) => x?.name === formattedName)
      if (newFolder) state.openFolder(columnIndex, newFolder)
    },

    refetchAllOpenedFolders: async () => {
      const { projectRef, selectedBucket } = state
      if (!selectedBucket.id) return
      const signal = bucketScope.signal
      const refreshId = ++latestRefresh
      const queryClient = getQueryClient()
      const sortBy = getSortOptions()
      const paths = state.openedFolders.map((folder) => folder.name)
      const options = ['', ...paths].map((_, index) =>
        getColumnQueryOptions({
          projectRef,
          bucketId: selectedBucket.id,
          path: paths.slice(0, index).join('/'),
          sortBy,
          search: index === paths.length ? state.debouncedSearchString : undefined,
        })
      )
      const isCurrent = () => !signal.aborted && refreshId === latestRefresh

      // An in-flight next page belongs to the old listing. Cancel it before fetching
      // page one so it cannot append before the refreshed cursor takes over.
      await Promise.all(
        options.map(({ queryKey }) => queryClient.cancelQueries({ queryKey, exact: true }))
      )
      if (!isCurrent()) return
      await queryClient.invalidateQueries({
        queryKey: storageKeys.bucketObjects(projectRef, selectedBucket.id),
        refetchType: 'none',
      })
      if (!isCurrent()) return

      const listings = Promise.allSettled(
        options.map((queryOptions) =>
          queryClient.fetchInfiniteQuery({
            ...queryOptions,
            pages: 1,
            meta: { storageExplorerRefresh: true },
          })
        )
      )
      const [results] = await Promise.all([
        listings,
        queryClient.invalidateQueries({
          queryKey: storageKeys.archivedObjects(projectRef, selectedBucket.id),
        }),
      ])
      if (!isCurrent()) return
      for (const listing of results) {
        if (listing.status === 'rejected' && !isCancelledError(listing.reason)) {
          toast.error(
            `Failed to fetch folders: ${getErrorMessage(listing.reason, 'Unknown error')}`
          )
        }
      }
      state.clearOverlay()
    },

    /**
     * Commits `openedFolders` from an absolute folder path once every column along it has
     * been fetched into the query cache, returning the segments it could not find so a URL
     * restore can recover.
     */
    fetchFoldersByPath: async ({
      paths,
      searchString = '',
      signal,
    }: {
      paths: string[]
      searchString?: string
      signal?: AbortSignal
    }): Promise<{ missingPaths: string[] }> => {
      const { id: bucketId } = state.selectedBucket
      const scopeSignal = bucketScope.signal
      const isCurrent = () => !scopeSignal.aborted && !signal?.aborted
      if (!bucketId || !isCurrent()) return { missingPaths: [] }
      const sortBy = getSortOptions()
      const queryClient = getQueryClient()

      const listings = await Promise.all(
        [''].concat(paths).map(async (_path, idx) => {
          const prefix = paths.slice(0, idx).join('/')
          const options = getColumnQueryOptions({
            projectRef: state.projectRef,
            bucketId,
            path: prefix,
            sortBy,
            search: idx === paths.length ? searchString : undefined,
          })
          try {
            if (queryClient.getQueryState(options.queryKey)?.fetchMeta?.fetchMore) {
              await queryClient.cancelQueries({ queryKey: options.queryKey, exact: true })
            }
            if (!isCurrent()) return undefined
            const data = await queryClient.fetchInfiniteQuery({ ...options, pages: 1 })
            const firstPage = data.pages[0]
            return {
              items: formatFolderItemsV2(firstPage, sortBy, prefix),
              isExhaustive: !firstPage.hasNext,
            }
          } catch (error) {
            if (isCurrent() && !isCancelledError(error)) {
              toast.error(`Failed to fetch folders: ${getErrorMessage(error, 'Unknown error')}`)
            }
            return undefined
          }
        })
      )

      if (!isCurrent()) return { missingPaths: [] }

      // Update openedFolders from the fresh listings
      const missingPaths: string[] = []
      const updatedOpenedFolders: StorageItem[] = paths.map((path, idx) => {
        const parentListing = listings[idx]
        const folderInfo = parentListing?.items.find(
          (item) => item.name === path && item.type === STORAGE_ROW_TYPES.FOLDER
        )
        // Folder doesnt exist, FE just scaffolds a "fake" folder
        if (!folderInfo) {
          // Only report a missing segment when the parent listing proves it: a failed
          // request or a LIMIT cap can both drop a folder that exists.
          if (parentListing?.isExhaustive) missingPaths.push(path)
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
      if (missingPaths.length === 0) {
        state.openedFolders = updatedOpenedFolders
        state.restoredBucketId = bucketId
        state.clearOverlay()
      }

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
      const path = state.getColumnPathAt(columnIndex)
      const pendingRows = path === undefined ? undefined : state.pendingRows[path]
      if (path === undefined || !pendingRows) return

      state.pendingRows[path] = pendingRows.map((row) => {
        if (row.item.status !== STORAGE_ROW_STATUS.EDITING) return row
        const currentTime = new Date().toISOString()
        const item: StorageItem = {
          ...row.item,
          status,
          name: folderName,
          created_at: currentTime,
          last_accessed_at: currentTime,
          updated_at: currentTime,
          metadata: null,
          id: null,
        }
        return { ...row, item }
      })
    },

    openFolder: (columnIndex: number, folder: StorageItem) => {
      state.setSelectedFilePreview(undefined)
      state.clearSelectedItems(columnIndex + 1)
      const { queryKey } = getColumnQueryOptions({
        projectRef,
        bucketId: state.selectedBucket.id,
        path: getFolderPath({ name: folder.name, columnIndex }),
        sortBy: getSortOptions(),
        search: state.debouncedSearchString,
      })
      // A new visit starts at page one even if this folder was opened before.
      void getQueryClient().resetQueries({ queryKey, exact: true })
      state.popOpenedFoldersAtIndex(columnIndex - 1)
      state.pushOpenedFolderAtIndex(folder, columnIndex)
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

    uploadFiles: (args: Parameters<typeof uploadFiles>[1]) =>
      uploadFiles(uploadContext, {
        ...args,
        columnIndex: args.columnIndex === -1 ? state.getLatestColumnIndex() : args.columnIndex,
      }),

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
    replaceFile: (args: { file: File; item: StorageItemWithColumn }) =>
      replaceFile(uploadContext, args),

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
      const columnPath = state.getColumnPathAt(columnIndex)
      const columnItems =
        (columnPath === undefined ? undefined : state.getColumnItems(columnPath)) ?? []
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

    /** `columnIndex` omitted means the deepest column; `undefined` when no such column is open. */
    getColumnPathAt: (columnIndex?: number) => {
      const index = columnIndex !== undefined ? columnIndex : state.getLatestColumnIndex()
      if (index < 0 || index > state.openedFolders.length) return undefined
      return getPathAlongFoldersToIndex(state, index)
    },

    addPendingRow: (
      path: string,
      {
        type,
        name,
        status,
        metadata,
        isPrepend = false,
      }: {
        type: STORAGE_ROW_TYPES
        name: string
        status: STORAGE_ROW_STATUS
        metadata: StorageItemMetadata | null
        isPrepend?: boolean
      }
    ) => {
      const item = { type, name, status, metadata } as StorageItem
      state.pendingRows[path] = [...(state.pendingRows[path] ?? []), { item, isPrepend }]
    },

    addTempRow: ({
      columnIndex,
      ...row
    }: {
      type: STORAGE_ROW_TYPES
      name: string
      status: STORAGE_ROW_STATUS
      columnIndex: number
      metadata: StorageItemMetadata | null
      isPrepend?: boolean
    }) => {
      const path = state.getColumnPathAt(columnIndex)
      if (path !== undefined) state.addPendingRow(path, row)
    },

    removeTempRows: (columnIndex: number) => {
      const path = state.getColumnPathAt(columnIndex)
      const pendingRows = path === undefined ? undefined : state.pendingRows[path]
      if (path === undefined || !pendingRows) return

      // A row that has an id key, even a null one, is a folder that was just created.
      const remaining = pendingRows.filter((row) => has(row.item, 'id'))
      if (remaining.length > 0) state.pendingRows[path] = remaining
      else delete state.pendingRows[path]
    },

    setRowStatus: (
      path: string,
      {
        name,
        status,
        updatedName,
      }: { name: string; status: STORAGE_ROW_STATUS; updatedName?: string }
    ) => {
      const pendingRows = state.pendingRows[path]
      if (pendingRows?.some((row) => row.item.name === name)) {
        state.pendingRows[path] = pendingRows.map((row) =>
          row.item.name === name
            ? { ...row, item: { ...row.item, status, ...(updatedName && { name: updatedName }) } }
            : row
        )
        return
      }

      // Server rows are READY, so that override is just the absence of one.
      if (status === STORAGE_ROW_STATUS.READY && !updatedName) {
        const overrides = state.rowOverrides[path]
        if (!overrides) return
        delete overrides[name]
        if (Object.keys(overrides).length === 0) delete state.rowOverrides[path]
        return
      }

      state.rowOverrides[path] = {
        ...state.rowOverrides[path],
        [name]: { status, ...(updatedName && { updatedName }) },
      }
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
      const path = state.getColumnPathAt(columnIndex)
      if (path !== undefined) state.setRowStatus(path, { name, status, updatedName })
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
      state.setSelectedBucket(bucket)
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
