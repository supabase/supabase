import { http, HttpResponse } from 'msw'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { mswServer } from '@/tests/lib/msw'
import { callRoute } from '@/tests/lib/server-route'

const ENDPOINT_URL = 'http://localhost/api/platform/projects/default/analytics/endpoints/logs.all'
const params = { ref: 'default', name: 'logs.all' }

describe('/api/platform/projects/$ref/analytics/endpoints/$name', () => {
  let Route: typeof import('@/routes/api/platform/projects/$ref/analytics/endpoints/$name').Route
  let forwardedQuery: Record<string, string>

  beforeEach(async () => {
    vi.resetModules()
    vi.stubEnv('LOGFLARE_URL', 'http://logflare:4000')
    vi.stubEnv('LOGFLARE_PRIVATE_ACCESS_TOKEN', 'test-token')
    ;({ Route } = await import('@/routes/api/platform/projects/$ref/analytics/endpoints/$name'))
    mswServer.use(
      http.get('http://logflare:4000/api/endpoints/query/logs.all', ({ request }) => {
        forwardedQuery = Object.fromEntries(new URL(request.url).searchParams)
        return HttpResponse.json<{ result: unknown[] }>({ result: [] })
      })
    )
  })

  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it('forwards GET query params except the route params', async () => {
    const response = await callRoute(
      Route,
      new Request(`${ENDPOINT_URL}?sql=select%201&name=other&ref=other`),
      params
    )

    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({ result: [] })
    expect(forwardedQuery).toEqual({ project: 'default', sql: 'select 1' })
  })

  it('forwards the JSON body as query params on POST', async () => {
    const response = await callRoute(
      Route,
      new Request(ENDPOINT_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sql: 'select 1' }),
      }),
      params
    )

    expect(response.status).toBe(200)
    expect(forwardedQuery).toEqual({ project: 'default', sql: 'select 1' })
  })
})
