import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { sendFrontendMetric } from './frontend-metrics'

const mocks = vi.hoisted(() => ({
  environment: 'production' as 'production' | 'staging' | undefined,
}))

vi.mock('@/lib/constants', () => ({
  get METRICS_ENVIRONMENT() {
    return mocks.environment
  },
}))

describe('sendFrontendMetric', () => {
  beforeEach(() => {
    mocks.environment = 'production'
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it.each([
    'pageview',
    'global_crash',
    'project_creation_submit',
    'project_creation_submit_failed',
  ] as const)('posts a single %s event as a CORS-simple request', (metricName) => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 204 }))
    vi.stubGlobal('fetch', fetchMock)

    sendFrontendMetric(metricName)

    expect(fetchMock).toHaveBeenCalledTimes(1)
    const [url, init] = fetchMock.mock.calls[0]
    expect(url).toBe('https://misc-functions.vercel.app/api/metrics')
    expect(init).toMatchObject({
      method: 'POST',
      keepalive: true,
      credentials: 'omit',
      headers: { 'Content-Type': 'text/plain' },
    })
    expect(JSON.parse(init.body)).toEqual({
      environment: 'production',
      events: [{ metric_name: metricName, value: 1, metadata: { app: 'studio' } }],
    })
  })

  it('sends the flow in the metadata when one is given', () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 204 }))
    vi.stubGlobal('fetch', fetchMock)

    sendFrontendMetric('pageview', 'new_project')

    expect(JSON.parse(fetchMock.mock.calls[0][1].body).events[0].metadata).toEqual({
      app: 'studio',
      flow: 'new_project',
    })
  })

  it('sends the staging environment label', () => {
    mocks.environment = 'staging'
    const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 204 }))
    vi.stubGlobal('fetch', fetchMock)

    sendFrontendMetric('pageview')

    expect(JSON.parse(fetchMock.mock.calls[0][1].body).environment).toBe('staging')
  })

  it('sends nothing when metrics are disabled', () => {
    mocks.environment = undefined
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)

    sendFrontendMetric('pageview')

    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('does not throw or leave an unhandled rejection when the request fails', async () => {
    const unhandled = vi.fn()
    process.on('unhandledRejection', unhandled)
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')))

    expect(() => sendFrontendMetric('global_crash')).not.toThrow()
    await new Promise((resolve) => setImmediate(resolve))

    process.off('unhandledRejection', unhandled)
    expect(unhandled).not.toHaveBeenCalled()
  })

  it('does not throw when fetch throws synchronously', () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(() => {
        throw new Error('boom')
      })
    )

    expect(() => sendFrontendMetric('global_crash')).not.toThrow()
  })
})
