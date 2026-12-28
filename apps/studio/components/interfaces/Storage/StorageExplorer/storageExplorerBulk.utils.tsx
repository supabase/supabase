import { BlobReader, BlobWriter, ZipWriter } from '@zip.js/zip.js'
import { chunk, isObject } from 'lodash'
import { toast } from 'sonner'
import { SONNER_DEFAULT_DURATION, SonnerProgress } from 'ui'

import type {
  OpenedFolder,
  StorageItemWithColumn,
  StorageObjectV2Object,
} from '@/components/interfaces/Storage/Storage.types'
import {
  EMPTY_FOLDER_PLACEHOLDER_FILE_NAME,
  getListV2EntryName,
} from '@/components/interfaces/Storage/StorageExplorer/StorageExplorer.utils'
import { fetchFileUrl } from '@/components/interfaces/Storage/StorageExplorer/useFetchFileUrlQuery'
import { signBucketObjects } from '@/data/storage/bucket-object-sign-mutation'
import { listBucketObjectsV2, toListV2Prefix } from '@/data/storage/bucket-objects-list-mutation'
import type { Bucket } from '@/data/storage/buckets-query'
import { moveStorageObject } from '@/data/storage/object-move-mutation'
import type { StudioError } from '@/lib/errors/studio-errors'
import { createProjectSupabaseClient } from '@/lib/project-supabase-client'

// The list endpoint's documented default; its confirmed hard limit is unknown
const LIST_ALL_PAGE_SIZE = 1000
const DEFAULT_RETRY_SECONDS = 5
const RATE_LIMIT_RETRY_SECONDS = 60

type BucketRef = Pick<Bucket, 'id' | 'public'>

/**
 * Recursively returns a list of items along every directory within the specified base folder
 * Each item has an extra property 'prefix' which has the prefix that leads to the item
 * Used specifically for any operation that deals with every file along the folder
 * e.g Delete folder, rename folder
 */
export const getAllItemsAlongFolder = async ({
  projectRef,
  bucketId,
  folderPath,
}: {
  projectRef: string
  bucketId: string
  folderPath: string
}): Promise<(StorageObjectV2Object & { prefix: string })[]> => {
  const items: (StorageObjectV2Object & { prefix: string })[] = []

  let hasError = false

  const folderPrefix = toListV2Prefix(folderPath)
  const objects: StorageObjectV2Object[] = []
  const subfolders: { name: string }[] = []
  let cursor: string | undefined

  do {
    try {
      // No sortBy: order doesn't matter for a full walk, and a stored last-accessed
      // preference would otherwise make v2 reject the request outright.
      const page = await listBucketObjectsV2({
        projectRef,
        bucketId,
        prefix: folderPrefix,
        cursor,
        options: { limit: LIST_ALL_PAGE_SIZE },
      })
      objects.push(...page.objects)
      subfolders.push(...page.folders)
      // Delete and rename act on this list, so a partial one must not pass for the whole folder
      if (page.hasNext && (!page.nextCursor || page.nextCursor === cursor)) {
        hasError = true
        break
      }
      cursor = page.hasNext ? page.nextCursor : undefined
    } catch (e) {
      hasError = true
      break
    }
  } while (cursor)

  if (hasError) {
    throw new Error('Failed to retrieve all files within folder')
  }

  objects.forEach((item) =>
    items.push({ ...item, name: getListV2EntryName(item.name), prefix: folderPath })
  )

  const subFolderContents = await Promise.all(
    subfolders.map((folder) =>
      getAllItemsAlongFolder({
        projectRef,
        bucketId,
        folderPath: `${folderPath}/${getListV2EntryName(folder.name)}`,
      })
    )
  )
  subFolderContents.map((subfolderContent) => {
    subfolderContent.map((item) => items.push(item))
  })

  return items
}

/**
 * Check parent folder if its empty, if yes, reinstate .emptyFolderPlaceholder. Used when deleting folder or deleting files
 */
