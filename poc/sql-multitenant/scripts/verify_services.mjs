#!/usr/bin/env node
import { randomBytes, randomUUID } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { createClient } from '@supabase/supabase-js'

const projectDir = resolve(import.meta.dirname, '..')
const env = parseEnv(await readFile(resolve(projectDir, '.env.dev'), 'utf8'))
const phase = process.argv.includes('--phase') ? process.argv[process.argv.indexOf('--phase') + 1] : 'all'

function parseEnv(source) {
  return Object.fromEntries(
    source.split(/\r?\n/)
      .map((line) => line.trim())
      .filter((line) => line && !line.startsWith('#'))
      .map((line) => {
        const separator = line.indexOf('=')
        return separator < 0 ? null : [line.slice(0, separator), line.slice(separator + 1)]
      })
      .filter(Boolean)
  )
}

function assert(condition, message) {
  if (!condition) throw new Error(message)
}

function pass(message) {
  console.log(`PASS: ${message}`)
}

function project(suffix) {
  const id = suffix === 'A' ? 'poc-a' : 'poc-b'
  return {
    id,
    base: `http://${id}.localhost:${env.API_GW_PORT}`,
    anonKey: env[`TENANT_${suffix}_ANON_KEY`],
    serviceKey: env[`TENANT_${suffix}_SERVICE_ROLE_KEY`],
    marker: suffix === 'A' ? 'PROJECT_A_ONLY' : 'PROJECT_B_ONLY',
    label: suffix,
  }
}

const A = project('A')
const B = project('B')
const clients = new Set()
const channels = []
const users = []
const temporaryBuckets = []
const temporaryObjects = []
const services = new Map()
const userClients = new Map()

function clientFor(tenant, key = tenant.anonKey) {
  const client = createClient(tenant.base, key, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
      detectSessionInUrl: false,
    },
    realtime: { params: { eventsPerSecond: 50 } },
  })
  clients.add(client)
  return client
}

function adminFor(tenant) {
  if (!services.has(tenant.id)) services.set(tenant.id, clientFor(tenant, tenant.serviceKey))
  return services.get(tenant.id)
}

async function responseJson(url, init = {}) {
  const response = await fetch(url, init)
  const text = await response.text()
  let body = null
  try {
    body = text ? JSON.parse(text) : null
  } catch {
    body = text
  }
  return { response, body }
}

async function assertIdentityRows() {
  for (const tenant of [A, B]) {
    const client = clientFor(tenant)
    const { data, error } = await client
      .from('tenant_probe')
      .select('project_id,marker')
    assert(!error, `${tenant.id} REST query failed: ${error?.message}`)
    assert(data?.length === 1, `${tenant.id} REST returned an unexpected row count`)
    assert(data[0].project_id === tenant.id && data[0].marker === tenant.marker,
      `${tenant.id} REST returned another project's marker`)

    const { data: nearest, error: vectorError } = await client.rpc('nearest_vector_probe', {
      query_embedding: tenant.id === A.id ? '[1,0,0]' : '[0,1,0]',
    })
    assert(!vectorError, `${tenant.id} pgvector RPC failed: ${vectorError?.message}`)
    assert(nearest?.length === 1 && nearest[0].project_id === tenant.id,
      `${tenant.id} pgvector search returned another project`)
  }
  pass('A and B REST queries and pgvector nearest-neighbor RPC return only their own database markers')

  for (const tenant of [A, B]) {
    const { response, body } = await responseJson(`${tenant.base}/graphql/v1`, {
      method: 'POST',
      headers: {
        apikey: tenant.anonKey,
        authorization: `Bearer ${tenant.anonKey}`,
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        query: 'query { tenant_probeCollection(first: 5) { edges { node { project_id marker } } } }',
      }),
    })
    const graphText = JSON.stringify(body)
    assert(response.ok && graphText.includes(tenant.marker),
      `${tenant.id} GraphQL query failed or returned the wrong project marker`)
    assert(!graphText.includes(tenant.id === A.id ? B.marker : A.marker),
      `${tenant.id} GraphQL response exposed another project marker`)
  }
  pass('GraphQL is enabled and returns the isolated A/B schema through the gateway')
}

