import { createHash, randomBytes } from 'node:crypto'
import { crc32, deflateSync } from 'node:zlib'
import { S3Client, S3ServiceException } from '@aws-sdk/client-s3'
import type { SupabaseClient } from '@supabase/supabase-js'

import { apiKeyHeaders, gatewayFetch, secretClient, type GatewayResponse } from './clients.ts'
import { composeOrThrow } from './docker.ts'
import { baseUrl, keys, redact, s3Protocol } from './env.ts'
import { onCleanup, uniqueName } from './names.ts'
import { waitFor } from './ready.ts'

export const MIB = 1024 * 1024

/** The SHA-256 of some bytes, as hex. Two objects are compared by it, never byte by byte. */
export function sha256(bytes: Uint8Array): string {
  return createHash('sha256').update(bytes).digest('hex')
}

/** A short text as the bytes of a file. */
export function textBytes(content: string): Uint8Array<ArrayBuffer> {
  return new TextEncoder().encode(content)
}

/** Random bytes: content that no compression or deduplication on the way can shorten. */
export function randomPayload(size: number): Uint8Array<ArrayBuffer> {
  return new Uint8Array(randomBytes(size))
}

function pngChunk(type: string, data: Buffer): Buffer {
  const body = Buffer.concat([Buffer.from(type, 'latin1'), data])
  const length = Buffer.alloc(4)
  length.writeUInt32BE(data.length)
  const checksum = Buffer.alloc(4)
  checksum.writeUInt32BE(crc32(body))
  return Buffer.concat([length, body, checksum])
}

/**
 * A valid PNG in one shade of gray, built here so that the test data needs no
 * binary file. 8-bit grayscale, not interlaced.
 */
export function grayPng(width: number, height: number, shade = 128): Uint8Array<ArrayBuffer> {
  const header = Buffer.alloc(13)
  header.writeUInt32BE(width, 0)
  header.writeUInt32BE(height, 4)
  header[8] = 8 // bits per sample
  // Bytes 9 to 12 stay 0: grayscale, and the only compression, filter and interlace methods.
  // Every row starts with its filter type, 0, and has one byte per pixel.
  const row = Buffer.concat([Buffer.from([0]), Buffer.alloc(width, shade)])
  const pixels = Buffer.concat(Array.from({ length: height }, () => row))
  const signature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])
  return new Uint8Array(
    Buffer.concat([
      signature,
      pngChunk('IHDR', header),
      pngChunk('IDAT', deflateSync(pixels)),
      pngChunk('IEND', Buffer.alloc(0)),
    ])
  )
}

// Storage answers most refusals with HTTP 400 and puts its own status into
// the body. storage-js passes both on.
interface StorageFailure {
  message: string
  status?: number
  statusCode?: string
}

/**
 * The status of a failed call of storage-js: the one Storage put into the
 * body, or the HTTP status when the answer had none.
 */
export function storageStatus(error: StorageFailure): number {
  return Number(error.statusCode ?? error.status)
}

/** The status a call of storage-js was refused with, or `null` when it was not refused. */
export function refusal(result: { error: StorageFailure | null }): number | null {
  return result.error === null ? null : storageStatus(result.error)
}

const describeFailure = (error: StorageFailure) =>
  `${storageStatus(error)} ${redact(error.message).slice(0, 200)}`

export interface BucketOptions {
  public?: boolean
  fileSizeLimit?: number
  allowedMimeTypes?: string[]
}

/** Empties a bucket and deletes it. A bucket that does not exist is fine. */
export async function removeBucket(name: string): Promise<void> {
  const storage = secretClient().storage
  const emptied = await storage.emptyBucket(name)
  if (emptied.error) {
    if (storageStatus(emptied.error) === 404) return
    throw new Error(`Could not empty the bucket: ${describeFailure(emptied.error)}`)
  }
  // A Storage that is set up with a job queue empties a bucket in the
  // background, and answers 409 for the delete until that is done.
  await waitFor(
    `the bucket ${name} to be empty`,
    async () => {
      const deleted = await storage.deleteBucket(name)
      if (deleted.error === null || storageStatus(deleted.error) === 404) return true
      if (storageStatus(deleted.error) === 409) return undefined
      throw new Error(`Could not delete the bucket: ${describeFailure(deleted.error)}`)
    },
    { timeoutMs: 10_000, intervalMs: 500 }
  )
}

