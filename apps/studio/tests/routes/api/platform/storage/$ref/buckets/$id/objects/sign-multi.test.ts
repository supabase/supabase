import { http, HttpResponse } from 'msw'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { Route } from '@/routes/api/platform/storage/$ref/buckets/$id/objects/sign-multi'
import { mswServer } from '@/tests/lib/msw'
import { callRoute } from '@/tests/lib/server-route'

type SignedUrlsUpstreamResponse = Array<{ error: string | null; path: string; signedURL: string }>
type StorageErrorBody = { statusCode: string; error: string; message: string }

const SUPABASE_URL = 'http://supabase.test'

function signMultiRequest(body: unknown) {
  return new Request(
    'http://localhost/api/platform/storage/default/buckets/avatars/objects/sign-multi',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    }
  )
}

describe('/api/platform/storage/$ref/buckets/$id/objects/sign-multi', () => {
  beforeEach(() => {
    vi.stubEnv('SUPABASE_URL', SUPABASE_URL)
    vi.stubEnv('SUPABASE_SERVICE_KEY', 'test-service-role-key')
  })

  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it('returns 500 without calling storage when SUPABASE_PUBLIC_URL is not configured', async () => {
    vi.stubEnv('SUPABASE_PUBLIC_URL', '')
    const storageCalls = vi.fn()
    mswServer.use(
      http.post(`${SUPABASE_URL}/storage/v1/object/sign/avatars`, () => {
        storageCalls()
        return HttpResponse.json<SignedUrlsUpstreamResponse>([])
      })
    )

    const response = await callRoute(Route, signMultiRequest({ path: ['a.png'] }), {
      ref: 'default',
      id: 'avatars',
    })

    expect(response.status).toBe(500)
    expect(await response.json()).toEqual({
      error: { message: 'SUPABASE_PUBLIC_URL is not configured' },
    })
    expect(storageCalls).not.toHaveBeenCalled()
  })

  it('remaps signed URLs to SUPABASE_PUBLIC_URL origin and returns 201', async () => {
    vi.stubEnv('SUPABASE_PUBLIC_URL', 'https://public.example.test:8443')
    mswServer.use(
      http.post(`${SUPABASE_URL}/storage/v1/object/sign/avatars`, () =>
        HttpResponse.json<SignedUrlsUpstreamResponse>([
          {
            error: null,
            path: 'a.png',
            signedURL: '/object/sign/avatars/a.png?token=abc',
          },
        ])
      )
    )

    const response = await callRoute(Route, signMultiRequest({ path: ['a.png'] }), {
      ref: 'default',
      id: 'avatars',
    })

    expect(response.status).toBe(201)
    expect(await response.json()).toEqual([
      {
        error: null,
        path: 'a.png',
        signedUrl:
          'https://public.example.test:8443/storage/v1/object/sign/avatars/a.png?token=abc',
        signedURL: '/object/sign/avatars/a.png?token=abc',
      },
    ])
  })

  it('forwards the upstream status code when createSignedUrls fails', async () => {
    vi.stubEnv('SUPABASE_PUBLIC_URL', 'https://public.example.test')
    mswServer.use(
      http.post(`${SUPABASE_URL}/storage/v1/object/sign/avatars`, () =>
        HttpResponse.json<StorageErrorBody>(
          { statusCode: '404', error: 'not_found', message: 'Bucket not found' },
          { status: 404 }
        )
      )
    )

    const response = await callRoute(Route, signMultiRequest({ path: ['a.png'] }), {
      ref: 'default',
      id: 'avatars',
    })

    expect(response.status).toBe(404)
    expect(await response.json()).toEqual({ error: { message: 'Bucket not found' } })
  })
})