async function signIn(tenant, email, password) {
  const client = clientFor(tenant)
  const { data, error } = await client.auth.signUp({ email, password })
  assert(!error, `${tenant.id} Auth signup failed: ${error?.message}`)
  assert(data?.user?.id, `${tenant.id} Auth signup returned no user id`)
  const { data: login, error: loginError } = await client.auth.signInWithPassword({ email, password })
  assert(!loginError && login?.user?.id && login?.session?.access_token,
    `${tenant.id} Auth login failed: ${loginError?.message ?? 'no session returned'}`)
  users.push({ tenant, id: login.user.id })
  userClients.set(tenant.id, { client, user: login.user, token: login.session.access_token })
  return userClients.get(tenant.id)
}

async function verifyAuthAndRls() {
  const runId = `${Date.now().toString(36)}-${randomBytes(3).toString('hex')}`
  const email = `poc-${runId}@example.test`
  const password = `${randomBytes(24).toString('base64url')}aA1!`
  const a = await signIn(A, email, password)
  const b = await signIn(B, email, password)
  assert(a.user.id !== b.user.id, 'The same email was synchronized across project Auth databases')

  for (const [tenant, account] of [[A, a], [B, b]]) {
    const { data, error } = await account.client
      .from('tenant_owned_records')
      .insert({ owner_id: account.user.id, project_id: tenant.id, payload: `owner-${tenant.id}` })
      .select('id,project_id,payload')
      .single()
    assert(!error, `${tenant.id} owner-scoped insert failed: ${error?.message}`)
    assert(data?.project_id === tenant.id && data?.payload === `owner-${tenant.id}`,
      `${tenant.id} owner-scoped insert returned unexpected data`)

    const { data: ownRows, error: selectError } = await account.client
      .from('tenant_owned_records')
      .select('id,owner_id,payload')
    assert(!selectError && ownRows?.some((row) => row.owner_id === account.user.id),
      `${tenant.id} user could not read its own row`)

    const { error: forgedOwnerError } = await account.client
      .from('tenant_owned_records')
      .insert({ owner_id: randomUUID(), project_id: tenant.id, payload: 'forged-owner' })
    assert(forgedOwnerError, `${tenant.id} RLS accepted an insert for a different owner`)
  }

  const crossAuth = await fetch(`${B.base}/auth/v1/user`, {
    headers: { apikey: B.anonKey, authorization: `Bearer ${a.token}` },
  })
  assert([401, 403].includes(crossAuth.status), 'Project B accepted a session JWT signed by project A')

  const crossRest = await fetch(`${B.base}/rest/v1/tenant_probe?select=project_id,marker`, {
    headers: { apikey: B.anonKey, authorization: `Bearer ${a.token}` },
  })
  assert(crossRest.status === 401, 'Project B REST accepted a user JWT signed by project A')
  pass('same-email accounts, sessions, owner RLS, and Auth/REST token rejection are isolated A/B')
}

function waitUntil(predicate, label, timeoutMs = 8000) {
  return new Promise((resolvePromise, rejectPromise) => {
    const started = Date.now()
    const timer = setInterval(() => {
      if (predicate()) {
        clearInterval(timer)
        resolvePromise()
      } else if (Date.now() - started > timeoutMs) {
        clearInterval(timer)
        rejectPromise(new Error(`Timed out waiting for ${label}`))
      }
    }, 100)
  })
}

function subscribe(channel, label) {
  return new Promise((resolvePromise, rejectPromise) => {
    const timeout = setTimeout(() => rejectPromise(new Error(`Realtime subscribe timed out: ${label}`)), 15000)
    channel.subscribe((status, error) => {
      if (status === 'SUBSCRIBED') {
        clearTimeout(timeout)
        resolvePromise()
      } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT' || status === 'CLOSED') {
        clearTimeout(timeout)
        rejectPromise(new Error(`Realtime subscribe failed for ${label}: ${status}${error?.message ? ` (${error.message})` : ''}`))
      }
    })
  })
}

