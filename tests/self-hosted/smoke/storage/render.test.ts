import { readFileSync } from 'node:fs'
import { afterAll, beforeAll, describe, expect, test } from 'vitest'

import {
  apiKeyHeaders,
  gatewayFetch,
  secretClient,
  type GatewayResponse,
} from '../../helpers/clients.ts'
import { addSecret, baseUrl, keys, redact, stackVar } from '../../helpers/env.ts'
import { dimensions, imageInfo, IMAGE_TYPES, type ImageFormat } from '../../helpers/images.ts'
import { writeResults, type ResultRow } from '../../helpers/results.ts'
import { describeWhen, need, testWhen, type Unmet } from '../../helpers/services.ts'
import { createBucket, storageStatus } from '../../helpers/storage.ts'

// A case passes on what the answer says about itself: its status, its media
// type, and the format and the size in the header of the image. Nothing is
// compared with a stored image, so a new encoder version doesn't fail a case
// that still gives the right picture.
//
// Storage does none of the work itself. It passes the request on to imgproxy,
// which gets the source from the disk it shares with Storage on the file
// backend, and through a URL that Storage signed on an S3 backend. The same
// cases have to hold for both.

// The `Accept` header of an image request in Chrome. imgproxy answers with
// WebP when the header lists it and IMGPROXY_AUTO_WEBP is on.
const BROWSER_ACCEPT = 'image/avif,image/webp,image/apng,image/svg+xml,image/*,*/*;q=0.8'

/** 200 with an image of this format, and of this size when one is given. */
interface Served {
  format: ImageFormat
  size?: string
}

/** A refusal by Storage: the status that Storage puts into the body of its answer. */
interface Refused {
  refused: 400 | 404
}

/** Either answer is right. Which one a stack gives is in the results file. */
interface Either {
  either: [Served, Refused]
}

type Expected = Served | Refused | Either

interface RenderCase {
  /** The object in the bucket. */
  object: string
  /** The transformation, as the query string of the request. */
  query: string
  /** Send the `Accept` header of a browser. Without it, the client names no format. */
  browser?: boolean
  /** Ask the private bucket, not the public one. */
  privateBucket?: boolean
  /** Use the route for signed-in clients, with the secret key. */
  authenticated?: boolean
  /** The case is for the file backend only (`true`), or for an S3 backend only (`false`). */
  fileBackend?: boolean
  expected: Expected
  /** What a response header has to look like. */
  headers?: Record<string, RegExp>
}

const image = (format: ImageFormat, size?: string): Served => ({ format, size })
const refused = (status: 400 | 404): Refused => ({ refused: status })

// `Accept` as one of the names in a `Vary` header, not as the start of another name.
const VARIES_BY_ACCEPT = { vary: /(^|,)\s*accept\s*(,|$)/i }

// The fixture files, the media type each is stored with, and the format a
// client gets that names none it prefers: PNG, JPEG and GIF stay what they
// are, every other bitmap becomes a JPEG. An SVG is not a bitmap and is
// served as it is stored.
const SOURCES: { file: string; type: string; plain: ImageFormat }[] = [
  { file: 'rgb.png', type: 'image/png', plain: 'png' },
  { file: 'rgb.jpg', type: 'image/jpeg', plain: 'jpeg' },
  { file: 'rgb.gif', type: 'image/gif', plain: 'gif' },
  { file: 'rgb.tiff', type: 'image/tiff', plain: 'jpeg' },
  { file: 'rgb.heic', type: 'image/heic', plain: 'jpeg' },
  { file: 'rgb.bmp', type: 'image/bmp', plain: 'jpeg' },
  { file: 'rgb.webp', type: 'image/webp', plain: 'jpeg' },
  { file: 'gray.png', type: 'image/png', plain: 'png' },
  { file: 'rgb16.png', type: 'image/png', plain: 'png' },
  { file: 'px.svg', type: 'image/svg+xml', plain: 'svg' },
  { file: 'pt.svg', type: 'image/svg+xml', plain: 'svg' },
]