export const validateParentFolderEmpty = async ({
  projectRef,
  bucket,
  clientEndpoint,
  parentFolderPrefix,
}: {
  projectRef: string
  bucket: Pick<Bucket, 'id' | 'name'>
  clientEndpoint: string
  parentFolderPrefix: string
}) => {
  try {
    const page = await listBucketObjectsV2({
      projectRef,
      bucketId: bucket.id,
      prefix: toListV2Prefix(parentFolderPrefix),
      options: { limit: 1 },
    })

    if (page.folders.length === 0 && page.objects.length === 0) {
      const prefixToPlaceholder = `${parentFolderPrefix}/${EMPTY_FOLDER_PLACEHOLDER_FILE_NAME}`
      const client = await createProjectSupabaseClient(projectRef, clientEndpoint)
      await client.storage
        .from(bucket.name)
        .upload(prefixToPlaceholder, new File([], EMPTY_FOLDER_PLACEHOLDER_FILE_NAME))
    }
  } catch (error) {}
}

export const downloadFolder = async ({
  projectRef,
  bucket,
  clientEndpoint,
  folderName,
  folderPath,
}: {
  projectRef: string
  bucket: BucketRef
  clientEndpoint: string
  folderName: string
  folderPath: string
}) => {
  let progress = 0
  const toastId = toast.loading('Retrieving files from folder...')

  try {
    const files = await getAllItemsAlongFolder({ projectRef, bucketId: bucket.id, folderPath })

    toast(
      <SonnerProgress
        progress={0}
        message={`Downloading ${files.length} file${files.length > 1 ? 's' : ''}...`}
      />,
      { id: toastId, closeButton: false, position: 'top-right' }
    )

    // Pre-fetch all URLs in a single batch to avoid N management API calls
    const filePaths = files.map((file) => `${file.prefix}/${file.name}`)
    const urlByPath = new Map<string, string>()

    if (bucket.public) {
      for (const filePath of filePaths) {
        urlByPath.set(
          filePath,
          `${clientEndpoint}/storage/v1/object/public/${bucket.id}/${filePath}`
        )
      }
    } else {
      const signedUrls = await signBucketObjects({
        projectRef,
        bucketId: bucket.id,
        paths: filePaths,
        expiresIn: 60 * 60, // 1 hour — enough for large folder downloads
      })
      for (const item of signedUrls) {
        if (item.path && item.signedUrl) {
          urlByPath.set(item.path, item.signedUrl)
        }
      }
    }

    const promises = files.map((file) => {
      const fileMimeType = (file.metadata?.mimetype as string) ?? null
      const filePath = `${file.prefix}/${file.name}`
      return () => {
        return new Promise<
          | {
              name: string
              prefix: string
              blob: Blob
            }
          | boolean
        >(async (resolve) => {
          try {
            const url = urlByPath.get(filePath)
            if (!url) throw new Error(`Failed to retrieve file ${filePath}`)

            const response = await fetch(url)
            if (!response.ok) throw new Error(`Failed to retrieve file ${filePath}`)
            const data = await response.blob()

            progress = progress + 1 / files.length

            resolve({
              name: file.name,
              prefix: file.prefix,
              blob: new Blob([data], { type: fileMimeType ?? data.type }),
            })
          } catch (error) {
            console.error('Failed to download file', filePath)
            resolve(false)
          }
        })
      }
    })

    const batchedPromises = chunk(promises, 10)
    const downloadedFiles = await batchedPromises.reduce(
      async (previousPromise, nextBatch) => {
        const previousResults = await previousPromise
        const batchResults = await Promise.allSettled(nextBatch.map((batch) => batch()))
        toast(
          <SonnerProgress
            progress={progress * 100}
            message={`Downloading ${files.length} file${files.length > 1 ? 's' : ''}...`}
          />,
          { id: toastId, closeButton: false, position: 'top-right' }
        )
        return previousResults.concat(batchResults.map((x: any) => x.value).filter(Boolean))
      },
      Promise.resolve<
        {
          name: string
          prefix: string
          blob: Blob
        }[]
      >([])
    )

    const zipFileWriter = new BlobWriter('application/zip')
    const zipWriter = new ZipWriter(zipFileWriter, { bufferedWrite: true })

    if (downloadedFiles.length === 0) {
      toast.error(`Failed to download files from "${folderName}"`, {
        id: toastId,
        closeButton: true,
        duration: SONNER_DEFAULT_DURATION,
      })
    }

    downloadedFiles.forEach((file) => {
      if (file.blob) zipWriter.add(`${file.prefix}/${file.name}`, new BlobReader(file.blob))
    })

    const blobURL = URL.createObjectURL(await zipWriter.close())
    const link = document.createElement('a')
    link.href = blobURL
    link.setAttribute('download', `${folderName}.zip`)
    document.body.appendChild(link)
    link.click()
    link.parentNode?.removeChild(link)

    toast.success(
      downloadedFiles.length === files.length
        ? `Successfully downloaded folder "${folderName}"`
        : `Downloaded folder "${folderName}". However, ${
            files.length - downloadedFiles.length
          } files did not download successfully.`,
      { id: toastId, closeButton: true, duration: SONNER_DEFAULT_DURATION }
    )
  } catch (error: any) {
    toast.error(`Failed to download folder: ${error.message}`, {
      id: toastId,
      closeButton: true,
      duration: SONNER_DEFAULT_DURATION,
    })
  }
}

