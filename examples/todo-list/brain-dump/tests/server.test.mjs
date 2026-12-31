import test from 'node:test'
import assert from 'node:assert/strict'
import { createApp } from '../supabase/compute/brain-dump/index.mjs'

const owner = '12345678-1234-1234-1234-123456789abc'
const env = {
  SUPABASE_URL: 'https://test.supabase.co',
  SUPABASE_ANON_KEY: 'sb_publishable_public',
  OPENAI_API_KEY: 'private-openai',
  BRAIN_DUMP_OWNER_ID: owner,
  SUPABASE_SERVICE_ROLE_KEY: 'private-service-role',
}
const task = { title: 'Book dentist', priority: 'medium', due_date: '2026-12-31' }
const jsonResponse = (value, status = 200) => Response.json(value, { status })
const userResponse = (overrides) => jsonResponse({ id: owner, is_anonymous: false, ...overrides })
const completionResponse = (tasks) =>
  jsonResponse({ choices: [{ message: { content: JSON.stringify({ tasks }) } }] })
const request = (
  path = '/api/suggest',
  input = { text: 'Book dentist tomorrow', today: '2026-12-30' },
  headers = {}
) =>
  new Request(`https://app.example${path}`, {
    method: 'POST',
    headers: {
      Authorization: 'Bearer session-token',
      'Content-Type': 'application/json',
      ...headers,
    },
    body: JSON.stringify(input),
  })

test('default configuration is usable without keys and exposes no secrets', async () => {
  const app = createApp({ env: {} })
  const response = await app.fetch(new Request('https://app.example/api/config'))
  assert.deepEqual(await response.json(), { url: null, anonKey: null, ai: false })
  assert.equal((await app.fetch(new Request('https://app.example/health'))).status, 200)
  assert.equal((await app.fetch(request())).status, 503)
})

test('configuration accepts only public Supabase keys', async () => {
  const jwt = (role) =>
    `header.${Buffer.from(JSON.stringify({ role })).toString('base64url')}.signature`
  for (const key of ['sb_secret_private', jwt('service_role'), 'invalid', jwt('authenticated')]) {
    const app = createApp({ env: { ...env, SUPABASE_ANON_KEY: key } })
    const config = await (await app.fetch(new Request('https://app.example/api/config'))).json()
    assert.deepEqual(config, { url: env.SUPABASE_URL, anonKey: null, ai: false })
  }
  const app = createApp({ env: { ...env, SUPABASE_ANON_KEY: jwt('anon') } })
  const response = await app.fetch(new Request('https://app.example/api/config'))
  const body = await response.text()
  assert.equal(JSON.parse(body).ai, true)
  assert.ok(!body.includes('private-'))
})

test('unsafe project URLs are omitted and do not enter the CSP', async () => {
  for (const url of [
    'javascript:alert(1)',
    'https://name:password@test.supabase.co',
    'https://test.supabase.co/path',
    'https://test.supabase.co/?x=1',
    'http://remote.example',
  ]) {
    const response = await createApp({ env: { ...env, SUPABASE_URL: url } }).fetch(
      new Request('https://app.example/api/config')
    )
    assert.equal((await response.json()).url, null)
    assert.ok(!response.headers.get('content-security-policy').includes(url))
  }
})

test('service handles both gateway paths and uses a fixed asset allowlist', async () => {
  const app = createApp({ env })
  for (const base of ['', '/compute/v1/brain-dump']) {
    assert.equal(
      await (await app.fetch(new Request(`https://app.example${base}/health`))).text(),
      'ready'
    )
    assert.equal(
      (await app.fetch(new Request(`https://app.example${base}/api/config`))).status,
      200
    )
    for (const [file, type] of [
      ['', 'text/html'],
      ['style.css', 'text/css'],
      ['store.js', 'text/javascript'],
      ['app.js', 'text/javascript'],
    ]) {
      const asset = await app.fetch(new Request(`https://app.example${base}/${file}`))
      assert.equal(asset.status, 200)
      assert.ok(asset.headers.get('content-type').startsWith(type))
      assert.ok((await asset.text()).length > 0)
    }
    for (const file of [
      'index.mjs',
      '../config.toml',
      '%2e%2e%2fconfig.toml',
      'scripts/serve.mjs',
    ]) {
      assert.equal((await app.fetch(new Request(`https://app.example${base}/${file}`))).status, 404)
    }
  }
  const response = await app.fetch(new Request('https://app.example/compute/v1/brain-dump'))
  assert.equal(response.status, 308)
  assert.equal(response.headers.get('location'), '/compute/v1/brain-dump/')
  const csp = response.headers.get('content-security-policy')
  assert.match(
    csp,
    /connect-src 'self' https:\/\/esm.sh https:\/\/test.supabase.co wss:\/\/test.supabase.co/
  )
  assert.ok(!csp.includes('unsafe-inline'))
  assert.equal(
    (await app.fetch(new Request('https://app.example/health', { method: 'HEAD' }))).body,
    null
  )
})

test('suggestions validate input before calling external services', async () => {
  let calls = 0
  const app = createApp({
    env,
    fetch: async () => {
      calls++
      throw new Error('Unexpected')
    },
  })
  for (const input of [
    null,
    {},
    { text: ' ', today: '2026-12-30' },
    { text: 'x'.repeat(3001), today: '2026-12-30' },
    { text: 'Task', today: '2026-02-30' },
  ]) {
    assert.equal((await app.fetch(request('/api/suggest', input))).status, 400)
  }
  assert.equal(
    (await app.fetch(request('/api/suggest', undefined, { Authorization: '' }))).status,
    401
  )
  assert.equal(
    (await app.fetch(request('/api/suggest', undefined, { 'Content-Type': 'text/plain' }))).status,
    415
  )
  assert.equal(
    (await app.fetch(request('/api/suggest', { text: 'x'.repeat(15000), today: '2026-12-30' })))
      .status,
    400
  )
  assert.equal(calls, 0)
})