async function verifyRealtime() {
  const a = userClients.get(A.id)
  const b = userClients.get(B.id)
  const aSecond = clientFor(A)
  const bClient = b.client
  await aSecond.realtime.setAuth(a.token)
  await a.client.realtime.setAuth(a.token)
  await bClient.realtime.setAuth(b.token)

  const runId = `channel-${randomBytes(6).toString('hex')}`
  const received = { a: [], b: [] }
  const channelsFor = (client, label, userKey) => {
    const channel = client.channel(runId, {
      config: {
        broadcast: { ack: true, self: false },
        presence: { key: userKey },
        postgres_changes_options: { wait: true, timeout: 12000 },
      },
    })
    channel.on('broadcast', { event: 'isolation-probe' }, ({ payload }) => received[label].push(payload))
    channel.on('presence', { event: 'sync' }, () => {})
    channel.on('system', {}, (payload) => received[label].push({ kind: 'system', payload }))
    channel.on('postgres_changes', {
      event: 'INSERT', schema: 'public', table: 'tenant_owned_records',
    }, (payload) => received[label].push({ kind: 'postgres_changes', payload }))
    channels.push(channel)
    return channel
  }

  const aOne = channelsFor(a.client, 'a', `user-a-${a.user.id}`)
  const aTwo = channelsFor(aSecond, 'a', `user-a-second-${a.user.id}`)
  const bOne = channelsFor(bClient, 'b', `user-b-${b.user.id}`)
  await Promise.all([subscribe(aOne, 'A sender'), subscribe(aTwo, 'A receiver'), subscribe(bOne, 'B receiver')])

  const sent = await aOne.send({
    type: 'broadcast', event: 'isolation-probe', payload: { marker: 'A_BROADCAST_ONLY' },
  })
  assert(sent === 'ok', 'Realtime did not acknowledge the A broadcast')
  await waitUntil(() => received.a.some((item) => item.marker === 'A_BROADCAST_ONLY'), 'A broadcast delivery')
  await new Promise((resolvePromise) => setTimeout(resolvePromise, 700))
  assert(!received.b.some((item) => item.marker === 'A_BROADCAST_ONLY'), 'Project B received project A broadcast')

  await aOne.track({ marker: 'A_PRESENCE_ONLY' })
  await waitUntil(() => JSON.stringify(aTwo.presenceState()).includes('A_PRESENCE_ONLY'), 'A presence sync')
  assert(!JSON.stringify(bOne.presenceState()).includes('A_PRESENCE_ONLY'), 'Project B saw project A presence')

  const { client: accountClient, user } = a
  const cdcProbe = `realtime-change-probe-${runId}`
  const { error: insertError } = await accountClient
    .from('tenant_owned_records')
    .insert({ owner_id: user.id, project_id: A.id, payload: cdcProbe })
  assert(!insertError, `Realtime CDC fixture insert failed: ${insertError?.message}`)
  await waitUntil(
    () => received.a.some((item) => item.kind === 'postgres_changes' && item.payload?.new?.payload === cdcProbe),
    'A postgres_changes delivery',
  )
  await new Promise((resolvePromise) => setTimeout(resolvePromise, 700))
  assert(!received.b.some((item) => item.kind === 'postgres_changes' && item.payload?.new?.payload === cdcProbe),
    'Project B received project A database change')
  pass('Realtime WebSocket Broadcast, Presence, and Postgres Changes stay within their project')
}

async function ensureBucket(admin, bucket, isPublic) {
  const { data, error } = await admin.storage.listBuckets()
  assert(!error, `Could not list Storage buckets: ${error?.message}`)
  if (data.some((candidate) => candidate.name === bucket)) return
  const { error: createError } = await admin.storage.createBucket(bucket, { public: isPublic })
  assert(!createError, `Could not create Storage bucket ${bucket}: ${createError?.message}`)
}

async function upload(admin, tenant, bucket, path, content, options = {}) {
  const { data, error } = await admin.storage.from(bucket).upload(path, content, {
    contentType: options.contentType ?? 'text/plain',
    upsert: options.upsert ?? false,
  })
  assert(!error, `${tenant.id} Storage upload failed: ${error?.message}`)
  return data
}

async function readObject(admin, tenant, bucket, path) {
  const { data, error } = await admin.storage.from(bucket).download(path)
  assert(!error && data, `${tenant.id} Storage download failed: ${error?.message}`)
  return Buffer.from(await data.arrayBuffer())
}

