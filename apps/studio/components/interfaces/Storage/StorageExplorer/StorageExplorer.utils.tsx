import { escapeRegExp } from 'lodash'
import { toast } from 'sonner'
import { copyToClipboard } from 'ui'

import {
  STORAGE_ROW_STATUS,
  STORAGE_ROW_TYPES,
  STORAGE_SORT_BY,
  STORAGE_SORT_BY_ORDER,
} from '../Storage.constants'
import { StorageItem, StorageItemMetadata } from '../Storage.types'
import { inverseValidObjectKeyRegex, validObjectKeyRegex } from '../Storage.utils'
import {
  willRetainVersionOnWrite,
  type BucketVersioningState,
} from '../StorageVersioning.constants'
import type { StorageObjectsPage } from '@/data/storage/bucket-objects-infinite-query'
import type { StorageObject } from '@/data/storage/bucket-objects-list-mutation'
import { BASE_PATH } from '@/lib/constants'
import type { StorageExplorerState } from '@/state/storage-explorer'

type UploadProgress = {
  percentage: number
  elapsed: number
  uploadSpeed: number
  remainingBytes: number
  remainingTime: number
}

const CORRUPTED_THRESHOLD_MS = 15 * 60 * 1000 // 15 minutes
export const EMPTY_FOLDER_PLACEHOLDER_FILE_NAME = '.emptyFolderPlaceholder'

/**
 * Returns the path to the current folder, optionally prefixed with the bucket name.
 */
export function getPathAlongOpenedFolders(
  state: Pick<StorageExplorerState, 'openedFolders' | 'selectedBucket'>,
  includeBucket = true
): string {
  if (includeBucket) {
    return state.openedFolders.length > 0
      ? `${state.selectedBucket.name}/${state.openedFolders.map((folder) => folder.name).join('/')}`
      : state.selectedBucket.name
  }
  return state.openedFolders.map((folder) => folder.name).join('/')
}

/**
 * Returns the path to the folder at the given index in the openedFolders array,
 * joining all folders from the root up to (but not including) the given index.
 */
/** The object's full path within the bucket; a row only knows its leaf name and column. */
export function getStorageItemPath(
  state: Pick<StorageExplorerState, 'openedFolders'>,
  item: { name: string; columnIndex: number }
): string {
  const folderPath = getPathAlongFoldersToIndex(state, item.columnIndex)
  return folderPath.length > 0 ? `${folderPath}/${item.name}` : item.name
}

export function getPathAlongFoldersToIndex(
  state: Pick<StorageExplorerState, 'openedFolders'>,
  index: number
): string {
  return state.openedFolders
    .slice(0, index)
    .map((folder) => folder.name)
    .join('/')
}

/**
 * Splits a `?path` query param value into folder segments.
 */
export function parseStoragePath(value: string | null | undefined): string[] {
  if (!value) return []
  return value.split('/').filter((segment) => segment.length > 0)
}

/** Joins folder segments into `?path`; empty at the root so nuqs' `clearOnDefault` strips it. */
export function serializeStoragePath(paths: string[]): string {
  return paths.filter((segment) => segment.length > 0).join('/')
}

/**
 * Returns an error message string if the folder name contains invalid characters,
 * or null if the name is valid.
 */
export function validateFolderName(name: string): string | null {
  if (!validObjectKeyRegex.test(name)) {
    const [match] = name.match(inverseValidObjectKeyRegex) ?? []
    return !!match
      ? `Folder name cannot contain the "${match}" character`
      : 'Folder name contains an invalid special character'
  }
  return null
}

/**
 * Checks whether `name` already exists in the column (case-insensitive).
 * - When `autofix` is false and a duplicate is found, shows an error toast and returns null.
 * - When `autofix` is true and a duplicate is found, appends a numeric suffix and returns the new name.
 * - Returns the original name when there is no conflict.
 *
 * When `columnIndex` is omitted it defaults to the last column.
 */