export const downloadFile = async ({
  projectRef,
  bucket,
  file,
  showToast = true,
}: {
  projectRef: string
  bucket: BucketRef
  file: StorageItemWithColumn
  showToast?: boolean
}) => {
  if (!file.path) {
    toast.error('Failed to download: Unable to find path to file')
    return false
  }

  const fileName: string = file.name
  const fileMimeType = file?.metadata?.mimetype ?? undefined

  const toastId = showToast ? toast.loading(`Retrieving ${fileName}...`) : undefined

  try {
    const url = await fetchFileUrl(file.path, projectRef, bucket.id, bucket.public)
    const response = await fetch(url)
    if (!response.ok) throw new Error(`Failed to retrieve file ${file.path}`)
    const data = await response.blob()

    const newBlob = new Blob([data], { type: fileMimeType ?? data.type })
    const blobUrl = window.URL.createObjectURL(newBlob)
    const link = document.createElement('a')
    link.href = blobUrl
    link.setAttribute('download', `${fileName}`)
    document.body.appendChild(link)
    link.click()
    link.parentNode?.removeChild(link)
    window.URL.revokeObjectURL(blobUrl)

    if (toastId) {
      toast.success(`Downloading ${fileName}`, {
        id: toastId,
        closeButton: true,
        duration: SONNER_DEFAULT_DURATION,
      })
    }
    return true
  } catch (err) {
    if (toastId) {
      toast.error(`Failed to download ${fileName}`, {
        id: toastId,
        closeButton: true,
        duration: SONNER_DEFAULT_DURATION,
      })
    }
    return false
  }
}

export const downloadFileAsBlob = async ({
  projectRef,
  bucket,
  file,
}: {
  projectRef: string
  bucket: BucketRef
  file: StorageItemWithColumn
}) => {
  if (!file.path) return false

  try {
    const url = await fetchFileUrl(file.path, projectRef, bucket.id, bucket.public)
    const response = await fetch(url)
    if (!response.ok) throw new Error(`Failed to retrieve file ${file.path}`)
    const data = await response.blob()

    const fileMimeType = file?.metadata?.mimetype ?? undefined
    return { name: file.name, blob: new Blob([data], { type: fileMimeType ?? data.type }) }
  } catch (err) {
    console.error('Failed to download file', file.path)
    return false
  }
}

