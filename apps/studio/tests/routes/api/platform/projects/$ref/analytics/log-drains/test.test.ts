import { http, HttpResponse } from 'msw'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { Route } from '@/routes/api/platform/projects/$ref/analytics/log-drains/test'
import { mswServer } from '@/tests/lib/msw'
import { callRoute } from '@/tests/lib/server-route'

const TEST_URL = 'http://localhost/api/platform/projects/default/analytics/log-drains/test'
const params = { ref: 'default' }
const settings = { type: 'webhook', config: { url: 'https://example.com/logs' } }

const testRequest = (body: unknown) =>
  new Request(TEST_URL, { method: 'POST', body: JSON.stringify(body) })

describe('/api/platform/projects/$ref/analytics/log-drains/test', () => {
  beforeEach(() => {
    vi.stubEnv('LOGFLARE_PRIVATE_ACCESS_TOKEN', 'test-token')
    vi.stubEnv('LOGFLARE_URL', 'http://logflare:4000')
  })

  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it('tests only the type and config with Logflare', async () => {
    let upstreamBody: unknown
    mswServer.use(
      http.post('http://logflare:4000/api/backends/test', async ({ request }) => {
        upstreamBody = await request.json()
        return HttpResponse.json({ 'connected?': false, reason: 'econnrefused' })
      })
    )

    const response = await callRoute(
      Route,
      testRequest({ ...settings, name: 'My drain', description: '' }),
      params
    )

    expect(upstreamBody).toEqual(settings)
    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({ 'connected?': false, reason: 'econnrefused' })
  })

  it('returns 500 when Logflare rejects the settings', async () => {
    mswServer.use(
      http.post('http://logflare:4000/api/backends/test', () =>
        HttpResponse.json({ errors: { 'config.url': ['is invalid'] } }, { status: 422 })
      )
    )

    const response = await callRoute(Route, testRequest(settings), params)

    expect(response.status).toBe(500)
    expect(await response.json()).toEqual({ error: { message: 'Failed to test log drain' } })
  })
})
