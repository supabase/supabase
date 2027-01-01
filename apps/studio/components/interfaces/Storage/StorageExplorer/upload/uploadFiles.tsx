import { IS_PLATFORM } from 'common'
import { capitalize, chunk, has } from 'lodash'
import { toast } from 'sonner'
import * as tus from 'tus-js-client'
import { Button, SONNER_DEFAULT_DURATION, SonnerProgress } from 'ui'

import {
  STORAGE_ROW_STATUS,
  STORAGE_ROW_TYPES,
} from '@/components/interfaces/Storage/Storage.constants'
import type {
  StorageItem,
  StorageItemMetadata,
  StorageItemWithColumn,
} from '@/components/interfaces/Storage/Storage.types'
import {
  calculateTotalRemainingTime,
  describeUploadFailure,
  EMPTY_FOLDER_PLACEHOLDER_FILE_NAME,
  formatTime,
  getFilesDataTransferItems,
  getReplaceableFileNames,
  getUploadNameConflicts,
  sanitizeNameForDuplicate,
  type UploadConflictResolution,
  type UploadProgress,
  type UploadConflicts,
} from '@/components/interfaces/Storage/StorageExplorer/StorageExplorer.utils'
import { convertFromBytes } from '@/components/interfaces/Storage/StorageSettings/StorageSettings.utils'
import {
  getBucketVersioningState,
  hasVersioningHistory,
  isVersioningActive,
} from '@/components/interfaces/Storage/StorageVersioning.constants'
import { InlineLink } from '@/components/ui/InlineLink'
import { getOrRefreshTemporaryApiKey } from '@/data/api-keys/temp-api-keys-utils'
import { configKeys } from '@/data/config/keys'
import type { ProjectStorageConfigResponse } from '@/data/config/project-storage-config-query'
import { getQueryClient } from '@/data/query-client'
import { deleteBucketObject } from '@/data/storage/bucket-object-delete-mutation'
import type { Bucket } from '@/data/storage/buckets-query'
import { storageKeys } from '@/data/storage/keys'
import { archivedObjectNamesQueryOptions } from '@/data/storage/versioning/archived-object-names-query'
import { lookupMime } from '@/lib/mime'

/**
 * What the upload pipeline needs from the explorer. Kept narrow on purpose: it is the seam
 * that moves when column items stop living in the explorer store.
 */
export type UploadContext = {
  projectRef: string
  resumableUploadUrl: string
  getSelectedBucket: () => Bucket
  /** The column's rows as rendered, pending ones included; `undefined` when no such column is open. */
  getColumnItems: (path: string) => StorageItem[] | undefined
  /** The column's own path; `undefined` when no such column is open. */
  getColumnPath: (columnIndex: number) => string | undefined
  /** The opened-folder path leading to a column, which is where its objects live in the bucket. */
  getOpenedFolderPath: (columnIndex: number) => string
  /** Rows are addressed by the folder path captured at the start, so navigating mid-upload can't retarget them. */
  addTempRow: (args: {
    type: STORAGE_ROW_TYPES
    name: string
    status: STORAGE_ROW_STATUS
    path: string
    metadata: StorageItemMetadata | null
  }) => void
  updateRowStatus: (args: { name: string; status: STORAGE_ROW_STATUS; path: string }) => void
  refetch: () => Promise<void>
}

/**
 * Progress and abort callbacks of one `uploadFiles` call. Local to the call, so overlapping
 * uploads each track and cancel only their own files.
 */
type UploadBatch = {
  progresses: UploadProgress[]
  abortCallbacks: (() => void)[]
}

const abortBatch = (batch: UploadBatch) => {
  batch.abortCallbacks.forEach((callback) => callback())
  batch.abortCallbacks = []
}

function showUploadProgressToast(batch: UploadBatch, toastId?: string | number) {
  const totalFiles = batch.progresses.length
  const progress =
    (batch.progresses.reduce((acc, { percentage }) => acc + percentage, 0) / totalFiles) * 100
  const remainingTime = calculateTotalRemainingTime(batch.progresses)

  return toast(
    <SonnerProgress
      progress={progress}
      message={`Uploading ${totalFiles} file${totalFiles > 1 ? 's' : ''}...`}
      progressPrefix={`${remainingTime && !isNaN(remainingTime) && isFinite(remainingTime) && remainingTime !== 0 ? `${formatTime(remainingTime)} remaining – ` : ''}`}
      action={
        toastId && (
          <Button size="tiny" className="ml-6" onClick={() => abortBatch(batch)}>
            Cancel
          </Button>
        )
      }
    />,
    { id: toastId, closeButton: false, position: 'top-right', duration: Infinity }
  )
}