async function verifyStorageAndFunctions() {
  const runId = randomBytes(5).toString('hex')
  const privateBucket = `poc-private-${runId}`
  const publicBucket = `poc-public-${runId}`
  const persistentBucket = 'tenant-persistence'
  const imageBytes = Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/wioAAAAASUVORK5CYII=',
    'base64',
  )
  const markers = new Map([[A.id, 'PERSIST_A'], [B.id, 'PERSIST_B']])

  for (const tenant of [A, B]) {
    const admin = adminFor(tenant)
    await ensureBucket(admin, privateBucket, false)
    await ensureBucket(admin, publicBucket, true)
    await ensureBucket(admin, persistentBucket, false)
    temporaryBuckets.push({ tenant, name: privateBucket }, { tenant, name: publicBucket })

    const sameNameContent = Buffer.from(`object belongs to ${tenant.id}`)
    await upload(admin, tenant, privateBucket, 'shared-name.txt', sameNameContent)
    temporaryObjects.push({ tenant, bucket: privateBucket, path: 'shared-name.txt' })
    const downloaded = await readObject(admin, tenant, privateBucket, 'shared-name.txt')
    assert(downloaded.equals(sameNameContent), `${tenant.id} Storage returned the wrong object bytes`)

    await upload(admin, tenant, publicBucket, 'pixel.png', imageBytes, { contentType: 'image/png' })
    temporaryObjects.push({ tenant, bucket: publicBucket, path: 'pixel.png' })

    await upload(admin, tenant, persistentBucket, 'restart-marker.txt', Buffer.from(markers.get(tenant.id)), {
      upsert: true,
    })

    const response = await fetch(
      `${tenant.base}/storage/v1/render/image/public/${publicBucket}/pixel.png?width=1&height=1`,
      { headers: { apikey: tenant.anonKey } },
    )
    assert(response.ok, `${tenant.id} image transformation failed with HTTP ${response.status}`)
    assert((response.headers.get('content-type') ?? '').startsWith('image/'),
      `${tenant.id} image transformation returned no image content type`)
    const transformed = Buffer.from(await response.arrayBuffer())
    assert(transformed.length > 8, `${tenant.id} image transformation returned an empty image`)

    const functionResponse = await fetch(`${tenant.base}/functions/v1/tenant-probe`, {
      headers: { apikey: tenant.anonKey, authorization: `Bearer ${tenant.anonKey}` },
    })
    const functionBody = await functionResponse.json()
    assert(functionResponse.ok && functionBody.project_id === tenant.id && functionBody.marker === tenant.marker,
      `${tenant.id} Edge Function did not query its assigned database`)
  }

  const crossProjectObject = await fetch(`${B.base}/storage/v1/object/${privateBucket}/shared-name.txt`, {
    headers: { apikey: B.anonKey, authorization: `Bearer ${A.serviceKey}` },
  })
  assert(!crossProjectObject.ok, 'Project B Storage accepted project A credentials')

  const spoofUpload = await fetch(`${A.base}/storage/v1/object/${privateBucket}/forwarded-host-probe.txt`, {
    method: 'POST',
    headers: {
      apikey: A.serviceKey,
      authorization: `Bearer ${A.serviceKey}`,
      'content-type': 'text/plain',
      'x-forwarded-host': `poc-b.localhost:${env.API_GW_PORT}`,
    },
    body: 'project-a-forwarded-host-probe',
  })
  assert(spoofUpload.ok, `Gateway did not replace an untrusted forwarded-host header (HTTP ${spoofUpload.status})`)
  temporaryObjects.push({ tenant: A, bucket: privateBucket, path: 'forwarded-host-probe.txt' })
  const spoofedObject = await readObject(adminFor(A), A, privateBucket, 'forwarded-host-probe.txt')
  assert(spoofedObject.toString() === 'project-a-forwarded-host-probe',
    'Storage resolved a client-supplied forwarded-host instead of the validated gateway host')

  const crossFunction = await fetch(`${B.base}/functions/v1/tenant-probe`, {
    headers: { apikey: B.anonKey, authorization: `Bearer ${A.anonKey}` },
  })
  assert(crossFunction.status === 401, 'Project B Edge Function accepted project A JWT')

  // Send the anon key so the probe reaches the route policy instead of stopping at JWT auth (401).
  const hiddenHeaders = { apikey: A.anonKey, authorization: `Bearer ${A.anonKey}` }
  const hiddenRealtimeAdmin = await fetch(`${A.base}/realtime/v1/api/tenants`, { headers: hiddenHeaders })
  const hiddenStorageAdmin = await fetch(`${A.base}/tenants/poc-a`, { headers: hiddenHeaders })
  const hiddenMeta = await fetch(`${A.base}/pg/`, { headers: hiddenHeaders })
  assert(hiddenRealtimeAdmin.status === 404 && hiddenStorageAdmin.status === 404 && hiddenMeta.status === 404,
    'A service administration or metadata route is reachable through the public gateway')

  for (const tenant of [A, B]) {
    const studioPort = tenant === A ? env.STUDIO_A_PORT : env.STUDIO_B_PORT
    const studio = await fetch(`http://127.0.0.1:${studioPort}/api/platform/profile`)
    assert(studio.ok, `${tenant.id} Studio is not responding (HTTP ${studio.status})`)
  }

  pass('Storage/RustFS uploads, project prefixes, transformed images, trusted host routing, Edge Functions, and private Studio/meta routes work')
}