// Files that are in the bucket for a single case each.
const OTHER_FILES: { file: string; type: string; as?: string }[] = [
  { file: '20mp.png', type: 'image/png' },
  { file: 'broken.jpg', type: 'image/jpeg' },
  { file: 'rgb.png', type: 'image/png', as: 'avatar@2x.png' },
]

// rgb.jpg is 640x480. The other bitmaps are 160x120.
const JPEG = 'rgb.jpg'

const CASES: Record<string, RenderCase[]> = {
  // Width and height together: the image is cropped to fill the box.
  'every source format, resized': SOURCES.flatMap(({ file, plain }): RenderCase[] => {
    const query = 'width=100&height=100'
    if (plain === 'svg') {
      return [
        { object: file, query, browser: true, expected: image('svg') },
        { object: file, query, expected: image('svg') },
      ]
    }
    // Two clients get two formats from one URL, so both answers have to tell
    // a cache that the `Accept` header is part of what they depend on.
    return [
      {
        object: file,
        query,
        browser: true,
        expected: image('webp', '100x100'),
        headers: VARIES_BY_ACCEPT,
      },
      { object: file, query, expected: image(plain, '100x100'), headers: VARIES_BY_ACCEPT },
    ]
  }),

  // Only the quality is set, so the size has to be the source's own. For the
  // SVG that is 72 points wide, imgproxy has to pick one: 96 pixels, an inch
  // at the resolution a browser assumes.
  'without a resize': [
    { object: 'gray.png', query: 'quality=80', browser: true, expected: image('webp', '160x120') },
    { object: 'gray.png', query: 'quality=80', expected: image('png', '160x120') },
    { object: 'rgb16.png', query: 'quality=80', browser: true, expected: image('webp', '160x120') },
    { object: 'rgb16.png', query: 'quality=80', expected: image('png', '160x120') },
    { object: 'px.svg', query: 'quality=80', browser: true, expected: image('svg') },
    { object: 'px.svg', query: 'quality=80', expected: image('svg') },
    { object: 'pt.svg', query: 'quality=80', browser: true, expected: image('svg') },
    { object: 'pt.svg', query: 'quality=80', expected: image('svg') },
    { object: 'px.svg', query: 'format=webp', expected: image('webp', '100x50') },
    { object: 'pt.svg', query: 'format=webp', expected: image('webp', '96x96') },
  ],

  // A request for a width has to get the height that goes with it, and the
  // other way round, in every resize mode. A wrong second dimension still
  // comes with a 200 and the right media type, so the size is what is
  // checked here.
  'one dimension keeps the shape of the image': [
    { object: JPEG, query: 'width=200', expected: image('jpeg', '200x150') },
    { object: JPEG, query: 'height=60', expected: image('jpeg', '80x60') },
    ...(['cover', 'contain', 'fill'] as const).flatMap((mode): RenderCase[] => [
      { object: JPEG, query: `width=200&resize=${mode}`, expected: image('jpeg', '200x150') },
      { object: JPEG, query: `height=60&resize=${mode}`, expected: image('jpeg', '80x60') },
    ]),
  ],

  'the options of a transformation': [
    // A 2:1 box for a 4:3 image, where the modes differ: `cover` crops to the
    // box, `contain` stays inside it, `fill` takes its shape.
    {
      object: JPEG,
      query: 'width=300&height=150&resize=cover',
      expected: image('jpeg', '300x150'),
    },
    {
      object: JPEG,
      query: 'width=300&height=150&resize=contain',
      expected: image('jpeg', '200x150'),
    },
    { object: JPEG, query: 'width=300&height=150&resize=fill', expected: image('jpeg', '300x150') },
    { object: JPEG, query: 'width=300&quality=20', expected: image('jpeg', '300x225') },
    { object: JPEG, query: 'width=300&quality=100', expected: image('jpeg', '300x225') },
    // `format=origin` keeps the format of the source, whatever the client prefers.
    {
      object: JPEG,
      query: 'width=100&format=origin',
      browser: true,
      expected: image('jpeg', '100x75'),
    },
    {
      object: 'rgb.png',
      query: 'width=100&format=origin',
      browser: true,
      expected: image('png', '100x75'),
    },
    { object: JPEG, query: 'width=100&format=webp', expected: image('webp', '100x75') },
    { object: JPEG, query: 'width=100&format=avif', expected: image('avif', '100x75') },
    // An image is never made larger than its source.
    { object: JPEG, query: 'width=2000', expected: image('jpeg', '640x480') },
    // Each kind of gravity Storage passes on has to be accepted and still
    // give the box that was asked for.
    { object: JPEG, query: 'width=100&height=100&gravity=no', expected: image('jpeg', '100x100') },
    {
      object: JPEG,
      query: 'width=100&height=100&gravity=sowe&x_offset=10&y_offset=10',
      expected: image('jpeg', '100x100'),
    },
    {
      object: JPEG,
      query: 'width=100&height=100&gravity=fp&x_offset=0.2&y_offset=0.8',
      expected: image('jpeg', '100x100'),
    },
    { object: JPEG, query: 'width=100&height=100&gravity=sm', expected: image('jpeg', '100x100') },
    {
      object: JPEG,
      query: 'width=100&download=thumb.jpg',
      expected: image('jpeg', '100x75'),
      headers: { 'content-disposition': /^attachment; filename=thumb\.jpg(;|$)/ },
    },
  ],

  'what Storage refuses': [
    { object: 'missing.jpg', query: 'width=100', expected: refused(404) },
    { object: JPEG, query: 'width=100&resize=crop', expected: refused(400) },
    // imgproxy can't render the next two sources, and Storage answers for it
    // with its own 400. Another status means that imgproxy refused for
    // another reason. broken.jpg is not an image. 20mp.png has 20 megapixels,
    // above the limit for a source in the compose file
    // (IMGPROXY_MAX_SRC_RESOLUTION).
    { object: 'broken.jpg', query: 'width=100', expected: refused(400) },
    { object: '20mp.png', query: 'width=100', expected: refused(400) },
  ],

  // imgproxy takes what follows an @ in the name of a local source for an
  // output format. On the file backend, Storage before 1.112.13 passes the
  // name on as it is and answers with its 404, and later versions serve the
  // image (https://github.com/supabase/storage/issues/1641). An S3 backend
  // serves it with any version.
  'a name with an @': [
    {
      object: 'avatar@2x.png',
      query: 'width=50',
      fileBackend: false,
      expected: image('png', '50x38'),
    },
    {
      object: 'avatar@2x.png',
      query: 'width=50',
      fileBackend: true,
      expected: { either: [image('png', '50x38'), refused(404)] },
    },
  ],

  'the route for signed-in clients': [
    {
      object: JPEG,
      query: 'width=120',
      privateBucket: true,
      authenticated: true,
      expected: image('jpeg', '120x90'),
    },
    // The route for public buckets does not know a private one.
    { object: JPEG, query: 'width=120', privateBucket: true, expected: refused(404) },
  ],
}

