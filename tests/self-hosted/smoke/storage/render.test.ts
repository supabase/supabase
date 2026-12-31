import { readFileSync } from 'node:fs'
import { beforeAll, expect, test } from 'vitest'

import {
  apiKeyHeaders,
  gatewayFetch,
  parseJson,
  secretClient,
  type GatewayResponse,
} from '../../helpers/clients.ts'
import { addSecret, baseUrl, keys, redact, stackVar } from '../../helpers/env.ts'
import { dimensions, imageInfo, IMAGE_TYPES, type ImageFormat } from '../../helpers/images.ts'
import { describeWhen, need } from '../../helpers/services.ts'
import { createBucket } from '../../helpers/storage.ts'

function expectImage(response: GatewayResponse, format: ImageFormat, size: string) {
  expect(response.status).toBe(200)
  expect(response.headers.get('content-type')).toBe(IMAGE_TYPES[format])
  const info = imageInfo(response.bytes)
  expect(info?.format).toBe(format)
  expect(dimensions(info)).toBe(size)
}

function expectRefused(response: GatewayResponse, code: 400 | 404) {
  // Storage maps both errors to HTTP 400 and preserves the reason in the body.
  expect(response.status).toBe(400)
  expect(parseJson<{ statusCode: string }>(response).statusCode).toBe(String(code))
}

describeWhen(need.service('storage'), need.service('imgproxy'))('image transformations', () => {
  let publicBucket: string
  let privateBucket: string
  const root = '/storage/v1/render/image'

  beforeAll(async () => {
    publicBucket = await createBucket('render', { public: true })
    privateBucket = await createBucket('render-private')
    const put = async (bucket: string, file: string) => {
      const bytes = readFileSync(new URL(`../../fixtures/${file}`, import.meta.url))
      const contentType = file.endsWith('.jpg') ? 'image/jpeg' : 'image/png'
      const { error } = await secretClient()
        .storage.from(bucket)
        .upload(file, bytes, { contentType })
      if (error) throw new Error(`Upload of ${file} failed: ${redact(error.message)}`)
    }
    for (const file of ['rgb.jpg', 'rgb.png', 'broken.jpg', '20mp.png']) {
      await put(publicBucket, file)
    }
    await put(privateBucket, 'rgb.jpg')
  })

  test.each([
    ['rgb.jpg', 'jpeg', '100x75'],
    ['rgb.png', 'png', '100x75'],
  ] as const)('resizes a public %s without credentials', async (file, format, size) => {
    expectImage(
      await gatewayFetch(`${root}/public/${publicBucket}/${file}?width=100`),
      format,
      size
    )
  })

  test('browser format negotiation follows IMGPROXY_AUTO_WEBP', async () => {
    const response = await gatewayFetch(`${root}/public/${publicBucket}/rgb.jpg?width=100`, {
      headers: { Accept: 'image/webp,image/*' },
    })
    const webp = /^(1|t|true)$/i.test(stackVar('IMGPROXY_AUTO_WEBP') ?? '')
    expectImage(response, webp ? 'webp' : 'jpeg', '100x75')
    if (webp) expect(response.headers.get('vary')).toMatch(/(^|,)\s*accept\s*(,|$)/i)
  })

  // A client that has the image asks whether its copy is still good. Storage
  // compares the `ETag`, and the gateway has to pass it both ways.
  test('a matching If-None-Match gets a 304 without a body', async () => {
    const path = `${root}/public/${publicBucket}/rgb.jpg?width=200`
    const first = await gatewayFetch(path)
    expectImage(first, 'jpeg', '200x150')
    const etag = first.headers.get('etag')
    // The first answer has to carry what the second request sends.
    expect(etag !== null).toBe(true)

    const second = await gatewayFetch(path, { headers: { 'If-None-Match': etag ?? '' } })
    expect(second.status).toBe(304)
    expect(second.bytes.length).toBe(0)
  })

  test('the public route cannot read a private image', async () => {
    expectRefused(await gatewayFetch(`${root}/public/${privateBucket}/rgb.jpg?width=120`), 404)
  })

  test('the authenticated route checks access to a private image', async () => {
    const path = `${root}/authenticated/${privateBucket}/rgb.jpg?width=120`
    expectRefused(await gatewayFetch(path, { headers: apiKeyHeaders(keys.publishable) }), 404)
    expectImage(await gatewayFetch(path, { headers: apiKeyHeaders(keys.secret) }), 'jpeg', '120x90')
  })

  // The compose file caps IMGPROXY_MAX_SRC_RESOLUTION below 20 megapixels.
  test.each(['broken.jpg', '20mp.png'])(
    'Storage reports an imgproxy refusal for %s',
    async (file) => {
      expectRefused(await gatewayFetch(`${root}/public/${publicBucket}/${file}?width=100`), 400)
    }
  )

  test('a signed URL carries its transformation and needs no key', async () => {
    const signed = await secretClient()
      .storage.from(privateBucket)
      .createSignedUrl('rgb.jpg', 300, { transform: { width: 130, height: 70, resize: 'contain' } })
    expect(signed.error === null ? null : redact(signed.error.message)).toBeNull()
    const signedUrl = signed.data?.signedUrl ?? ''
    addSecret(signedUrl)
    addSecret(URL.parse(signedUrl)?.searchParams.get('token') ?? '')
    // Compared as a boolean: the URL carries a token.
    expect(signedUrl.startsWith(`${baseUrl}/storage/v1/render/image/sign/`)).toBe(true)

    const response = await gatewayFetch(signedUrl.slice(baseUrl.length))
    // Fitted into 130x70, the 4:3 image is 93 wide.
    expectImage(response, 'jpeg', '93x70')
  })
})