// Storage answers a denied object read with HTTP 400 / NoSuchKey, the same as a missing object,
// so denied and missing objects are indistinguishable to the caller. Measured against poc-a.
const DENIED_STATUS = 400

function storageAs(tenant, token) {
  return createClient(tenant.base, tenant.anonKey, {
    global: { headers: { authorization: `Bearer ${token}` } },
    auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false },
  })
}

// Raw HTTP status, so the check can assert the exact code instead of any error.
async function objectStatus(tenant, bucket, path, token) {
  const response = await fetch(`${tenant.base}/storage/v1/object/${bucket}/${path}`, {
    headers: { apikey: tenant.anonKey, authorization: `Bearer ${token}` },
  })
  await response.body?.cancel()
  return response.status
}

// A real Auth user in the same project with no row in storage_bucket_members.
async function createOutsider(tenant) {
  const email = `outsider-${randomBytes(3).toString('hex')}@example.test`
  const password = `Out-${randomBytes(12).toString('hex')}!aA1`
  const { data, error } = await adminFor(tenant).auth.admin.createUser({ email, password, email_confirm: true })
  assert(!error && data?.user?.id, `${tenant.id} could not create outsider user: ${error?.message}`)
  users.push({ tenant, id: data.user.id })
  const { data: login, error: loginError } = await clientFor(tenant).auth.signInWithPassword({ email, password })
  assert(!loginError && login?.session?.access_token, `${tenant.id} outsider login failed: ${loginError?.message}`)
  return { email, token: login.session.access_token }
}

// A member with the 'viewer' role (membership created by ensure_storage_access.py): may read, may not write or delete.
async function verifyStorageViewerRole() {
  const bucket = 'tenant-a-files'
  const viewerEmail = 'viewer-a@example.test'
  const viewerPassword = env.TENANT_A_VIEWER_PASSWORD
  assert(viewerPassword, 'Viewer password is missing; run scripts/ensure_storage_access.py')

  const { data: login, error: loginError } = await clientFor(A).auth.signInWithPassword({ email: viewerEmail, password: viewerPassword })
  assert(!loginError && login?.session?.access_token, `A viewer login failed: ${loginError?.message}`)
  const storage = storageAs(A, login.session.access_token)

  // The owner's object is the one the viewer must be able to read.
  const path = `viewer-target-${randomBytes(3).toString('hex')}.txt`
  await adminFor(A).storage.from(bucket).upload(path, Buffer.from('for viewers'), { contentType: 'text/plain' })
  temporaryObjects.push({ tenant: A, bucket, path })

  const { data: downloaded, error: readError } = await storage.storage.from(bucket).download(path)
  assert(!readError && downloaded, `A viewer could not read ${bucket}: ${readError?.message}`)

  const { error: uploadError } = await storage.storage.from(bucket)
    .upload(`viewer-write-${randomBytes(3).toString('hex')}.txt`, Buffer.from('x'))
  assert(uploadError, `A viewer uploaded to ${bucket}, but the role is read-only`)

  const { data: removed } = await storage.storage.from(bucket).remove([path])
  assert(!removed?.length, `A viewer deleted an object in ${bucket}, but the role is read-only`)

  pass('Viewer members read their bucket but cannot upload or delete')
}

