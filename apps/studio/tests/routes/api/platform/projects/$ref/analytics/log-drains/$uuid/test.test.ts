import { http, HttpResponse } from 'msw'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { Route } from '@/routes/api/platform/projects/$ref/analytics/log-drains/$uuid/test'
import { mswServer } from '@/tests/lib/msw'
import { callRoute } from '@/tests/lib/server-route'

const TEST_URL = 'http://localhost/api/platform/projects/default/analytics/log-drains/1/test'
const params = { ref: 'default', uuid: '1' }

describe('/api/platform/projects/$ref/analytics/log-drains/$uuid/test', () => {
  beforeEach(() => {
    vi.stubEnv('LOGFLARE_PRIVATE_ACCESS_TOKEN', 'test-token')
    vi.stubEnv('LOGFLARE_URL', 'http://logflare:4000')
  })

  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it('returns the Logflare connection test result for the saved drain', async () => {
    mswServer.use(
      http.post('http://logflare:4000/api/backends/1/test', () =>
        HttpResponse.json({ 'connected?': false, reason: 'econnrefused' })
      )
    )

    const response = await callRoute(Route, new Request(TEST_URL, { method: 'POST' }), params)

    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({ 'connected?': false, reason: 'econnrefused' })
  })

  it('tests an edited config over the saved drain', async () => {
    let upstreamBody: unknown
    mswServer.use(
      http.post('http://logflare:4000/api/backends/1/test', async ({ request }) => {
        upstreamBody = await request.json()
        return HttpResponse.json({ 'connected?': true })
      })
    )

    const response = await callRoute(
      Route,
      new Request(TEST_URL, {
        method: 'POST',
        body: JSON.stringify({ config: { url: 'https://example.org/logs' } }),
      }),
      params
    )

    expect(upstreamBody).toEqual({ config: { url: 'https://example.org/logs' } })
    expect(await response.json()).toEqual({ 'connected?': true })
  })

  it('returns 500 when Logflare rejects the request', async () => {
    mswServer.use(
      http.post(
        'http://logflare:4000/api/backends/1/test',
        () => new HttpResponse(null, { status: 404 })
      )
    )

    const response = await callRoute(Route, new Request(TEST_URL, { method: 'POST' }), params)

    expect(response.status).toBe(500)
    expect(await response.json()).toEqual({ error: { message: 'Failed to test log drain' } })
  })
})
