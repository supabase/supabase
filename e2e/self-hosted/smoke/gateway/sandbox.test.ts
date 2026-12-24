import { beforeAll, expect, test } from 'vitest'

import { dashboardAuthHeaders, gatewayFetch, type GatewayResponse } from '../../helpers/clients.ts'
import { credentialHeaders } from '../../helpers/credentials.ts'
import { psql } from '../../helpers/docker.ts'
import { createFunction, waitForFunction } from '../../helpers/functions.ts'
import { onCleanup, uniqueName, uniqueSqlName } from '../../helpers/names.ts'
import { waitFor } from '../../helpers/ready.ts'
import { describeWhen, need } from '../../helpers/services.ts'
import { send } from '../../helpers/tables.ts'

// Files in Storage, answers of Edge Functions and answers of PostgREST come
// from the same origin as Studio, and their content is up to whoever stored or
// wrote them. The gateway gives each of these answers a Content-Security-Policy
// that sandboxes it when a browser opens it as a page, and leaves the
// Content-Type as the service set it.

const SANDBOX = "default-src 'none'; media-src 'self'; style-src 'unsafe-inline'; sandbox"

// The type without its parameters: a gateway may append a charset.
const mediaType = (response: GatewayResponse) =>
  response.headers.get('content-type')?.split(';')[0].trim().toLowerCase()

function expectSandboxed(response: GatewayResponse, status: number, type?: string): void {
  expect(response.status).toBe(status)
  if (type !== undefined) expect(mediaType(response)).toBe(type)
  expect(response.headers.get('content-security-policy')).toBe(SANDBOX)
}

describeWhen(need.service('storage'))('sandbox on Storage', () => {
  const bucket = uniqueName('sandbox')
  const files = [
    {
      file: 'image.svg',
      type: 'image/svg+xml',
      content: '<svg xmlns="http://www.w3.org/2000/svg"/>',
    },
    { file: 'data.xml', type: 'application/xml', content: '<a/>' },
    // Storage decides itself whether it serves HTML as HTML, so only the policy is checked.
    { file: 'page.html', type: 'text/html', content: '<h1>x</h1>', served: false },
    { file: 'note.txt', type: 'application/rdf+xml', content: '<a/>' },
    { file: 'image.png', type: 'image/png', content: 'not really a png' },
  ]

  beforeAll(async () => {
    onCleanup(`bucket ${bucket}`, async () => {
      await send({ method: 'POST', path: `/storage/v1/bucket/${bucket}/empty`, as: 'secret' })
      const removed = await send({
        method: 'DELETE',
        path: `/storage/v1/bucket/${bucket}`,
        as: 'secret',
      })
      // Storage reports a bucket that was never created with 404 in the body.
      const gone = removed.status === 404 || /"statusCode":"404"/.test(removed.body)
      if (removed.status !== 200 && !gone) throw new Error(`delete answered ${removed.status}`)
    })
    const created = await send({
      method: 'POST',
      path: '/storage/v1/bucket',
      as: 'secret',
      body: JSON.stringify({ id: bucket, name: bucket, public: true }),
    })
    expect(created.status).toBe(200)
    for (const { file, type, content } of files) {
      const uploaded = await send({
        method: 'POST',
        path: `/storage/v1/object/${bucket}/${file}`,
        as: 'secret',
        headers: { 'Content-Type': type },
        body: content,
      })
      expect(uploaded.status, `upload of ${file}`).toBe(200)
    }
  })

  test.each(files)('public $file ($type)', async ({ file, type, served }) => {
    const response = await gatewayFetch(`/storage/v1/object/public/${bucket}/${file}`)
    expectSandboxed(response, 200, served === false ? undefined : type)
  })

  // An S3 client parses every answer of the protocol as XML, errors included.
  test('an S3 protocol error', async () => {
    const response = await gatewayFetch(`/storage/v1/s3/${bucket}`)
    expectSandboxed(response, 403, 'application/xml')
  })
})

const FUNCTION = `
Deno.serve((req) => {
  const type = new URL(req.url).searchParams.get('type') ?? 'text/html'
  return new Response('<h1>x</h1>', { headers: { 'Content-Type': type } })
})
`

describeWhen(need.docker(), need.service('functions'))('sandbox on Edge Functions', () => {
  let path = ''

  beforeAll(async () => {
    const name = await createFunction('sandbox', FUNCTION)
    path = `/functions/v1/${name}`
    await waitForFunction(name)
  })

  test.each([
    { method: 'GET', sent: 'text/html', served: 'text/html' },
    // A browser treats this spelling as HTML too.
    { method: 'GET', sent: 'Text/HTML', served: 'text/html' },
    { method: 'GET', sent: 'image/svg+xml', served: 'image/svg+xml' },
    { method: 'GET', sent: 'application/json', served: 'application/json' },
    { method: 'POST', sent: 'text/html', served: 'text/html' },
  ])('$method $sent', async ({ method, sent, served }) => {
    const response = await gatewayFetch(`${path}?type=${encodeURIComponent(sent)}`, {
      method,
      // With a key, so the case also runs when the stack verifies JWTs.
      headers: await credentialHeaders('publishable'),
    })
    expectSandboxed(response, 200, served)
  })
})

describeWhen(need.docker(), need.service('rest'))('sandbox on REST', () => {
  const fn = uniqueSqlName('page')

  beforeAll(async () => {
    onCleanup(`function public.${fn}`, () =>
      psql(`drop function if exists public.${fn}(); notify pgrst, 'reload schema';`)
    )
    // The function sets the Content-Type of its answer itself.
    await psql(
      `create function public.${fn}() returns text language plpgsql as $$
       begin
         perform set_config('response.headers', '[{"Content-Type": "text/html"}]', true);
         return '<h1>x</h1>';
       end $$;
       grant execute on function public.${fn}() to anon;
       notify pgrst, 'reload schema';`
    )
    await waitFor('PostgREST to load the new function', async () => {
      const response = await send({ path: `/rest/v1/rpc/${fn}`, as: 'publishable' })
      return response.status === 404 ? undefined : true
    })
  })

  test('an RPC that answers with HTML', async () => {
    const response = await send({ path: `/rest/v1/rpc/${fn}`, as: 'publishable' })
    expectSandboxed(response, 200, 'text/html')
  })
})

describeWhen(need.service('studio'))('no sandbox on Studio', () => {
  test('a Studio page keeps its own policy', async () => {
    const response = await gatewayFetch('/project/default', { headers: dashboardAuthHeaders() })
    expect(response.status).toBe(200)
    expect(mediaType(response)).toBe('text/html')
    expect(response.headers.get('content-security-policy')).not.toBe(SANDBOX)
  })
})