async function verifyStorageUserAccess() {
  const tokensByTenant = new Map()
  const ownerA = { email: 'owner-a@example.test', bucket: 'tenant-a-files' }
  const ownerB = { email: 'owner-b@example.test', bucket: 'tenant-b-files' }
  const password = env.TENANT_A_STORAGE_USER_PASSWORD
  const passwordB = env.TENANT_B_STORAGE_USER_PASSWORD
  assert(password && passwordB, 'Storage user passwords are missing; run scripts/ensure_storage_access.py')

  const uploaded = []
  for (const [tenant, owner, pwd] of [[A, ownerA, password], [B, ownerB, passwordB]]) {
    const client = clientFor(tenant)
    const { data: login, error: loginError } = await client.auth.signInWithPassword({ email: owner.email, password: pwd })
    assert(!loginError && login?.session?.access_token, `${tenant.id} owner login failed: ${loginError?.message}`)
    const token = login.session.access_token
    tokensByTenant.set(tenant.id, token)

    const path = `download-${randomBytes(3).toString('hex')}.txt`
    const content = Buffer.from(`file for ${owner.bucket}`)
    await adminFor(tenant).storage.from(owner.bucket).upload(path, content, { contentType: 'text/plain' })
    temporaryObjects.push({ tenant, bucket: owner.bucket, path })

    const userStorage = createClient(tenant.base, tenant.anonKey, {
      global: { headers: { authorization: `Bearer ${token}` } },
      auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false },
    })
    clients.add(userStorage)

    const { data: downloaded, error: downloadError } = await userStorage.storage.from(owner.bucket).download(path)
    assert(!downloadError && downloaded, `${tenant.id} owner could not download its own file: ${downloadError?.message}`)
    assert(Buffer.from(await downloaded.arrayBuffer()).equals(content), `${tenant.id} owner downloaded wrong bytes`)

    const { data: listed } = await userStorage.storage.from(owner.bucket).list('')
    assert(listed?.some((item) => item.name === path), `${tenant.id} owner cannot list its bucket`)

    uploaded.push({ tenant, bucket: owner.bucket, path, content })
  }
  pass('Storage users download their own bucket with a JWT')

  // Cross-project: a JWT issued by project A must not read objects stored in project B, and vice versa.
  for (const target of uploaded) {
    const foreignTenant = target.tenant === A ? B : A
    const foreignToken = tokensByTenant.get(foreignTenant.id)
    const crossStatus = await objectStatus(target.tenant, target.bucket, target.path, foreignToken)
    assert(crossStatus === DENIED_STATUS,
      `${foreignTenant.id} token read ${target.tenant.id} object ${target.bucket}/${target.path} (expected HTTP ${DENIED_STATUS}, got ${crossStatus})`)
  }
  pass('JWTs from one project are denied the objects of the other project')

  for (const tenant of [A, B]) {
    const owner = tenant === A ? ownerA : ownerB
    const ownerToken = tokensByTenant.get(tenant.id)
    const ownerStorage = storageAs(tenant, ownerToken)
    const admin = adminFor(tenant)

    // A bucket in the same project that the owner is not a member of.
    const secretBucket = `secret-${tenant.id}-${randomBytes(3).toString('hex')}`
    await ensureBucket(admin, secretBucket, false)
    temporaryBuckets.push({ tenant, name: secretBucket })
    await upload(admin, tenant, secretBucket, 'secret.txt', Buffer.from('secret'))
    temporaryObjects.push({ tenant, bucket: secretBucket, path: 'secret.txt' })
    const foreignStatus = await objectStatus(tenant, secretBucket, 'secret.txt', ownerToken)
    assert(foreignStatus === DENIED_STATUS,
      `${tenant.id} owner read a bucket it is not a member of (expected HTTP ${DENIED_STATUS}, got ${foreignStatus})`)

    // Owner writes with its own JWT (editor role).
    const ownPath = `owner-upload-${randomBytes(3).toString('hex')}.txt`
    const ownContent = Buffer.from(`uploaded by the owner of ${tenant.id}`)
    const { error: ownUploadError } = await ownerStorage.storage.from(owner.bucket)
      .upload(ownPath, ownContent, { contentType: 'text/plain' })
    assert(!ownUploadError, `${tenant.id} owner could not upload with its JWT: ${ownUploadError?.message}`)
    temporaryObjects.push({ tenant, bucket: owner.bucket, path: ownPath })

    // Second user in the same project, authenticated but without membership. Reads an object that exists,
    // so the 400 can only come from the policy, not from a missing key.
    const outsider = await createOutsider(tenant)
    const outsiderRead = await objectStatus(tenant, owner.bucket, ownPath, outsider.token)
    assert(outsiderRead === DENIED_STATUS,
      `${tenant.id} non-member read ${owner.bucket}/${ownPath} (expected HTTP ${DENIED_STATUS}, got ${outsiderRead})`)
    const { error: outsiderUpload } = await storageAs(tenant, outsider.token).storage
      .from(owner.bucket).upload(`outsider-${randomBytes(3).toString('hex')}.txt`, Buffer.from('x'))
    assert(outsiderUpload, `${tenant.id} non-member uploaded to ${owner.bucket}`)

    // Anon (apikey only, no user session) cannot read a private object.
    const anonRead = await objectStatus(tenant, owner.bucket, ownPath, tenant.anonKey)
    assert(anonRead === DENIED_STATUS, `${tenant.id} anon read a private object (expected HTTP ${DENIED_STATUS}, got ${anonRead})`)

    // Signed URL: works within its lifetime, fails after it expires.
    const { data: signed, error: signError } = await ownerStorage.storage.from(owner.bucket).createSignedUrl(ownPath, 60)
    assert(!signError && signed?.signedUrl, `${tenant.id} could not create a signed URL: ${signError?.message}`)
    const signedRes = await fetch(signed.signedUrl)
    assert(signedRes.ok && (await signedRes.text()) === ownContent.toString(),
      `${tenant.id} signed URL did not return the object (HTTP ${signedRes.status})`)

    const { data: short, error: shortError } = await ownerStorage.storage.from(owner.bucket).createSignedUrl(ownPath, 1)
    assert(!shortError && short?.signedUrl, `${tenant.id} could not create a short-lived signed URL`)
    await new Promise((resolve) => setTimeout(resolve, 2000))
    const expiredRes = await fetch(short.signedUrl)
    await expiredRes.body?.cancel()
    assert(expiredRes.status === DENIED_STATUS,
      `${tenant.id} expired signed URL did not return HTTP ${DENIED_STATUS} (got ${expiredRes.status})`)
  }
  pass('Owners upload with their JWT; non-members, anon, and expired signed URLs are denied')
}