export function sanitizeNameForDuplicateInColumn(
  state: Pick<StorageExplorerState, 'columns'>,
  {
    name,
    columnIndex,
    autofix = false,
    reservedNames = [],
  }: {
    name: string
    columnIndex?: number
    autofix?: boolean
    /**
     * Names that are taken in the destination but absent from `state.columns` — archived
     * objects, which only exist in the rendered overlay.
     */
    reservedNames?: string[]
  }
): string | null {
  const columnIndex_ = columnIndex !== undefined ? columnIndex : state.columns.length - 1
  const currentColumn = state.columns[columnIndex_]
  const currentColumnItems = currentColumn.items.filter(
    (item) => item.status !== STORAGE_ROW_STATUS.EDITING
  )
  // One list, so the suffix counter sees everything the clash check does. Counting only
  // column items would hand back a ` (1)` that an archived object already holds.
  const takenNames = currentColumnItems.map((item) => item.name).concat(reservedNames)
  // [Joshen] JFYI storage does support folders of the same name with different casing
  // but its an issue with the List V1 endpoint that's causing an issue with fetching contents
  // for folders of the same name with different casing
  // We should remove this check once all projects are on the List V2 endpoint
  const hasSameNameInColumn =
    takenNames.filter((takenName) => takenName.toLowerCase() === name.toLowerCase()).length > 0

  if (hasSameNameInColumn) {
    if (autofix) {
      const fileNameSegments = name.split('.')
      const fileName = fileNameSegments.slice(0, fileNameSegments.length - 1).join('.')
      const fileExt = fileNameSegments[fileNameSegments.length - 1]

      const dupeNameRegex = new RegExp(
        `^${escapeRegExp(fileName)} \\((?<number>\\d+)\\)${fileExt ? '\\.' + escapeRegExp(fileExt) : ''}$`,
        // The clash check above ignores case, so the suffix scan has to as well.
        'i'
      )
      const namesWithSuffix = takenNames
        .map((takenName) => takenName.match(dupeNameRegex))
        .filter((match) => match)
        .map((match) => Number(match?.groups?.number ?? 0))
      const maxSuffix = namesWithSuffix.length > 0 ? Math.max(...namesWithSuffix) : 0

      const updatedFileName = fileName + ` (${maxSuffix + 1})`
      return fileExt ? `${updatedFileName}.${fileExt}` : updatedFileName
    } else {
      toast.error(
        `The name ${name} already exists in the current directory. Please use a different name.`
      )
      return null
    }
  }

  return name
}

export type UploadConflictResolution = 'replace' | 'keep-both' | 'cancel'

export type UploadConflicts = {
  liveNames: string[]
  archivedNames: string[]
  isVersioningSuspended: boolean
}

export function getUploadNameConflicts({
  fileNames,
  existingNames,
}: {
  fileNames: string[]
  existingNames: string[]
}): string[] {
  const takenNames = new Set(existingNames.map((name) => name.toLowerCase()))
  return Array.from(new Set(fileNames.filter((name) => takenNames.has(name.toLowerCase()))))
}

export const getReplaceableFileNames = ({
  items,
  versioningState,
}: {
  items: readonly StorageItem[]
  versioningState: BucketVersioningState
}): string[] =>
  items
    .filter(
      (item) =>
        item.type === STORAGE_ROW_TYPES.FILE &&
        item.status !== STORAGE_ROW_STATUS.EDITING &&
        willRetainVersionOnWrite({ versioningState, isObjectVersioned: item.is_versioned })
    )
    .map((item) => item.name)

/** Bucket-relative path to an item */
export function getStoragePathForItem(
  openedFolders: readonly StorageItem[],
  item: StorageItem & { columnIndex: number }
): string {
  const folders = openedFolders.slice(0, item.columnIndex).map((folder) => folder.name)
  return folders.length > 0 ? `${folders.join('/')}/${item.name}` : item.name
}

/** Absolute dashboard URL that reopens the item in the storage explorer */
export function getStorageExplorerUrlForItem({
  openedFolders,
  item,
  projectRef,
  bucketId,
}: {
  openedFolders: readonly StorageItem[]
  item: StorageItem & { columnIndex: number }
  projectRef: string
  bucketId: string
}): string {
  const folders = openedFolders.slice(0, item.columnIndex).map((folder) => folder.name)
  const isFolder = item.type === STORAGE_ROW_TYPES.FOLDER

  const url = new URL(
    `${BASE_PATH}/project/${projectRef}/storage/files/buckets/${encodeURIComponent(bucketId)}`,
    location.origin
  )
  const path = serializeStoragePath(isFolder ? [...folders, item.name] : folders)
  if (path.length > 0) url.searchParams.set('path', path)
  if (!isFolder) url.searchParams.set('preview', item.name)

  return url.toString()
}

export const copyStoragePath = (
  openedFolders: readonly StorageItem[],
  item: StorageItem & { columnIndex: number }
) => {
  // Toast from the callback: the write is async and reports its own failures.
  copyToClipboard(getStoragePathForItem(openedFolders, item), () =>
    toast.success(`Copied relative path for "${item.name}"`)
  )
}

export const copyStorageExplorerUrl = (params: {
  openedFolders: readonly StorageItem[]
  item: StorageItem & { columnIndex: number }
  projectRef: string
  bucketId: string
}) => {
  copyToClipboard(getStorageExplorerUrlForItem(params), () =>
    toast.success(`Copied URL for "${params.item.name}"`)
  )
}

