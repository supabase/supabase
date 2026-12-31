import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useDropzone, type FileError, type FileRejection } from 'react-dropzone'

import { createClient } from '@/registry/default/clients/nextjs/lib/supabase/client'

const supabase = createClient()

interface FileWithPreview extends File {
  preview?: string
  errors: readonly FileError[]
}

type UseSupabaseUploadOptions = {
  /**
   * Name of bucket to upload files to in your Supabase project
   */
  bucketName: string
  /**
   * Folder to upload files to in the specified bucket within your Supabase project.
   *
   * Defaults to uploading files to the root of the bucket
   *
   * e.g If specified path is `test`, your file will be uploaded as `test/file_name`
   */
  path?: string
  /**
   * Allowed MIME types for each file upload (e.g `image/png`, `text/html`, etc). Wildcards are also supported (e.g `image/*`).
   *
   * Defaults to allowing uploading of all MIME types.
   */
  allowedMimeTypes?: string[]
  /**
   * Maximum upload size of each file allowed in bytes. (e.g 1000 bytes = 1 KB)
   */
  maxFileSize?: number
  /**
   * Maximum number of files allowed per upload.
   */
  maxFiles?: number
  /**
   * The number of seconds the asset is cached in the browser and in the Supabase CDN.
   *
   * This is set in the Cache-Control: max-age=<seconds> header. Defaults to 3600 seconds.
   */
  cacheControl?: number
  /**
   * When set to true, the file is overwritten if it exists.
   *
   * When set to false, an error is thrown if the object already exists. Defaults to `false`
   */
  upsert?: boolean
}

type UploadResult = { file: File; error?: string }

type UseSupabaseUploadReturn = ReturnType<typeof useSupabaseUpload>

const useSupabaseUpload = (options: UseSupabaseUploadOptions) => {
  const {
    bucketName,
    path = '',
    allowedMimeTypes = [],
    maxFileSize = Number.POSITIVE_INFINITY,
    maxFiles = 1,
    cacheControl = 3600,
    upsert = false,
  } = options

  const [files, setFiles] = useState<FileWithPreview[]>([])
  const [loading, setLoading] = useState<boolean>(false)
  const [errors, setErrors] = useState<{ name: string; message: string }[]>([])
  const uploadId = useRef(0)
  // Clearing a batch resets the UI but does not cancel its Storage writes.
  const inFlight = useRef(new Map<string, Promise<UploadResult>>())
  const batch = useRef(new Map<string, Promise<UploadResult>>())
  const [completed, setCompleted] = useState<{
    bucketName: string
    path: string
    files: Map<string, File>
  }>()
  // A new File can replace an earlier selection at the same object path.
  const uploaded =
    completed?.bucketName === bucketName && completed.path === path ? completed.files : undefined
  // A single drop can contain distinct files targeting the same Storage object.
  const selection = useMemo(() => {
    const byName = new Map<string, File | null>()
    for (const file of files) {
      byName.set(file.name, byName.has(file.name) ? null : file)
    }
    return byName
  }, [files])
  const successes = useMemo(
    () =>
      Array.from(selection).flatMap(([name, file]) =>
        file && uploaded?.get(name) === file ? [name] : []
      ),
    [selection, uploaded]
  )
  const isSuccess = files.length > 0 && errors.length === 0 && successes.length === files.length

  const onDrop = useCallback(
    (acceptedFiles: File[], fileRejections: FileRejection[]) => {
      const validFiles = acceptedFiles
        .filter((file) => !files.find((x) => x.name === file.name))
        .map((file) => {
          ;(file as FileWithPreview).preview = URL.createObjectURL(file)
          ;(file as FileWithPreview).errors = []
          return file as FileWithPreview
        })

      const invalidFiles = fileRejections.map(({ file, errors }) => {
        ;(file as FileWithPreview).preview = URL.createObjectURL(file)
        ;(file as FileWithPreview).errors = errors
        return file as FileWithPreview
      })

      const newFiles = [...files, ...validFiles, ...invalidFiles]

      setFiles(newFiles)
    },
    [files, setFiles]
  )

  const dropzoneProps = useDropzone({
    onDrop,
    noClick: true,
    accept: allowedMimeTypes.reduce((acc, type) => ({ ...acc, [type]: [] }), {}),
    maxSize: maxFileSize,
    maxFiles: maxFiles,
    multiple: maxFiles !== 1,
  })

  const onUpload = useCallback(async () => {
    const id = ++uploadId.current
    setLoading(true)

    const upload = async (file: File, objectPath: string) => {
      try {
        const { error } = await supabase.storage.from(bucketName).upload(objectPath, file, {
          cacheControl: cacheControl.toString(),
          upsert,
        })
        return { file, error: error?.message }
      } catch {
        return { file, error: 'Upload interrupted. Check the destination before retrying.' }
      }
    }

    const responseErrors: { name: string; message: string }[] = []
    for (const [name, file] of selection) {
      if (!file) {
        responseErrors.push({
          name,
          message: 'Multiple files have the same name. Rename them and select them again.',
        })
      } else if (uploaded?.get(name) !== file && !batch.current.has(name)) {
        const objectPath = path ? `${path}/${name}` : name
        const key = JSON.stringify([bucketName, objectPath])
        let write = inFlight.current.get(key)
        if (!write) {
          write = upload(file, objectPath).finally(() => inFlight.current.delete(key))
          inFlight.current.set(key, write)
        }
        batch.current.set(name, write)
      }
    }

    // Overlapping calls share pending writes, including files added by the latest call.
    const responses = await Promise.all(batch.current.values())
    if (id !== uploadId.current) return
    batch.current.clear()

    const successful = new Map(uploaded)
    for (const { file, error } of responses) {
      if (error === undefined) {
        successful.set(file.name, file)
      }

      const selected = selection.get(file.name)
      if (!selected || successful.get(file.name) === selected) continue
      responseErrors.push({
        name: file.name,
        message:
          selected === file && error !== undefined
            ? error
            : 'Another file with this name was uploading. Check the destination before retrying.',
      })
    }
    setErrors(responseErrors)
    setCompleted({ bucketName, path, files: successful })
    setLoading(false)
  }, [selection, path, bucketName, uploaded, cacheControl, upsert])

  const isEmpty = files.length === 0
  useEffect(() => {
    uploadId.current++
    batch.current.clear()
    setLoading(false)
    setErrors([])
    setCompleted(undefined)
  }, [bucketName, path, isEmpty])

  useEffect(() => {
    // If the number of files doesn't exceed the maxFiles parameter, remove the error 'Too many files' from each file
    if (files.length <= maxFiles) {
      let changed = false
      const newFiles = files.map((file) => {
        if (file.errors.some((e) => e.code === 'too-many-files')) {
          file.errors = file.errors.filter((e) => e.code !== 'too-many-files')
          changed = true
        }
        return file
      })
      if (changed) {
        setFiles(newFiles)
      }
    }
  }, [files.length, setFiles, maxFiles])

  return {
    files,
    setFiles,
    successes,
    isSuccess,
    loading,
    errors,
    setErrors,
    onUpload,
    maxFileSize: maxFileSize,
    maxFiles: maxFiles,
    allowedMimeTypes,
    ...dropzoneProps,
  }
}

export { useSupabaseUpload, type UseSupabaseUploadOptions, type UseSupabaseUploadReturn }
