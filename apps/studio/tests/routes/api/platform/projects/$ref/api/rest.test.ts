import { http, HttpResponse } from 'msw'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'

import { Route } from '@/routes/api/platform/projects/$ref/api/rest'
import { mswServer } from '@/tests/lib/msw'
import { callRoute } from '@/tests/lib/server-route'

type PostgrestErrorResponse = { message: string }

const SUPABASE_URL = 'http://supabase.test'

describe('/api/platform/projects/$ref/api/rest', () => {
  beforeAll(() => {
    vi.stubEnv('SUPABASE_URL', SUPABASE_URL)
    vi.stubEnv('SUPABASE_SERVICE_KEY', 'test-service-role-key')
  })

  afterAll(() => {
    vi.unstubAllEnvs()
  })

  it('returns 200 with an empty body on HEAD without calling PostgREST', async () => {
    const response = await callRoute(
      Route,
      new Request('http://localhost/api/platform/projects/default/api/rest', { method: 'HEAD' }),
      { ref: 'default' }
    )

    expect(response.status).toBe(200)
    expect(response.body).toBeNull()
  })

  it('forwards upstream PostgREST error status and JSON body on GET failure', async () => {
    mswServer.use(
      http.get(`${SUPABASE_URL}/rest/v1/`, () =>
        HttpResponse.json<PostgrestErrorResponse>(
          { message: 'Schema cache stale' },
          { status: 503 }
        )
      )
    )

    const response = await callRoute(
      Route,
      new Request('http://localhost/api/platform/projects/default/api/rest'),
      { ref: 'default' }
    )

    expect(response.status).toBe(503)
    expect(await response.json()).toEqual({ message: 'Schema cache stale' })
  })

  it('falls back to an error payload when upstream returns a non-JSON error body', async () => {
    mswServer.use(
      http.get(`${SUPABASE_URL}/rest/v1/`, () => new HttpResponse('Bad Gateway', { status: 502 }))
    )

    const response = await callRoute(
      Route,
      new Request('http://localhost/api/platform/projects/default/api/rest'),
      { ref: 'default' }
    )

    expect(response.status).toBe(502)
    expect(await response.json()).toEqual({ error: { message: 'Bad Gateway' } })
  })
})