export const formatTime = (seconds: number) => {
  const days = Math.floor(seconds / (24 * 3600))
  seconds %= 24 * 3600
  const hours = Math.floor(seconds / 3600)
  seconds %= 3600
  const minutes = Math.floor(seconds / 60)
  seconds = Math.floor(seconds % 60)

  if (days > 0) return `${days}d `
  if (hours > 0) return `${hours}h `
  if (minutes > 0) return `${minutes}m `
  return `${seconds}s`
}

export const calculateTotalRemainingTime = (progresses: UploadProgress[]) => {
  let totalRemainingTime = 0
  let totalRemainingBytes = 0

  progresses.forEach((progress) => {
    totalRemainingBytes += progress.remainingBytes
    if (totalRemainingBytes === 0) {
      return
    }
    const weight = progress.remainingBytes / totalRemainingBytes
    totalRemainingTime += weight * progress.remainingTime
  })

  return totalRemainingTime
}

const formatFolderItems = (
  items: readonly StorageObject[] = [],
  prefix?: string
): StorageItem[] => {
  const formattedItems =
    (items ?? [])
      ?.filter((item) => item.name !== EMPTY_FOLDER_PLACEHOLDER_FILE_NAME)
      .map((item) => {
        const type = item.id ? STORAGE_ROW_TYPES.FILE : STORAGE_ROW_TYPES.FOLDER

        const durationSinceCreated =
          Number(new Date()) - Number(item.created_at ? new Date(item.created_at) : new Date())
        const isCorrupted =
          type === STORAGE_ROW_TYPES.FILE &&
          !item.metadata &&
          durationSinceCreated >= CORRUPTED_THRESHOLD_MS

        const status =
          type === STORAGE_ROW_TYPES.FILE &&
          !item.metadata &&
          durationSinceCreated <= CORRUPTED_THRESHOLD_MS
            ? STORAGE_ROW_STATUS.LOADING
            : STORAGE_ROW_STATUS.READY

        const itemObj = {
          ...item,
          metadata: item.metadata as any as StorageItemMetadata,
          type,
          status,
          isCorrupted,
          path: !!prefix ? `${prefix}/${item.name}` : item.name,
        }
        return itemObj
      }) ?? []
  return formattedItems
}

/**
 * v2's `name` is the full key/prefix from the bucket root (folders end with a trailing slash),
 * not the bare file/folder name — strips the slash and takes the last path segment.
 */
export function getListV2EntryName(name: string): string {
  const trimmed = name.replace(/\/$/, '')
  return trimmed.split('/').pop() ?? trimmed
}

type SortableByColumn = {
  name: string
  type: STORAGE_ROW_TYPES
  created_at: string | null
  updated_at: string | null
  last_accessed_at: string | null
}

/**
 * Postgres `COLLATE "C"`, i.e. code point order. `<` on strings compares UTF-16 code units,
 * which misplaces characters outside the BMP.
 */
function compareCodePoints(a: string, b: string): number {
  const length = Math.min(a.length, b.length)
  for (let i = 0; i < length; i++) {
    const difference = (a.codePointAt(i) ?? 0) - (b.codePointAt(i) ?? 0)
    if (difference !== 0) return difference
  }
  return a.length - b.length
}

/** The server orders by key, and a folder's key ends in a slash. */
const getNameSortKey = (item: SortableByColumn) =>
  item.type === STORAGE_ROW_TYPES.FOLDER ? `${item.name}/` : item.name

/** To the millisecond, with a missing value as the epoch, as the server does. */
const getSortTime = (value: string | null) => (value ? Date.parse(value) : 0)

/**
 * Mirrors list-v2's ORDER BY. Any other order would move items from a later page above ones
 * already on screen. Time sorts break ties by name, in the same direction.
 */
export function compareStorageItems(sortBy: {
  column: STORAGE_SORT_BY
  order: STORAGE_SORT_BY_ORDER
}) {
  const { column, order } = sortBy
  const direction = order === STORAGE_SORT_BY_ORDER.DESC ? -1 : 1
  return (a: SortableByColumn, b: SortableByColumn) => {
    const timeDifference =
      column === STORAGE_SORT_BY.NAME ? 0 : getSortTime(a[column]) - getSortTime(b[column])
    return direction * (timeDifference || compareCodePoints(getNameSortKey(a), getNameSortKey(b)))
  }
}

/**
 * Used both to order a single merged folders+files page and to re-sort a column's items after
 * appending another page onto it — concatenating two independently-sorted pages does not itself
 * produce a sorted list.
 */