function caseName(row: RenderCase): string {
  const route = row.authenticated ? 'authenticated, ' : row.privateBucket ? 'private bucket, ' : ''
  return `${route}${row.object}?${row.query}${row.browser ? ', for a browser' : ''}`
}

function expectedLabel(expected: Expected): string {
  if ('either' in expected) return expected.either.map(expectedLabel).join(', or ')
  if ('refused' in expected) return String(expected.refused)
  return [expected.format, expected.size].filter(Boolean).join(' ')
}

// Without the setting a browser gets the same format as any other client.
// imgproxy reads it as a Go boolean, so `1` and `t` switch it on as well.
const AUTO_WEBP: Unmet = /^(1|t|true)$/i.test(stackVar('IMGPROXY_AUTO_WEBP') ?? '')
  ? null
  : "IMGPROXY_AUTO_WEBP is not on in the stack's .env"

const FILE_BACKEND = need.storageBackend('file')
const S3_BACKEND = FILE_BACKEND === null ? 'the Storage backend is file, not an S3 store' : null

function requirements(row: RenderCase): Unmet[] {
  const formatFollowsAccept =
    row.browser === true && 'format' in row.expected && row.expected.format === 'webp'
  const backend = row.fileBackend === undefined ? null : row.fileBackend ? FILE_BACKEND : S3_BACKEND
  return [formatFollowsAccept ? AUTO_WEBP : null, backend]
}