export const downloadSelectedFiles = async ({
  projectRef,
  bucket,
  files,
  openedFolders,
}: {
  projectRef: string
  bucket: BucketRef
  files: StorageItemWithColumn[]
  openedFolders: readonly OpenedFolder[]
}) => {
  const lowestColumnIndex = Math.min(...files.map((file) => file.columnIndex))

  const formattedFilesWithPrefix = files.map((file) => {
    const { name, columnIndex } = file
    const pathToFile = openedFolders
      .slice(lowestColumnIndex, columnIndex)
      .map((folder) => folder.name)
      .join('/')
    const formattedPathToFile = pathToFile.length > 0 ? `${pathToFile}/${name}` : name
    return { ...file, formattedPathToFile }
  })

  let progress = 0
  const toastId = toast.loading(`Downloading ${files.length} file${files.length > 1 ? 's' : ''}...`)

  const promises = formattedFilesWithPrefix.map((file) => {
    return () => {
      return new Promise<{ name: string; blob: Blob } | boolean>(async (resolve) => {
        const data = await downloadFileAsBlob({ projectRef, bucket, file })
        progress = progress + 1 / formattedFilesWithPrefix.length
        if (isObject(data)) {
          resolve({ ...data, name: file.formattedPathToFile })
        }
        resolve(false)
      })
    }
  })

  // Increase batch size to 50 since Storage API doesn't throttle like Management API
  const batchedPromises = chunk(promises, 50)
  const downloadedFiles = await batchedPromises.reduce(async (previousPromise, nextBatch) => {
    const previousResults = await previousPromise
    const batchResults = await Promise.allSettled(nextBatch.map((batch) => batch()))
    toast(
      <SonnerProgress
        progress={progress * 100}
        message={`Downloading ${files.length} file${files.length > 1 ? 's' : ''}...`}
      />,
      { id: toastId, closeButton: false, position: 'top-right' }
    )
    return previousResults.concat(batchResults.map((x: any) => x.value).filter(Boolean))
  }, Promise.resolve<{ name: string; blob: Blob }[]>([]))

  const zipFileWriter = new BlobWriter('application/zip')
  const zipWriter = new ZipWriter(zipFileWriter, { bufferedWrite: true })
  downloadedFiles.forEach((file) => {
    zipWriter.add(file.name, new BlobReader(file.blob))
  })

  const blobURL = URL.createObjectURL(await zipWriter.close())
  const link = document.createElement('a')
  link.href = blobURL
  link.setAttribute('download', `supabase-files.zip`)
  document.body.appendChild(link)
  link.click()
  link.parentNode?.removeChild(link)

  toast.success(`Successfully downloaded ${downloadedFiles.length} files`, {
    id: toastId,
    closeButton: true,
    duration: SONNER_DEFAULT_DURATION,
  })
}

/**
 * Moves each object, retrying a failed move up to 3 attempts and reporting progress on `toastId`.
 * Resolves with the number of objects that still failed after the last attempt.
 */
export const moveObjectsWithRetry = async ({
  projectRef,
  bucketId,
  moves,
  toastId,
  message,
}: {
  projectRef: string
  bucketId: string
  moves: { from: string; to: string }[]
  toastId: string | number
  message: string
}) => {
  let progress = 0
  let failedFiles = 0
  let retrySeconds = DEFAULT_RETRY_SECONDS

  for (const { from, to } of moves) {
    let success = false
    let isRateLimited = false

    for (let attempt = 0; attempt < 3 && !success; attempt++) {
      try {
        if (attempt > 0) {
          await new Promise<void>((resolve) => {
            let seconds = retrySeconds
            const interval = setInterval(() => {
              toast(
                <SonnerProgress
                  progress={Math.min(progress * 100, 100)}
                  message={message}
                  description={`${isRateLimited ? 'API rate limited' : 'Error moving file'} - retrying in ${seconds} seconds (${attempt}/3)`}
                />,
                { id: toastId, closeButton: false, position: 'top-right', duration: Infinity }
              )

              seconds--
              if (seconds <= 0) {
                clearInterval(interval)
                resolve()
              }
            }, 1000)
          })
        }

        await moveStorageObject({ projectRef, bucketId, from, to })
        success = true
      } catch (error) {
        if ((error as StudioError).code === 429) {
          isRateLimited = true
          retrySeconds = RATE_LIMIT_RETRY_SECONDS
        } else {
          isRateLimited = false
          retrySeconds = DEFAULT_RETRY_SECONDS
        }

        if (attempt === 2) failedFiles += 1
      }
    }

    progress += 1 / moves.length
    toast(<SonnerProgress progress={Math.min(progress * 100, 100)} message={message} />, {
      id: toastId,
      closeButton: false,
      position: 'top-right',
      duration: Infinity,
    })
  }

  return { failedFiles }
}