async function verifyPersistence() {
  for (const tenant of [A, B]) {
    const { data, error } = await clientFor(tenant)
      .from('tenant_probe')
      .select('project_id,marker')
      .single()
    assert(!error && data?.marker === tenant.marker, `${tenant.id} database marker did not persist after restart`)

    const persisted = await readObject(adminFor(tenant), tenant, 'tenant-persistence', 'restart-marker.txt')
    const expected = tenant === A ? 'PERSIST_A' : 'PERSIST_B'
    assert(persisted.toString() === expected, `${tenant.id} Storage object did not persist across database restart`)

    // Envoy requires a project apikey on every /auth/v1 route; without it the probe gets 401 even when Auth is healthy.
    const health = await fetch(`${tenant.base}/auth/v1/health`, { headers: { apikey: tenant.anonKey } })
    assert(health.ok, `${tenant.id} Auth did not reconnect after database restart`)
  }
  pass('A/B Postgres, Auth, and Storage data remain available after tenant database restarts')
}

async function cleanup() {
  for (const channel of channels) {
    try {
      await channel.unsubscribe()
    } catch {
      // Cleanup should not hide the service assertion that failed.
    }
  }
  for (const { tenant, bucket, path } of temporaryObjects) {
    try {
      await adminFor(tenant).storage.from(bucket).remove([path])
    } catch {
      // Temporary test data is local-only and can be removed with the stack volumes.
    }
  }
  for (const { tenant, name } of temporaryBuckets) {
    try {
      await adminFor(tenant).storage.deleteBucket(name)
    } catch {
      // The bucket might still contain an object after a failed assertion.
    }
  }
  for (const { tenant, id } of users) {
    try {
      await adminFor(tenant).auth.admin.deleteUser(id)
    } catch {
      // Keep the main verification result visible if a local Auth cleanup fails.
    }
  }
  for (const client of clients) {
    try {
      await client.removeAllChannels()
      await client.auth.signOut({ scope: 'local' })
    } catch {
      // Avoid retaining sockets between repeated runs.
    }
  }
}

try {
  assert(phase === 'all' || phase === 'persistence', `Unknown phase: ${phase}`)
  if (phase === 'persistence') {
    await verifyPersistence()
  } else {
    await assertIdentityRows()
    await verifyAuthAndRls()
    await verifyRealtime()
    await verifyStorageAndFunctions()
    await verifyStorageUserAccess()
    await verifyStorageViewerRole()
  }
} catch (error) {
  console.error(`FAIL: ${error instanceof Error ? error.message : String(error)}`)
  process.exitCode = 1
} finally {
  await cleanup()
}
