import {
  AbortMultipartUploadCommand,
  CompleteMultipartUploadCommand,
  CopyObjectCommand,
  CreateBucketCommand,
  CreateMultipartUploadCommand,
  DeleteBucketCommand,
  DeleteObjectCommand,
  DeleteObjectTaggingCommand,
  GetObjectCommand,
  HeadObjectCommand,
  ListBucketsCommand,
  ListObjectsV2Command,
  PutObjectAclCommand,
  PutObjectCommand,
  PutObjectTaggingCommand,
  UploadPartCommand,
  type S3Client,
} from '@aws-sdk/client-s3'
import { getSignedUrl } from '@aws-sdk/s3-request-presigner'
import { afterAll, beforeAll, expect, test } from 'vitest'

import { gatewayFetch, secretClient } from '../../helpers/clients.ts'
import { addSecret, baseUrl, s3Protocol } from '../../helpers/env.ts'
import { uniqueName } from '../../helpers/names.ts'
import { describeWhen, need } from '../../helpers/services.ts'
import {
  MIB,
  randomPayload,
  removeBucketOnCleanup,
  s3Bytes,
  s3Client,
  s3Outcome,
  sha256,
  textBytes as text,
} from '../../helpers/storage.ts'

// Storage's S3 protocol endpoint, used the way an S3 tool or an app with an
// S3 SDK uses it: with the access key from the stack's `.env`, signed
// requests, and buckets addressed in the path.

const decode = (bytes: Uint8Array) => new TextDecoder().decode(bytes)