export function sortStorageItems<T extends SortableByColumn>(
  items: T[],
  sortBy: { column: STORAGE_SORT_BY; order: STORAGE_SORT_BY_ORDER }
): T[] {
  return [...items].sort(compareStorageItems(sortBy))
}

// The API types declare only `key` and `name` on folders, but time sorts return timestamps too.
type ListV2Folder = StorageObjectsPage['folders'][number] & {
  created_at?: string | null
  updated_at?: string | null
  last_accessed_at?: string | null
}

/**
 * v2 returns folders and files as two separate arrays; merges them into a single list, tagging
 * folders with `id: null` per the v1-derived convention `formatFolderItems` expects.
 * Re-sorted by the given column rather than left folders-first: v1's listing put folders first
 * because its single query was a `UNION ALL` of a folders CTE then objects, but a chosen sort
 * (e.g. by created_at) should interleave folders and files, not group all folders up front.
 */
export function formatFolderItemsV2(
  page: { folders: readonly ListV2Folder[]; objects: StorageObjectsPage['objects'] },
  sortBy: { column: STORAGE_SORT_BY; order: STORAGE_SORT_BY_ORDER },
  prefix?: string
): StorageItem[] {
  const folders = page.folders.map((folder) => ({
    id: null,
    name: getListV2EntryName(folder.name),
    created_at: folder.created_at ?? null,
    updated_at: folder.updated_at ?? null,
    last_accessed_at: folder.last_accessed_at ?? null,
    metadata: null,
  }))
  const objects = page.objects.map((object) => ({
    ...object,
    name: getListV2EntryName(object.name),
  }))
  // Formatted before sorting, since the sort needs each row's type
  return sortStorageItems(formatFolderItems([...folders, ...objects], prefix), sortBy)
}

export const getFile = async (fileEntry: FileSystemFileEntry): Promise<File | undefined> => {
  try {
    return await new Promise((resolve, reject) => fileEntry.file(resolve, reject))
  } catch (err) {
    console.error('getFile error:', err)
    return undefined
  }
}

// Referenced from: // https://stackoverflow.com/a/53058574
export const getFilesDataTransferItems = async (items: DataTransferItemList) => {
  const toastId = toast('Retrieving items to upload...')
  const files: (File & { path: string })[] = []
  const queue: FileSystemEntry[] = []
  for (const item of items) {
    const entry = item.webkitGetAsEntry()
    if (entry) {
      queue.push(entry)
    }
  }
  while (queue.length > 0) {
    const entry = queue.shift()
    if (entry && entry.isFile) {
      const fileEntry = entry as FileSystemFileEntry
      const file = await getFile(fileEntry)
      if (file !== undefined) {
        ;(file as any).path = fileEntry.fullPath.slice(1)
        files.push(file as File & { path: string })
      }
    } else if (entry && entry.isDirectory) {
      const dirEntry = entry as FileSystemDirectoryEntry
      queue.push(...(await readAllDirectoryEntries(dirEntry.createReader())))
    }
  }
  toast.dismiss(toastId)
  return files
}

/**
 * Get all the entries (files or sub-directories) in a directory by calling readEntries until it returns empty array
 */
const readAllDirectoryEntries = async (directoryReader: FileSystemDirectoryReader) => {
  const entries = []
  let readEntries = await readEntriesPromise(directoryReader)
  while (readEntries && readEntries.length > 0) {
    entries.push(...readEntries)
    readEntries = await readEntriesPromise(directoryReader)
  }
  return entries
}

/**
 * Wrap readEntries in a promise to make working with readEntries easier
 * readEntries will return only some of the entries in a directory
 * e.g. Chrome returns at most 100 entries at a time
 */
const readEntriesPromise = async (directoryReader: FileSystemDirectoryReader) => {
  try {
    return await new Promise<FileSystemEntry[]>((resolve, reject) => {
      directoryReader.readEntries(resolve, reject)
    })
  } catch (err) {
    console.error('readEntriesPromise error:', err)
  }
}

/**
 * Storage rejects a write that breaks the bucket's own rules with a bare status and no
 * usable message, so turn the ones a replace can hit into something actionable.
 */
export const describeUploadFailure = ({
  status,
  fallback,
  allowedMimeTypes,
}: {
  status?: number
  fallback: string
  allowedMimeTypes?: readonly string[] | null
}) => {
  if (status === 415) {
    const allowed = allowedMimeTypes?.length
      ? ` Allowed MIME types: ${allowedMimeTypes.join(', ')}.`
      : ''
    return `that file type is not allowed in this bucket.${allowed}`
  }
  if (status === 413) return 'the file exceeds the bucket file size limit.'
  return fallback
}
