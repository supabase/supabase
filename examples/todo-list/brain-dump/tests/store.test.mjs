import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'

const source = await readFile(
  new URL('../supabase/compute/brain-dump/store.js', import.meta.url),
  'utf8'
)
const clientModule =
  'data:text/javascript,' +
  encodeURIComponent(
    'export const createClient = (...args) => globalThis.brainDumpTestClient(...args)'
  )
const { connect } = await import(
  'data:text/javascript;base64,' +
    Buffer.from(
      source.replace('https://esm.sh/@supabase/supabase-js@2.104.1?bundle', clientModule)
    ).toString('base64')
)

function browser(t, config = { url: null, anonKey: null, ai: false }) {
  const saved = new Map()
  const descriptor = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
      getItem: (key) => saved.get(key) ?? null,
      setItem: (key, value) => saved.set(key, value),
    },
  })
  t.after(() => {
    if (descriptor) Object.defineProperty(globalThis, 'localStorage', descriptor)
    else delete globalThis.localStorage
    delete globalThis.brainDumpTestClient
  })
  t.mock.method(globalThis, 'fetch', async () => Response.json(config))
  return saved
}

function authClient() {
  let callback
  const channels = []
  const client = {
    auth: {
      onAuthStateChange(fn) {
        callback = fn
        return { data: { subscription: { unsubscribe() {} } } }
      },
      async getSession() {
        return { data: { session: null } }
      },
      async signInWithPassword({ email }) {
        const session = {
          access_token: `token:${email}`,
          user: { id: email, email, is_anonymous: false },
        }
        callback('SIGNED_IN', session)
        return { data: { session } }
      },
      async signOut() {
        callback('SIGNED_OUT', null)
        return {}
      },
      stopAutoRefresh() {},
    },
    realtime: { async setAuth() {} },
    channel() {
      const listeners = []
      const channel = {
        on(_type, filter, fn) {
          listeners.push({ filter, fn })
          return channel
        },
        subscribe(fn) {
          fn('SUBSCRIBED')
          return channel
        },
        emit(event, old) {
          listeners
            .filter((item) => item.filter.event === event)
            .forEach((item) => item.fn({ old }))
        },
      }
      channels.push(channel)
      return channel
    },
    async removeChannel() {},
  }
  globalThis.brainDumpTestClient = () => client
  return { client, channels }
}

test('local tasks seed once, persist edits, and validate atomic batches', async (t) => {
  const saved = browser(t)
  const errors = []
  const store = await connect(
    () => {},
    (error) => errors.push(error)
  )
  t.after(() => store.destroy())
  const initial = await store.list()
  assert.equal(initial.length, 5)
  assert.equal(initial.filter((task) => task.completed).length, 1)
  assert.equal(store.session().mode, 'local')
  await store.update(initial[0].id, { title: 'Revised task', completed: true, due_date: null })
  await assert.rejects(store.add([{ title: 'Valid' }, { title: '' }]), /title/)
  await assert.rejects(store.update(initial[0].id, { title: null }), /title/)
  await assert.rejects(store.add([{ title: 'Wrong date', due_date: '2027-02-29' }]), /date/)
  await assert.rejects(store.add(Array.from({ length: 21 }, () => ({ title: 'Too many' }))), /20/)
  await store.add([{ title: '  A new task  ', priority: 'high' }])
  const second = await connect()
  t.after(() => second.destroy())
  const restored = await second.list()
  assert.equal(restored.length, 6)
  assert.equal(restored[0].title, 'A new task')
  assert.equal(restored.find((task) => task.id === initial[0].id).title, 'Revised task')
  for (const task of restored) await second.remove(task.id)
  const empty = await connect()
  t.after(() => empty.destroy())
  assert.deepEqual(await empty.list(), [])
  assert.equal(JSON.parse(saved.get('brain-dump.tasks.v1')).length, 0)
  assert.deepEqual(errors, [])
})

test('local tasks remain available when config fails or storage is unavailable', async (t) => {
  browser(t)
  globalThis.fetch.mock.mockImplementation(async () => {
    throw new TypeError('offline')
  })
  const errors = []
  globalThis.localStorage.setItem = () => {
    throw new Error('blocked')
  }
  const store = await connect(
    () => {},
    (error) => errors.push(error)
  )
  t.after(() => store.destroy())
  await store.add([{ title: 'Available offline' }])
  assert.equal((await store.list())[0].title, 'Available offline')
  await assert.rejects(store.signIn('person@example.com', 'password'), /unavailable/)
  assert.ok(errors.some((error) => error.includes('Browser storage')))
  assert.ok(errors.some((error) => error.includes('Cloud connection unavailable')))
})

test('cloud requests use captured tokens, reject stale results, and keep local tasks separate', async (t) => {
  browser(t, { url: 'https://project.example', anonKey: 'public-key', ai: true })
  const { channels } = authClient()
  let changes = 0
  const store = await connect(() => {
    changes++
  })
  t.after(() => store.destroy())
  await store.signIn('first', 'password')
  assert.equal(channels.length, 1)
  assert.equal(store.session().mode, 'user')
  assert.equal(store.session().ai, true)
  let release
  let pending = false
  const requests = []
  globalThis.fetch.mock.mockImplementation(async (url, options) => {
    requests.push({ url, options })
    if (pending)
      return new Promise((resolve) => {
        release = resolve
      })
    return options.method
      ? new Response(null, { status: 204 })
      : Response.json([{ id: 'own-task', title: 'Cloud task' }])
  })
  assert.equal((await store.list()).length, 1)
  const latest = channels.at(-1)
  const beforeForeign = changes
  latest.emit('DELETE', { id: 'other-task' })
  assert.equal(changes, beforeForeign)
  latest.emit('DELETE', { id: 'own-task' })
  assert.equal(changes, beforeForeign + 1)
  await store.add([{ title: 'Private task' }])
  assert.equal(requests.at(-1).options.headers.Authorization, 'Bearer token:first')
  assert.equal(JSON.parse(requests.at(-1).options.body)[0].user_id, 'first')
  pending = true
  const staleList = store.list()
  await store.signIn('second', 'password')
  release(Response.json([{ id: 'old-account-task' }]))
  await assert.rejects(staleList, /account changed/)
  await store.signOut()
  assert.equal(store.session().mode, 'local')
  assert.equal((await store.list()).length, 5)
  assert.equal(store.session().ai, false)
})

test('cloud list reads every server-capped page in stable order', async (t) => {
  browser(t, { url: 'https://project.example', anonKey: 'public-key', ai: false })
  authClient()
  const store = await connect()
  t.after(() => store.destroy())
  await store.signIn('first', 'password')
  const ranges = []
  globalThis.fetch.mock.mockImplementation(async (url, options) => {
    assert.ok(url.includes('order=created_at.desc,id.desc'))
    assert.equal(options.headers.Prefer, 'count=exact')
    ranges.push(options.headers.Range)
    const index = Number(options.headers.Range.split('-')[0])
    return Response.json([{ id: String(index) }], {
      status: 206,
      headers: { 'Content-Range': `${index}-${index}/3` },
    })
  })
  assert.deepEqual(
    (await store.list()).map((task) => task.id),
    ['0', '1', '2']
  )
  assert.deepEqual(ranges, ['0-499', '1-500', '2-501'])
})