describeWhen(need.service('storage'), need.publicHost())('S3 protocol', () => {
  let s3: S3Client
  let bucket: string

  const put = (key: string, body: Uint8Array) =>
    s3.send(new PutObjectCommand({ Bucket: bucket, Key: key, Body: body }))
  const get = async (key: string) =>
    s3Bytes(await s3.send(new GetObjectCommand({ Bucket: bucket, Key: key })))
  // As a boolean: the list has the names of every bucket in the stack, and a
  // failed comparison of lists would print them.
  const isListed = async (name: string) =>
    ((await s3.send(new ListBucketsCommand({}))).Buckets ?? []).some((entry) => entry.Name === name)
  const keys = async () =>
    ((await s3.send(new ListObjectsV2Command({ Bucket: bucket }))).Contents ?? []).map(
      (entry) => entry.Key
    )

  beforeAll(async () => {
    s3 = s3Client()
    bucket = uniqueName('s3')
    // A bucket made through S3 is a Storage bucket like any other, so the
    // usual removal takes it away with what is in it.
    removeBucketOnCleanup(bucket)
    await s3.send(new CreateBucketCommand({ Bucket: bucket }))
  })

  afterAll(() => {
    s3?.destroy()
  })

  test('the list of buckets is answered as XML', async () => {
    // Some S3 clients refuse an answer that doesn't say it is XML. The SDK
    // doesn't look, so the header is read on its way through.
    const listing = s3Client()
    let contentType: string | undefined
    listing.middlewareStack.add(
      (next) => async (args) => {
        const result = await next(args)
        const response = result.response as { headers?: Record<string, string> }
        contentType = response.headers?.['content-type']
        return result
      },
      { step: 'deserialize', name: 'readContentType' }
    )
    try {
      const output = await listing.send(new ListBucketsCommand({}))
      expect(output.$metadata.httpStatusCode).toBe(200)
      expect(Array.isArray(output.Buckets)).toBe(true)
      expect(contentType?.split(';')[0]).toBe('application/xml')
    } finally {
      listing.destroy()
    }
  })

  test('a bucket made through S3 is listed, and the REST API has it too', async () => {
    expect(await isListed(bucket)).toBe(true)
    const found = await secretClient().storage.getBucket(bucket)
    expect(found.error === null).toBe(true)
  })

  test('an object is put, listed, described and read back', async () => {
    const content = text('put through the S3 protocol\n')
    await put('object.txt', content)

    expect(await keys()).toContain('object.txt')

    const head = await s3.send(new HeadObjectCommand({ Bucket: bucket, Key: 'object.txt' }))
    expect(head.ContentLength).toBe(content.length)

    expect(decode(await get('object.txt'))).toBe(decode(content))
  })

  test('an object is copied on the server', async () => {
    const content = text('copied without a download\n')
    await put('original.txt', content)

    await s3.send(
      new CopyObjectCommand({
        Bucket: bucket,
        Key: 'copy.txt',
        CopySource: `${bucket}/original.txt`,
      })
    )
    expect(decode(await get('copy.txt'))).toBe(decode(content))
  })

  test('a deleted object is no longer listed', async () => {
    await put('short-lived.txt', text('x'))
    expect(await keys()).toContain('short-lived.txt')

    await s3.send(new DeleteObjectCommand({ Bucket: bucket, Key: 'short-lived.txt' }))
    expect(await keys()).not.toContain('short-lived.txt')
  })

  test('a 7 MiB object is put in one request and read back unchanged', async () => {
    const bytes = randomPayload(7 * MIB)
    await put('large.bin', bytes)

    const head = await s3.send(new HeadObjectCommand({ Bucket: bucket, Key: 'large.bin' }))
    expect(head.ContentLength).toBe(bytes.length)
    expect(sha256(await get('large.bin'))).toBe(sha256(bytes))
  })

  test('a multipart upload of two parts becomes one object', async () => {
    // Every part but the last has to have at least 5 MiB.
    const bytes = randomPayload(7 * MIB)
    const parts = [bytes.slice(0, 5 * MIB), bytes.slice(5 * MIB)]
    const target = { Bucket: bucket, Key: 'multipart.bin' }

    const { UploadId } = await s3.send(new CreateMultipartUploadCommand(target))
    expect(typeof UploadId).toBe('string')
    try {
      const uploaded = []
      for (const [index, part] of parts.entries()) {
        const PartNumber = index + 1
        const { ETag } = await s3.send(
          new UploadPartCommand({ ...target, UploadId, PartNumber, Body: part })
        )
        uploaded.push({ ETag, PartNumber })
      }
      await s3.send(
        new CompleteMultipartUploadCommand({
          ...target,
          UploadId,
          MultipartUpload: { Parts: uploaded },
        })
      )
    } catch (error) {
      // An upload that was not completed would keep its parts.
      await s3.send(new AbortMultipartUploadCommand({ ...target, UploadId })).catch(() => {})
      throw error
    }

    const head = await s3.send(new HeadObjectCommand(target))
    expect(head.ContentLength).toBe(bytes.length)
    expect(sha256(await get('multipart.bin'))).toBe(sha256(bytes))
  })

  test('a range request returns that part of the object', async () => {
    const content = text('hello, this is the whole object\n')
    await put('range.txt', content)

    const output = await s3.send(
      new GetObjectCommand({ Bucket: bucket, Key: 'range.txt', Range: 'bytes=0-4' })
    )
    expect(output.$metadata.httpStatusCode).toBe(206)
    expect(output.ContentRange).toBe(`bytes 0-4/${content.length}`)
    expect(decode(await s3Bytes(output))).toBe('hello')
  })

  test('a presigned URL serves the object, without an Authorization header and with a made-up one', async () => {
    const content = 'reachable through a presigned URL\n'
    await put('presigned.txt', text(content))

    const url = await getSignedUrl(
      s3,
      new GetObjectCommand({ Bucket: bucket, Key: 'presigned.txt' }),
      {
        expiresIn: 600,
      }
    )
    addSecret(url)
    // Compared as a boolean: the URL carries a signature.
    expect(url.startsWith(`${baseUrl}/storage/v1/s3/${bucket}/presigned.txt?`)).toBe(true)

    const served = await gatewayFetch(url.slice(baseUrl.length))
    expect(served.status).toBe(200)
    expect(served.body).toBe(content)

    // An app may send its user's token with every request. The signature in
    // the URL decides, and the header is ignored.
    const withHeader = await gatewayFetch(url.slice(baseUrl.length), {
      headers: { Authorization: 'Bearer sh-test-made-up-token' },
    })
    expect(withHeader.status).toBe(200)
    expect(withHeader.body).toBe(content)

    // The same request without the signature is not served.
    const unsigned = await gatewayFetch(`/storage/v1/s3/${bucket}/presigned.txt`)
    expect(unsigned.status).toBe(403)
    expect(unsigned.body.includes('<Code>AccessDenied</Code>')).toBe(true)
  })

  test.each([
    {
      name: 'an access key that Storage does not know',
      credentials: () => ({
        accessKeyId: 'sh-test-unknown-access-key',
        secretAccessKey: 'sh-test-made-up-secret',
      }),
      code: 'AccessDenied',
    },
    {
      name: 'the right access key with a wrong secret',
      credentials: () => ({
        accessKeyId: s3Protocol.accessKeyId,
        secretAccessKey: 'sh-test-made-up-secret',
      }),
      code: 'SignatureDoesNotMatch',
    },
  ])('$name is refused', async ({ credentials, code }) => {
    const stranger = s3Client(credentials())
    try {
      expect(await s3Outcome(stranger.send(new ListBucketsCommand({})))).toEqual({
        status: 403,
        code,
      })
    } finally {
      stranger.destroy()
    }
  })

  // Tags and access control lists are parts of the S3 API that Storage doesn't
  // have. A write to one of them is answered with 501 and does nothing. In
  // particular it is not taken for a write to the object itself.
  test('a write to a part of the API that Storage does not have returns 501 and leaves the object as it is', async () => {
    const bytes = randomPayload(4096)
    const target = { Bucket: bucket, Key: 'untouched.bin' }
    await put(target.Key, bytes)

    // Soft, so that a failure shows all three answers and what became of the object.
    const notImplemented = { status: 501, code: 'NotImplemented' }
    const tags = { TagSet: [{ Key: 'kind', Value: 'test' }] }
    expect
      .soft(
        await s3Outcome(s3.send(new PutObjectTaggingCommand({ ...target, Tagging: tags }))),
        'PUT ?tagging'
      )
      .toEqual(notImplemented)
    expect
      .soft(
        await s3Outcome(s3.send(new PutObjectAclCommand({ ...target, ACL: 'private' }))),
        'PUT ?acl'
      )
      .toEqual(notImplemented)
    expect
      .soft(await s3Outcome(s3.send(new DeleteObjectTaggingCommand(target))), 'DELETE ?tagging')
      .toEqual(notImplemented)

    expect(sha256(await get(target.Key))).toBe(sha256(bytes))
  })

  test('an emptied bucket is deleted through S3', async () => {
    const name = uniqueName('s3-short-lived')
    removeBucketOnCleanup(name)
    await s3.send(new CreateBucketCommand({ Bucket: name }))
    await s3.send(new PutObjectCommand({ Bucket: name, Key: 'only.txt', Body: text('x') }))
    expect(await isListed(name)).toBe(true)

    await s3.send(new DeleteObjectCommand({ Bucket: name, Key: 'only.txt' }))
    await s3.send(new DeleteBucketCommand({ Bucket: name }))
    expect(await isListed(name)).toBe(false)
  })
})