test('relative assets and API requests work when the gateway strips a slashless launch path', async () => {
  const app = createApp({ env: {} })
  for (const browserUrl of [
    'https://app.example/compute/v1/brain-dump',
    'https://app.example/compute/v1/brain-dump/',
    'http://127.0.0.1:3000/',
  ]) {
    const response = await app.fetch(new Request(`${new URL(browserUrl).origin}/`))
    const html = await response.text()
    const basePath = html.match(/<base\s+href="([^"]+)"\s*\/?>/)?.[1]
    assert.equal(basePath, '/compute/v1/brain-dump/')
    assert.match(response.headers.get('content-security-policy'), /base-uri 'self'/)
    const documentBase = new URL(basePath, browserUrl)
    for (const relativePath of ['./style.css', './store.js', './app.js', './api/config']) {
      const browserRequest = new URL(relativePath, documentBase)
      assert.equal(browserRequest.origin, new URL(browserUrl).origin)
      assert.ok(browserRequest.pathname.startsWith('/compute/v1/brain-dump/'))
      const stripped = new URL(browserRequest)
      stripped.pathname = stripped.pathname.slice('/compute/v1/brain-dump'.length)
      assert.equal((await app.fetch(new Request(stripped))).status, 200)
      assert.equal((await app.fetch(new Request(browserRequest))).status, 200)
    }
  }
})

test('AI is restricted to the verified non-anonymous owner', async () => {
  for (const user of [
    { id: '87654321-1234-1234-1234-123456789abc' },
    { is_anonymous: true },
    { is_anonymous: undefined },
  ]) {
    let calls = 0
    const app = createApp({
      env,
      fetch: async () => {
        calls++
        return userResponse(user)
      },
    })
    assert.equal((await app.fetch(request())).status, 403)
    assert.equal(calls, 1)
  }
  const app = createApp({ env, fetch: async () => jsonResponse({ message: 'invalid' }, 401) })
  assert.equal((await app.fetch(request())).status, 401)
})

test('verified suggestions use structured output and send only the draft and date', async () => {
  const calls = []
  const app = createApp({
    env,
    fetch: async (url, options) => {
      calls.push({ url, options })
      return calls.length === 1 ? userResponse() : completionResponse([task])
    },
  })
  const response = await app.fetch(request('/compute/v1/brain-dump/api/suggest'))
  assert.deepEqual(await response.json(), { tasks: [task] })
  assert.equal(calls[0].url, `${env.SUPABASE_URL}/auth/v1/user`)
  assert.equal(calls[0].options.headers.Authorization, 'Bearer session-token')
  assert.equal(calls[1].url, 'https://api.openai.com/v1/chat/completions')
  assert.equal(calls[1].options.headers.Authorization, 'Bearer private-openai')
  const body = JSON.parse(calls[1].options.body)
  assert.equal(body.response_format.json_schema.strict, true)
  assert.equal(body.store, false)
  assert.deepEqual(JSON.parse(body.messages[1].content), {
    text: 'Book dentist tomorrow',
    today: '2026-12-30',
  })
  assert.ok(!calls[1].options.body.includes(owner))
  assert.ok(!calls[1].options.body.includes('session-token'))
})

test('malformed model output and upstream failures fail safely', async () => {
  const badTasks = [
    [{ ...task, due_date: '2026-02-30' }],
    [{ ...task, title: 'x'.repeat(201) }],
    [{ ...task, priority: 'urgent' }],
    Array(21).fill(task),
  ]
  for (const tasks of badTasks) {
    const app = createApp({
      env,
      fetch: async (url) => (url.includes('/auth/') ? userResponse() : completionResponse(tasks)),
    })
    const response = await app.fetch(request())
    assert.equal(response.status, 502)
    assert.equal(typeof (await response.json()).error, 'string')
  }
  for (const failAtAuth of [true, false]) {
    const app = createApp({
      env,
      fetch: async (url) => {
        if (!failAtAuth && url.includes('/auth/')) return userResponse()
        throw new Error('private upstream details')
      },
    })
    const response = await app.fetch(request())
    assert.equal(response.status, 502)
    assert.ok(!(await response.text()).includes('private upstream details'))
  }
})

test('owner request budget limits repeated paid requests', async () => {
  let completions = 0
  const app = createApp({
    env,
    fetch: async (url) => {
      if (url.includes('/auth/')) return userResponse()
      completions++
      return completionResponse([task])
    },
  })
  for (let count = 0; count < 5; count++) assert.equal((await app.fetch(request())).status, 200)
  assert.equal((await app.fetch(request())).status, 429)
  assert.equal(completions, 5)
})

test('only one paid generation can run at a time', async () => {
  let release
  let started
  const began = new Promise((resolve) => {
    started = resolve
  })
  const app = createApp({
    env,
    fetch: async (url) => {
      if (url.includes('/auth/')) return userResponse()
      started()
      return new Promise((resolve) => {
        release = () => resolve(completionResponse([task]))
      })
    },
  })
  const first = app.fetch(request())
  await began
  assert.equal((await app.fetch(request())).status, 429)
  release()
  assert.equal((await first).status, 200)
})