export async function uploadFiles(
  ctx: UploadContext,
  {
    files,
    columnIndex,
    isDrop = false,
    onConflict,
  }: {
    files: FileList | DataTransferItemList
    /** Already resolved: the caller maps `-1` ("the latest column") to an index. */
    columnIndex: number
    isDrop?: boolean
    /**
     * Offered the names an upload would land on, when the bucket's versioning state makes
     * the choice meaningful. Without it — or on a bucket where it isn't offered — the
     * upload falls back to renaming, which is what every caller did before the prompt.
     */
    onConflict?: (conflicts: UploadConflicts) => Promise<UploadConflictResolution>
  }
) {
  const queryClient = getQueryClient()
  const storageConfiguration = queryClient
    .getQueryCache()
    .find({ queryKey: configKeys.storage(ctx.projectRef) })?.state.data as
    | ProjectStorageConfigResponse
    | undefined
  const fileSizeLimit = storageConfiguration?.fileSizeLimit

  const t1 = new Date()

  const autofix = true
  // Read before the awaits below so the destination can be checked for drift
  // afterwards: the user is free to navigate while a drop is being read and prompted on.
  const bucketIdAtStart = ctx.getSelectedBucket().id
  const destinationPath = ctx.getColumnPath(columnIndex) ?? ''

  const canPromptOnConflict =
    onConflict !== undefined && hasVersioningHistory(ctx.getSelectedBucket())
  const archivedNamesRequest = canPromptOnConflict
    ? queryClient
        .fetchQuery({
          ...archivedObjectNamesQueryOptions({
            projectRef: ctx.projectRef,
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
    const projectRef = ctx.projectRef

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
          <InlineLink href={`/project/${projectRef}/storage/settings`}>Storage Settings</InlineLink>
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
          {numberOfFilesRejected > 1 ? <span>s are</span> : <span>{' is'}</span>} <span>0.</span>
        </p>
      </div>
    )

    if (numberOfFilesRejected === filesWithinUploadLimit.length) return
  }

  // If we're uploading a folder which name already exists in the same folder that we're uploading to
  // We sanitize the folder name and let all file uploads through. (This is only via drag drop)
  const topLevelFolders: string[] = (ctx.getColumnItems(destinationPath) ?? [])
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
        const newTopLevelFolder = sanitizeNameForDuplicate(
          ctx.getColumnItems(destinationPath) ?? [],
          {
            name: topLevelFolder as string,
            autofix,
          }
        )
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
  const existingFileNames = (ctx.getColumnItems(destinationPath) ?? [])
    .filter(
      (item) => item.type === STORAGE_ROW_TYPES.FILE && item.status !== STORAGE_ROW_STATUS.EDITING
    )
    .map((item) => item.name)

  const versioningState = getBucketVersioningState(ctx.getSelectedBucket())
  const replaceableNames = getReplaceableFileNames({
    items: ctx.getColumnItems(destinationPath) ?? [],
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
  if (onConflict !== undefined && conflicts.liveNames.length + conflicts.archivedNames.length > 0) {
    const resolution = await onConflict(conflicts)
    if (resolution === 'cancel') return
    shouldReplaceConflicts = resolution === 'replace'
  }

  const currentDestinationPath = ctx.getColumnPath(columnIndex)
  if (
    currentDestinationPath === undefined ||
    currentDestinationPath !== destinationPath ||
    ctx.getSelectedBucket().id !== bucketIdAtStart
  ) {
    toast.error('Upload cancelled: the folder you dropped into is no longer open')
    return
  }

  const conflictingNames = [...conflicts.liveNames, ...conflicts.archivedNames]
  const archivedConflictNames = new Set(conflicts.archivedNames)

  /** Overwritten paths, whose cached preview bytes and version list go stale. */
  const replacedPaths: string[] = []

  const batch: UploadBatch = {
    progresses: new Array(formattedFilesToUpload.length).fill({
      percentage: 0,
      elapsed: 0,
      uploadSpeed: 0,
      remainingBytes: 0,
      remainingTime: 0,
    }),
    abortCallbacks: [],
  }
  const uploadedTopLevelFolders: string[] = []
  const numberOfFilesToUpload = formattedFilesToUpload.length
  let numberOfFilesUploadedSuccess = 0
  let numberOfFilesUploadedFail = 0

  const pathToFile = ctx.getOpenedFolderPath(columnIndex)

  const toastId = showUploadProgressToast(batch)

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
      return sanitizeNameForDuplicate(ctx.getColumnItems(destinationPath) ?? [], {
        name: file.name,
        autofix,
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
      pathToFile.length > 0 ? `${pathToFile}/${formattedFileName}` : (formattedFileName as string)

    if (isWithinFolder) {
      const topLevelFolder = file.path?.split('/')[0] || ''
      if (!uploadedTopLevelFolders.includes(topLevelFolder)) {
        ctx.addTempRow({
          type: STORAGE_ROW_TYPES.FOLDER,
          name: topLevelFolder,
          status: STORAGE_ROW_STATUS.LOADING,
          path: destinationPath,
          metadata,
        })
        uploadedTopLevelFolders.push(topLevelFolder)
      }
    } else if (isReplacingExisting && !isReplacingArchived) {
      replacedPaths.push(formattedPathToFile)
      // The row is already in the column, so a temp row would duplicate it until the refetch.
      ctx.updateRowStatus({
        name: fileName!,
        status: STORAGE_ROW_STATUS.LOADING,
        path: destinationPath,
      })
    } else {
      // An archived row lives in the rendered overlay rather than the column, so it needs
      // a temp row like any new file — which also hides the overlay's copy of it, since
      // the overlay skips names the column already holds.
      if (isReplacingArchived) replacedPaths.push(formattedPathToFile)
      ctx.addTempRow({
        type: STORAGE_ROW_TYPES.FILE,
        name: fileName!,
        status: STORAGE_ROW_STATUS.LOADING,
        path: destinationPath,
        metadata,
      })
    }

    let startingBytes = 0
    const bucketName = ctx.getSelectedBucket().name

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
          endpoint: ctx.resumableUploadUrl,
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
              const { apiKey } = await getOrRefreshTemporaryApiKey(ctx.projectRef)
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
                      description: `Allowed MIME types: ${ctx.getSelectedBucket().allowed_mime_types?.join(', ')}`,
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

            batch.progresses[index] = {
              percentage,
              elapsed,
              uploadSpeed,
              remainingBytes,
              remainingTime,
            }
            showUploadProgressToast(batch, toastId)
          },
          onSuccess() {
            numberOfFilesUploadedSuccess += 1
            resolve()
          },
        })

        batch.abortCallbacks.push(() => {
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
      showUploadProgressToast(batch, toastId)
    }, Promise.resolve())

    if (numberOfFilesUploadedSuccess > 0) {
      await deleteBucketObject({
        projectRef: ctx.projectRef,
        bucketId: ctx.getSelectedBucket().id,
        paths: [`${pathToFile}/${EMPTY_FOLDER_PLACEHOLDER_FILE_NAME}`],
      })
    }

    await ctx.refetch()

    // The preview URL is cached against the path for a week, so without this the panel
    // keeps rendering the bytes from before the replace, and the version list stays short.
    await Promise.all(
      replacedPaths.flatMap((path) => [
        queryClient.invalidateQueries({
          queryKey: storageKeys.objectVersions(ctx.projectRef, ctx.getSelectedBucket().id, path),
        }),
        queryClient.invalidateQueries({
          queryKey: storageKeys.fileUrl({
            projectRef: ctx.projectRef,
            isBucketPublic: ctx.getSelectedBucket().public,
            bucketId: ctx.getSelectedBucket().id,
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
}

/**
 * Overwrites an object in place, which on a versioned bucket is what creates a new
 * version. Not `uploadFiles`: that renames rather than overwrites on a name clash.
 */
export async function replaceFile(
  ctx: UploadContext,
  { file, item }: { file: File; item: StorageItemWithColumn }
) {
  const folderPath = ctx.getOpenedFolderPath(item.columnIndex)
  const path = folderPath.length > 0 ? `${folderPath}/${item.name}` : item.name
  // Mirrors the action label the user clicked, which follows the bucket rather than
  // whether this particular write happens to retain a version.
  const copy = isVersioningActive(ctx.getSelectedBucket())
    ? {
        loading: `Uploading a new version of ${item.name}...`,
        success: `Uploaded a new version of ${item.name}`,
      }
    : { loading: `Replacing ${item.name}...`, success: `Replaced ${item.name}` }
  const toastId = toast.loading(copy.loading)

  // Captured once: the column may be navigated away from while the upload runs.
  const columnPath = ctx.getColumnPath(item.columnIndex)
  const setRowStatus = (status: STORAGE_ROW_STATUS) => {
    if (columnPath !== undefined) ctx.updateRowStatus({ name: item.name, status, path: columnPath })
  }

  setRowStatus(STORAGE_ROW_STATUS.LOADING)

  try {
    await new Promise<void>((resolve, reject) => {
      const upload = new tus.Upload(file, {
        endpoint: ctx.resumableUploadUrl,
        retryDelays: [0, 200, 500, 1500, 3000, 5000],
        // Without upsert the write is rejected as a conflict: the path exists.
        headers: { 'x-source': 'supabase-dashboard', 'x-upsert': 'true' },
        uploadDataDuringCreation: true,
        removeFingerprintOnSuccess: true,
        metadata: {
          bucketName: ctx.getSelectedBucket().name,
          objectName: path,
          contentType: file.type || 'application/octet-stream',
          cacheControl: '3600',
        },
        onBeforeRequest: async (req) => {
          const { apiKey } = await getOrRefreshTemporaryApiKey(ctx.projectRef)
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
    await ctx.refetch()
    await Promise.all([
      getQueryClient().invalidateQueries({
        queryKey: storageKeys.objectVersions(ctx.projectRef, ctx.getSelectedBucket().id, path),
      }),
      // The preview URL is cached for a week against the path, so without this the
      // panel keeps rendering the bytes from before the replace.
      getQueryClient().invalidateQueries({
        queryKey: storageKeys.fileUrl({
          projectRef: ctx.projectRef,
          isBucketPublic: ctx.getSelectedBucket().public,
          bucketId: ctx.getSelectedBucket().id,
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
      allowedMimeTypes: ctx.getSelectedBucket().allowed_mime_types,
    })
    toast.error(`Failed to upload a new version of ${item.name}: ${reason}`, { id: toastId })
    setRowStatus(STORAGE_ROW_STATUS.READY)
  }
}