/**
 * Docker tier, file backend: the files of a bucket in the data directory of the
 * Storage container. Storage keeps one directory per bucket there.
 */
export async function filesOnDisk(bucket: string): Promise<string[]> {
  const find = 'find "${FILE_STORAGE_BACKEND_PATH:-/var/lib/storage}" -type f -path "*/$1/*"'
  const output = await composeOrThrow(['exec', '-T', 'storage', 'sh', '-c', find, 'sh', bucket])
  return output.split('\n').filter(Boolean)
}

// On the file backend a resumable upload keeps a small record of itself next
// to the file: its length and its metadata, as JSON.
export const isUploadMetadata = (file: string) => file.endsWith('.json')

/** Registers the removal of a bucket and what is in it for the end of the test file. */
export function removeBucketOnCleanup(name: string): void {
  onCleanup(`bucket ${name}`, () => removeBucket(name))
}

/**
 * Creates a bucket with a name of its own, private unless asked otherwise, and
 * removes it with its objects when the test file ends.
 */
export async function createBucket(label: string, options: BucketOptions = {}): Promise<string> {
  const name = uniqueName(label)
  removeBucketOnCleanup(name)
  const { error } = await secretClient().storage.createBucket(name, {
    public: options.public ?? false,
    fileSizeLimit: options.fileSizeLimit,
    allowedMimeTypes: options.allowedMimeTypes,
  })
  if (error) throw new Error(`Could not create a bucket: ${describeFailure(error)}`)
  return name
}

/** The bytes of an object, read through the REST API as the given client. */
export async function download(
  client: SupabaseClient,
  bucket: string,
  path: string
): Promise<Uint8Array> {
  const { data, error } = await client.storage.from(bucket).download(path)
  if (error) throw new Error(`Could not download ${path}: ${describeFailure(error)}`)
  return new Uint8Array(await data.arrayBuffer())
}

export interface S3Credentials {
  accessKeyId: string
  secretAccessKey: string
}

/** An S3 call that Storage answered with an error. */
export class S3Refused extends Error {
  readonly command: string
  readonly status: number
  /** The error code of the answer, such as `AccessDenied`. */
  readonly code: string

  constructor(command: string, status: number, code: string) {
    super(`S3 ${command} was refused with ${status} ${code}`)
    this.command = command
    this.status = status
    this.code = code
  }
}

/**
 * An S3 client for Storage's S3 protocol endpoint, with the credentials from
 * the stack's `.env` unless others are given. Buckets are addressed in the
 * path, because the endpoint has one hostname. A failed request is not sent
 * again, so a test sees the first answer.
 *
 * A call that is refused throws `S3Refused`, which names the command, the
 * status and the error code and carries nothing of the request or the
 * response. Call `destroy()` when done.
 */
export function s3Client(credentials?: S3Credentials): S3Client {
  const client = new S3Client({
    endpoint: `${baseUrl}/storage/v1/s3`,
    region: s3Protocol.region,
    forcePathStyle: true,
    credentials: credentials ?? {
      accessKeyId: s3Protocol.accessKeyId,
      secretAccessKey: s3Protocol.secretAccessKey,
    },
    maxAttempts: 1,
  })
  client.middlewareStack.add(
    (next, context) => async (args) => {
      try {
        return await next(args)
      } catch (error) {
        const command = String(context.commandName ?? 'request')
        if (error instanceof S3ServiceException) {
          throw new S3Refused(command, error.$metadata.httpStatusCode ?? 0, error.name)
        }
        throw new Error(`S3 ${command} failed: ${redact(String(error)).slice(0, 200)}`)
      }
    },
    { step: 'initialize', priority: 'high', name: 'shortErrors' }
  )
  return client
}

export interface S3Outcome {
  status: number
  /** The error code of a refused call, such as `AccessDenied`. `null` for a call that succeeded. */
  code: string | null
}

