import { connect } from 'node:tls'
import { expect, test } from 'vitest'

import {
  apiKeyHeaders,
  dashboardAuthHeaders,
  gatewayFetch,
  publishableClient,
  upgradeStatus,
} from '../helpers/clients.ts'
import { baseUrl, keys } from '../helpers/env.ts'
import { uniqueName } from '../helpers/names.ts'
import { disconnectOnCleanup, join } from '../helpers/realtime.ts'
import { describeWhen, need, testWhen } from '../helpers/services.ts'
import { check, REFUSED } from '../helpers/tables.ts'

// What Caddy or nginx does in front of the stack: TLS, the redirect from port
// 80, the password of the dashboard, and the way through to the API gateway.
// The rest of the suite runs through the proxy too.

const stack = new URL(baseUrl)

interface Handshake {
  protocol: string | null
  alpn: string | false | null
}

// Rejects when the certificate is not trusted or is not for this host.
function handshake(): Promise<Handshake> {
  return new Promise((resolve, reject) => {
    const socket = connect(
      {
        host: stack.hostname,
        port: Number(stack.port || 443),
        servername: stack.hostname,
        ALPNProtocols: ['h2', 'http/1.1'],
        timeout: 10_000,
      },
      () => {
        resolve({ protocol: socket.getProtocol(), alpn: socket.alpnProtocol })
        socket.end()
      }
    )
    socket.on('error', reject)
    socket.on('timeout', () => socket.destroy(new Error('The TLS handshake got no answer')))
  })
}

describeWhen(need.proxy())('reverse proxy', () => {
  test('completes a TLS 1.3 handshake with a trusted certificate, and offers HTTP/2', async () => {
    expect(await handshake()).toEqual({ protocol: 'TLSv1.3', alpn: 'h2' })
  })

  test('redirects port 80 to HTTPS', async () => {
    const response = await fetch(`http://${stack.hostname}/auth/v1/health`, {
      redirect: 'manual',
      signal: AbortSignal.timeout(10_000),
    })
    expect([301, 308]).toContain(response.status)
    expect(response.headers.get('location')).toBe(`https://${stack.hostname}/auth/v1/health`)
  })

  testWhen(need.service('studio'))('asks for the dashboard password', async () => {
    const response = await gatewayFetch('/')
    expect(response.status).toBe(401)
    expect(response.headers.get('www-authenticate')).toMatch(/^Basic /)
  })

  testWhen(need.service('studio'))('opens the dashboard with the password', async () => {
    let path = '/'
    let status = 0
    // Studio redirects from its root to a page of the dashboard.
    for (let redirects = 0; redirects < 5; redirects += 1) {
      const response = await gatewayFetch(path, { headers: dashboardAuthHeaders() })
      status = response.status
      const location = response.headers.get('location')
      if (status < 300 || status >= 400 || location === null) break
      const next = new URL(location, baseUrl)
      path = next.pathname + next.search
    }
    expect(status).toBe(200)
  })

  testWhen(need.service('auth'))('passes an API request to the gateway', async () => {
    const response = await gatewayFetch('/auth/v1/health', {
      headers: apiKeyHeaders(keys.publishable),
    })
    expect(response.status).toBe(200)
  })

  // The answer is the gateway's own, so the request went through the gateway.
  testWhen(need.service('rest'))('lets the gateway refuse a request without a key', async () => {
    await check({
      ...REFUSED,
      name: 'REST root without a key',
      service: 'rest',
      path: '/rest/v1/',
      as: 'none',
    })
  })

  testWhen(need.service('realtime'))('upgrades a Realtime WebSocket', async () => {
    const query = `apikey=${encodeURIComponent(keys.publishable)}&vsn=1.0.0`
    expect(await upgradeStatus(`/realtime/v1/websocket?${query}`)).toBe(101)
  })

  testWhen(need.service('realtime'))('lets a client join a channel over wss', async () => {
    const client = publishableClient()
    disconnectOnCleanup('the proxy test', client)
    const result = await join(client.channel(uniqueName('proxy')))
    expect(result).toEqual({ status: 'SUBSCRIBED', error: '' })
  })
})
