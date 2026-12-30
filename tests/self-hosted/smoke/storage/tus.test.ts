import { expect, test } from 'vitest'

import { gatewayFetch } from '../../helpers/clients.ts'
import { publicUrl } from '../../helpers/env.ts'
import { describeWhen, need } from '../../helpers/services.ts'
import {
  createBucket,
  MIB,
  randomPayload,
  sha256,
  tusCreate,
  tusHead,
  tusPatch,
  tusUploadPath,
} from '../../helpers/storage.ts'

// Resumable uploads, which Studio and other clients use for larger files. The
// requests are written out with `fetch` and not left to a tus client library,
// because the chunks, their offsets and the status of each step are what is
// checked here, and a client library decides those by itself.

describeWhen(need.service('storage'))('resumable uploads', () => {
  test('a 7 MiB file is uploaded in two chunks and downloaded unchanged', async () => {
    const bucket = await createBucket('tus', { public: true })
    const bytes = randomPayload(7 * MIB)
    const firstChunk = 4 * MIB

    const created = await tusCreate({ bucket, path: 'resumable.bin', size: bytes.length })
    expect(created.status, 'opening the upload').toBe(201)
    // A client sends its chunks to the URL it is given here, so that URL has
    // to be one that clients can reach. Storage builds it from the public URL
    // the stack is set up with, not from the address of this request.
    const location = created.headers.get('location') ?? ''
    expect(location.startsWith(`${publicUrl}/storage/v1/upload/resumable/`)).toBe(true)
    const upload = tusUploadPath(created)

    const first = await tusPatch(upload, 0, bytes.slice(0, firstChunk))
    expect(first.status, 'the first chunk').toBe(204)
    expect(first.headers.get('upload-offset')).toBe(String(firstChunk))

    // What a client asks before it resumes an upload that was interrupted.
    const progress = await tusHead(upload)
    expect(progress.status, 'asking for the offset').toBe(200)
    expect(progress.headers.get('upload-offset')).toBe(String(firstChunk))
    expect(progress.headers.get('upload-length')).toBe(String(bytes.length))

    // A chunk that doesn't continue where the upload stands is refused, and
    // the upload stays as it is.
    const misplaced = await tusPatch(upload, 0, bytes.slice(0, 1024))
    expect(misplaced.status, 'a chunk at an offset that is already filled').toBe(409)

    const second = await tusPatch(upload, firstChunk, bytes.slice(firstChunk))
    expect(second.status, 'the second chunk').toBe(204)
    expect(second.headers.get('upload-offset')).toBe(String(bytes.length))

    // The chunks were put together in order when the checksum is the same.
    const response = await gatewayFetch(`/storage/v1/object/public/${bucket}/resumable.bin`)
    expect(response.status).toBe(200)
    expect(response.bytes.length).toBe(bytes.length)
    expect(sha256(response.bytes)).toBe(sha256(bytes))
  })
})