/** How an S3 call ended, as data: for a call that is expected to be refused. */
export async function s3Outcome(
  call: Promise<{ $metadata: { httpStatusCode?: number } }>
): Promise<S3Outcome> {
  try {
    const output = await call
    return { status: output.$metadata.httpStatusCode ?? 0, code: null }
  } catch (error) {
    if (error instanceof S3Refused) return { status: error.status, code: error.code }
    throw error
  }
}

/** The bytes of an S3 `GetObject` answer. */
export async function s3Bytes(output: {
  Body?: { transformToByteArray(): Promise<Uint8Array> }
}): Promise<Uint8Array> {
  if (output.Body === undefined) throw new Error('The S3 answer has no body')
  return output.Body.transformToByteArray()
}

// The protocol for resumable uploads, tus 1.0.0: an upload is opened with its
// length, then filled with PATCH requests that each say where their bytes go.
const TUS_ENDPOINT = '/storage/v1/upload/resumable'
const TUS_VERSION = { 'Tus-Resumable': '1.0.0' }

type RequestHeaders = Record<string, string>
const secretKey = (): RequestHeaders => apiKeyHeaders(keys.secret)
const base64 = (text: string) => Buffer.from(text).toString('base64')

export interface TusTarget {
  bucket: string
  path: string
  /** The length of the whole upload in bytes. */
  size: number
  contentType?: string
}

/** Opens a resumable upload. A 201 names the upload in its `Location`. */
export function tusCreate(
  target: TusTarget,
  headers: RequestHeaders = secretKey()
): Promise<GatewayResponse> {
  const metadata = {
    bucketName: target.bucket,
    objectName: target.path,
    contentType: target.contentType ?? 'application/octet-stream',
  }
  return gatewayFetch(TUS_ENDPOINT, {
    method: 'POST',
    headers: {
      ...headers,
      ...TUS_VERSION,
      'Upload-Length': String(target.size),
      'Upload-Metadata': Object.entries(metadata)
        .map(([name, value]) => `${name} ${base64(value)}`)
        .join(','),
      'x-upsert': 'true',
    },
  })
}

/** The path of an opened upload on the stack, taken from the `Location` of `tusCreate`. */
export function tusUploadPath(created: GatewayResponse): string {
  const location = created.headers.get('location') ?? ''
  const start = location.indexOf(`${TUS_ENDPOINT}/`)
  if (start < 0) {
    throw new Error(`Opening a resumable upload answered ${created.status} and named no upload`)
  }
  return location.slice(start)
}

/** Sends the bytes that belong at `offset`. A 204 carries the new offset in `Upload-Offset`. */
export function tusPatch(
  uploadPath: string,
  offset: number,
  chunk: Uint8Array<ArrayBuffer>,
  headers: RequestHeaders = secretKey()
): Promise<GatewayResponse> {
  return gatewayFetch(uploadPath, {
    method: 'PATCH',
    headers: {
      ...headers,
      ...TUS_VERSION,
      'Upload-Offset': String(offset),
      'Content-Type': 'application/offset+octet-stream',
    },
    body: chunk,
  })
}

/** Asks how much of an upload has arrived: the `Upload-Offset` of the answer. */
export function tusHead(
  uploadPath: string,
  headers: RequestHeaders = secretKey()
): Promise<GatewayResponse> {
  return gatewayFetch(uploadPath, { method: 'HEAD', headers: { ...headers, ...TUS_VERSION } })
}

/**
 * Uploads `bytes` as one resumable upload, in chunks of `chunkSize`. Throws
 * with the step and its status unless every step answers as the protocol says.
 */
export async function tusUpload(
  target: Omit<TusTarget, 'size'>,
  bytes: Uint8Array<ArrayBuffer>,
  chunkSize: number,
  headers: RequestHeaders = secretKey()
): Promise<void> {
  const created = await tusCreate({ ...target, size: bytes.length }, headers)
  if (created.status !== 201) {
    throw new Error(`Opening a resumable upload answered ${created.status}`)
  }
  const uploadPath = tusUploadPath(created)
  for (let offset = 0; offset < bytes.length; offset += chunkSize) {
    const patched = await tusPatch(
      uploadPath,
      offset,
      bytes.slice(offset, offset + chunkSize),
      headers
    )
    if (patched.status !== 204) {
      throw new Error(
        `The chunk at offset ${offset} of a resumable upload answered ${patched.status}`
      )
    }
  }
}