interface StorageError {
  statusCode?: string
  message?: string
}

// The body of a refusal by Storage, or nothing for any other answer.
function storageError(response: GatewayResponse): StorageError {
  if (!response.headers.get('content-type')?.startsWith('application/json')) return {}
  try {
    return JSON.parse(response.body) as StorageError
  } catch {
    return {}
  }
}

const RESULT_COLUMNS = [
  'case',
  'status',
  'content_type',
  'format',
  'dimensions',
  'color',
  'message',
]
const results: ResultRow[] = []

// The row of a case in the results file. It is noted when the answer is in
// and before anything is asserted, so the file also has the cases that fail.
function record(name: string, response: GatewayResponse): void {
  const info = response.status === 200 ? imageInfo(response.bytes) : null
  results.push({
    case: name,
    status: response.status,
    content_type: response.headers.get('content-type') ?? '',
    format: info?.format ?? '',
    dimensions: dimensions(info),
    color: info?.color ?? '',
    message: storageError(response).message ?? '',
  })
}

function expectImage(response: GatewayResponse, { format, size }: Served): void {
  expect(response.status).toBe(200)
  expect(response.headers.get('content-type')).toBe(IMAGE_TYPES[format])
  const info = imageInfo(response.bytes)
  expect(info?.format).toBe(format)
  if (size !== undefined) expect(dimensions(info)).toBe(size)
}

// Storage answers a refusal with HTTP 400 and puts its own status into the
// body. An answer of the gateway has no such body.
function expectRefused(response: GatewayResponse, { refused: status }: Refused): void {
  expect(response.status).toBe(400)
  expect(storageError(response).statusCode).toBe(String(status))
}

describeWhen(need.service('storage'), need.service('imgproxy'))('image transformations', () => {
  const buckets = { public: '', private: '' }

  const renderPath = (row: RenderCase) =>
    `/storage/v1/render/image/${row.authenticated ? 'authenticated' : 'public'}/` +
    `${row.privateBucket ? buckets.private : buckets.public}/${row.object}?${row.query}`

  const publicJpeg = (query: string, headers: Record<string, string> = {}) =>
    gatewayFetch(`/storage/v1/render/image/public/${buckets.public}/${JPEG}?${query}`, {
      headers: { ...apiKeyHeaders(keys.publishable), ...headers },
    })

  beforeAll(async () => {
    buckets.public = await createBucket('render', { public: true })
    buckets.private = await createBucket('render-private')

    const fixture = (file: string) =>
      readFileSync(new URL(`../../fixtures/${file}`, import.meta.url))
    const put = async (bucket: string, name: string, file: string, contentType: string) => {
      const { error } = await secretClient()
        .storage.from(bucket)
        .upload(name, fixture(file), { contentType })
      if (error) {
        const reason = `${storageStatus(error)} ${redact(error.message).slice(0, 200)}`
        throw new Error(`The upload of ${name} was refused: ${reason}`)
      }
    }

    for (const { file, type } of SOURCES) await put(buckets.public, file, file, type)
    for (const { file, type, as } of OTHER_FILES) await put(buckets.public, as ?? file, file, type)
    await put(buckets.private, JPEG, JPEG, 'image/jpeg')
  })

  afterAll(() => {
    // A run in which no case got an answer keeps the file of an earlier run.
    if (results.length === 0) return
    const path = writeResults('render.tsv', RESULT_COLUMNS, results)
    if (path !== null) console.log(`Image transformation results: ${path}`)
  })

  for (const [group, rows] of Object.entries(CASES)) {
    describe(group, () => {
      for (const row of rows) {
        const name = caseName(row)
        testWhen(...requirements(row))(`${name} -> ${expectedLabel(row.expected)}`, async () => {
          const response = await gatewayFetch(renderPath(row), {
            headers: {
              ...apiKeyHeaders(row.authenticated ? keys.secret : keys.publishable),
              ...(row.browser ? { Accept: BROWSER_ACCEPT } : {}),
            },
          })
          record(name, response)

          const expected =
            'either' in row.expected
              ? row.expected.either[response.status === 200 ? 0 : 1]
              : row.expected
          if ('refused' in expected) {
            expectRefused(response, expected)
            return
          }
          expectImage(response, expected)
          for (const [header, pattern] of Object.entries(row.headers ?? {})) {
            expect(response.headers.get(header) ?? '').toMatch(pattern)
          }
        })
      }
    })
  }

  test('a higher quality gives a larger file', async () => {
    const low = await publicJpeg('width=300&quality=20')
    const high = await publicJpeg('width=300&quality=100')
    expect(low.status).toBe(200)
    expect(high.status).toBe(200)
    expect(high.bytes.length).toBeGreaterThan(low.bytes.length)
  })

  test('a signed URL carries its transformation and needs no key', async () => {
    const signed = await secretClient()
      .storage.from(buckets.private)
      .createSignedUrl(JPEG, 300, { transform: { width: 130, height: 70, resize: 'contain' } })
    expect(signed.error === null ? null : redact(signed.error.message)).toBeNull()
    const signedUrl = signed.data?.signedUrl ?? ''
    addSecret(signedUrl)
    addSecret(URL.parse(signedUrl)?.searchParams.get('token') ?? '')
    // Compared as a boolean: the URL carries a token.
    expect(signedUrl.startsWith(`${baseUrl}/storage/v1/render/image/sign/`)).toBe(true)

    const response = await gatewayFetch(signedUrl.slice(baseUrl.length))
    record(`signed URL, ${JPEG}, width=130&height=70&resize=contain`, response)
    // Fitted into 130x70, the 4:3 image is 93 wide.
    expectImage(response, image('jpeg', '93x70'))
  })

  // A client that has the image asks whether its copy is still good, with the
  // `ETag` or the date of the answer it has.
  describe('a client that has the image already', () => {
    const revalidate = (
      validator: 'etag' | 'last-modified',
      header: string,
      answer: '304' | '304, or jpeg 200x150'
    ) =>
      test(`${JPEG}?width=200 with ${header} -> ${answer}`, async () => {
        const first = await publicJpeg('width=200')
        expectImage(first, image('jpeg', '200x150'))
        const value = first.headers.get(validator)
        // As a boolean: the first answer has to carry what the second request sends.
        expect(value !== null).toBe(true)

        const second = await publicJpeg('width=200', { [header]: value ?? '' })
        record(`${JPEG}?width=200, ${header}`, second)
        if (answer === '304') expect(second.status).toBe(304)
        if (second.status === 304) expect(second.bytes.length).toBe(0)
        else expectImage(second, image('jpeg', '200x150'))
      })

    // Storage compares the `ETag`, and the gateway has to pass it both ways.
    revalidate('etag', 'If-None-Match', '304')
    // For the date, HTTP recommends a 304 and requires none. Storage compares
    // only the `ETag` on this route and sends the image once more. Which of
    // the two a stack does is in the results file.
    revalidate('last-modified', 'If-Modified-Since', '304, or jpeg 200x150')
  })
})
