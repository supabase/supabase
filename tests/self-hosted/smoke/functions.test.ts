import { FunctionsFetchError } from '@supabase/supabase-js'
import { beforeAll, describe, expect, test } from 'vitest'

import {
  gatewayFetch,
  parseJson,
  publishableClient,
  type GatewayResponse,
} from '../helpers/clients.ts'
import { credentialHeaders } from '../helpers/credentials.ts'
import { compose, composeOrThrow, containerRestarts, stackContainers } from '../helpers/docker.ts'
import { keys, redact, stackVar } from '../helpers/env.ts'
import { createFunction, routerVerifiesJwt, waitForFunction } from '../helpers/functions.ts'
import { ANSWER_TIMEOUT_MS, RETRY_UNANSWERED } from '../helpers/hello.ts'
import { mintHs256 } from '../helpers/jwt.ts'
import { uniqueName } from '../helpers/names.ts'
import { waitFor, waitForGateway } from '../helpers/ready.ts'
import { expectRestart } from '../helpers/restarts.ts'
import { describeWhen, hasService, need, testWhen, type Unmet } from '../helpers/services.ts'
import { sessionToken } from '../helpers/users.ts'

// Edge Functions behind the router that ships in `volumes/functions/main`. The
// router starts a worker per function and answers itself when a request can't
// end in the function's own response. Each of those answers has a public error
// code: in the `sb-error-code` header and in a JSON body, with CORS headers of
// the router's own, so that a page on any origin can read why its call failed.

// A request for a function comes from a page on this origin, as a browser
// sends it.
const ORIGIN = 'https://app.example.com'

// Below the default timeout of a test, so a request without an answer fails
// as that, and is over before the next test starts.
const REQUEST_TIMEOUT_MS = 25_000

const HELLO = { message: 'Hello from Edge Functions!' }

/** A request for a function with the publishable key. */
async function invoke(name: string, timeoutMs = REQUEST_TIMEOUT_MS): Promise<GatewayResponse> {
  return gatewayFetch(`/functions/v1/${name}`, {
    headers: { Origin: ORIGIN, ...(await credentialHeaders('publishable')) },
    timeoutMs,
  })
}

const listed = (value: string | null): string[] =>
  (value ?? '')
    .split(',')
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean)

const mediaType = (response: GatewayResponse): string =>
  (response.headers.get('content-type') ?? '').split(';')[0].trim().toLowerCase()

interface RouterError {
  status: number
  code: string
  message: string
}

/** The parts of a response that make up an error of the router. */
function routerError(response: GatewayResponse) {
  return {
    status: response.status,
    code: response.headers.get('sb-error-code'),
    type: mediaType(response),
    body: parseJson(response),
    allowOrigin: response.headers.get('access-control-allow-origin'),
    allowHeaders: listed(response.headers.get('access-control-allow-headers')),
    exposesTheCode: listed(response.headers.get('access-control-expose-headers')).includes(
      'sb-error-code'
    ),
  }
}

/**
 * What `routerError()` gives for an error of the router. `allowHeaders` shows
 * whose CORS headers these are: the CORS handling of a gateway leaves that
 * header off everything but the answer to a preflight.
 */
function expectedError({ status, code, message }: RouterError, more: object = {}) {
  return {
    status,
    code,
    type: 'application/json',
    body: { code, message, ...more },
    allowOrigin: '*',
    allowHeaders: ['authorization', 'x-client-info', 'apikey'],
    exposesTheCode: true,
  }
}

const NOT_FOUND: RouterError = {
  status: 404,
  code: 'NOT_FOUND',
  message: 'Requested function was not found',
}

// With the Docker tier the value comes from the running container, so it is
// read once, before the groups below are registered. When the container
// can't be asked, `.env` decides, and the file still lists its tests.
// The value picks the tests that run, so a test of its own compares it with
// `.env`: a compose file that drops the setting would only skip tests.
const verifiesJwt =
  hasService('functions') &&
  (await routerVerifiesJwt().catch(() => stackVar('FUNCTIONS_VERIFY_JWT') === 'true'))
const needTokenCheck = (): Unmet =>
  verifiesJwt ? null : 'FUNCTIONS_VERIFY_JWT is off: the router asks for no token'
const needNoTokenCheck = (): Unmet =>
  verifiesJwt ? 'FUNCTIONS_VERIFY_JWT is on: the router refuses a request without a token' : null

// A token whose header names an algorithm and whose signature fits no key.
const encoded = (value: object) => Buffer.from(JSON.stringify(value)).toString('base64url')
const unverifiable = (alg: string) => `${encoded({ alg })}.${encoded({})}.AA`

interface TokenCase extends RouterError {
  /** What the request carries in `Authorization: Bearer`, if anything. */
  token?: string | (() => string)
  sends: string
}

const refusal = (code: string, message: string): RouterError => ({ status: 401, code, message })

const TOKEN_CASES: TokenCase[] = [
  {
    ...refusal('UNAUTHORIZED_NO_AUTH_HEADER', 'Missing authorization header'),
    sends: 'no token',
  },
  {
    ...refusal('UNAUTHORIZED_INVALID_JWT_FORMAT', 'Invalid JWT format'),
    sends: 'a token that is not a JWT',
    token: 'not-a-jwt',
  },
  {
    ...refusal('UNAUTHORIZED_UNSUPPORTED_TOKEN_ALGORITHM', 'Unsupported JWT algorithm HS512'),
    sends: 'a token with an algorithm the router does not take',
    token: unverifiable('HS512'),
  },
  {
    ...refusal('UNAUTHORIZED_LEGACY_JWT', 'Invalid JWT'),
    sends: 'an HS256 token with a wrong signature',
    token: unverifiable('HS256'),
  },
  {
    ...refusal('UNAUTHORIZED_ASYMMETRIC_JWT', 'Invalid JWT'),
    sends: 'an ES256 token with a wrong signature',
    token: unverifiable('ES256'),
  },
  {
    // Signed with the stack's own secret, so only its date is wrong.
    ...refusal('UNAUTHORIZED_LEGACY_JWT', 'Invalid JWT'),
    sends: 'an HS256 token that has expired',
    token: () => mintHs256('anon', { expiresInSeconds: -3600 }),
  },
]

const bearer = (token: string) => ({ Authorization: `Bearer ${token}` })

// What a request can carry that the router lets through when it verifies
// tokens. The gateway turns an `sb_` key into a token for the router.
const ACCEPTED: {
  sends: string
  headers: () => Record<string, string> | Promise<Record<string, string>>
}[] = [
  { sends: "a user's session token", headers: async () => bearer(await sessionToken()) },
  { sends: 'a legacy key as the token', headers: () => bearer(keys.legacy.anon) },
  { sends: 'an sb_ key in apikey', headers: () => credentialHeaders('publishable') },
  {
    sends: 'an sb_ key in Authorization',
    headers: () => credentialHeaders('publishable as bearer only'),
  },
]

interface WorkerCase extends RouterError {
  /** What the function does. */
  does: string
  /** `index.ts` of the function. */
  source: string
}

const LOGS = '(please check logs)'

const WORKER_ERRORS: WorkerCase[] = [
  {
    status: 503,
    code: 'BOOT_ERROR',
    message: `Function failed to start ${LOGS}`,
    does: 'does not compile',
    source: `const broken = ;\nDeno.serve(() => new Response('unexpected'))\n`,
  },
  {
    // An error outside the handler ends the worker before it serves anything.
    // An error inside a handler doesn't end it: the worker answers with a 500
    // of its own, which is EDGE_FUNCTION_ERROR below.
    status: 500,
    code: 'WORKER_ERROR',
    message: `Function exited due to an error ${LOGS}`,
    does: 'throws while it loads',
    source: `throw new Error('thrown on purpose by a test')\nDeno.serve(() => new Response('unexpected'))\n`,
  },
  {
    // The pause is part of the case. A module that fails the moment it loads
    // can be gone before the text of its error has reached the router, and
    // without that text the router reports WORKER_ERROR. After a short pause
    // the RangeError arrives whole.
    status: 500,
    code: 'INVALID_RESPONSE_STATUS_CODE',
    message: `Function returned an invalid HTTP status code ${LOGS}`,
    does: 'builds a response with the status 700',
    source:
      `await new Promise((resolve) => setTimeout(resolve, 100))\n` +
      `new Response(null, { status: 700 })\n` +
      `Deno.serve(() => new Response('unexpected'))\n`,
  },
]

const RESOURCE_LIMIT: RouterError = {
  status: 546,
  code: 'WORKER_RESOURCE_LIMIT',
  message: `Function failed due to not having enough compute resources ${LOGS}`,
}

// Neither function gets as far as serving. The limit has to end the worker
// while the request still waits for it, so the answer can only be the
// router's. The loop and the allocation are finite: a runtime without the
// limit ends in a wrong answer, not in a request that hangs.
const RESOURCE_LIMITS: WorkerCase[] = [
  {
    ...RESOURCE_LIMIT,
    does: 'uses the CPU without a pause',
    source:
      `const end = Date.now() + 10000\n` +
      `while (Date.now() < end) {}\n` +
      `Deno.serve(() => new Response('the CPU limit did not stop the worker'))\n`,
  },
  {
    ...RESOURCE_LIMIT,
    does: 'allocates more memory than a worker may have',
    source:
      `const blocks = []\n` +
      `for (let i = 0; i < 48; i++) blocks.push(new Uint8Array(8 * 1024 * 1024).fill(1))\n` +
      `Deno.serve(() => new Response('the memory limit did not stop the worker: ' + blocks.length))\n`,
  },
]

// The stack starts the runtime with a request idle timeout of 150 seconds.
const IDLE_TIMEOUT: WorkerCase = {
  status: 504,
  code: 'IDLE_TIMEOUT',
  message: 'Request idle timeout limit (150s) reached',
  does: 'sends nothing for 180 seconds',
  source:
    `Deno.serve(async () => {\n` +
    `  await new Promise((resolve) => setTimeout(resolve, 180000))\n` +
    `  return new Response('the idle timeout did not end the request')\n` +
    `})\n`,
}

/** Writes the function of a case, calls it once and checks the router's error. */
async function expectWorkerError(row: WorkerCase, timeoutMs?: number): Promise<void> {
  const name = await createFunction(row.code.toLowerCase().replaceAll('_', '-'), row.source)
  // No wait for the function first: it never answers, and the request that
  // starts its worker is the one that gets the error.
  expect(routerError(await invoke(name, timeoutMs))).toEqual(expectedError(row))
}

// The two heap gauges the runtime reports for its own workers.
const HEAP_GAUGES = ['edge_functions_heap_used_bytes', 'edge_functions_heap_external_bytes']

// Runs in the Studio container, which is on the stack's network and has Node.
const SCRAPE = `
const url = 'http://functions:9000/_internal/metrics'
const get = await fetch(url, { signal: AbortSignal.timeout(5000) })
const body = await get.text()
const post = await fetch(url, { method: 'POST', signal: AbortSignal.timeout(5000) })
console.log(JSON.stringify({
  status: get.status,
  type: get.headers.get('content-type'),
  body,
  postStatus: post.status,
  postAllow: post.headers.get('allow'),
}))
`

describeWhen(need.service('functions'))('Edge Functions', () => {
  let restartsAtStart = 0

  beforeAll(async () => {
    if (need.docker() === null) restartsAtStart = await containerRestarts('functions')
  })

  describe('invoke', () => {
    test('hello answers a client with the publishable key', RETRY_UNANSWERED, async () => {
      const { data, error } = await publishableClient().functions.invoke('hello', {
        body: {},
        timeout: ANSWER_TIMEOUT_MS,
      })
      // The words that mark a request without an answer, see RETRY_UNANSWERED.
      if (error instanceof FunctionsFetchError) throw new Error('POST hello got no response')
      expect(error === null ? null : redact(`${error.name}: ${error.message}`)).toBeNull()
      expect(data).toEqual(HELLO)
    })

    testWhen(need.docker())('a function that answers has no error code', async () => {
      const name = await createFunction('ok', `Deno.serve(() => Response.json({ ok: true }))\n`)
      await waitForFunction(name)
      const response = await invoke(name)
      expect(response.status).toBe(200)
      expect(parseJson(response)).toEqual({ ok: true })
      expect(response.headers.get('sb-error-code')).toBeNull()
    })
  })

  describe('router errors', () => {
    test.each([
      { name: uniqueName('missing'), what: 'a function that does not exist' },
      { name: 'main', what: 'the router itself, which is not a function' },
    ])('NOT_FOUND (404) for $what', async ({ name }) => {
      expect(routerError(await invoke(name))).toEqual(expectedError(NOT_FOUND))
    })
  })

  // The runtime's metrics are for a collector on the stack's network. From
  // outside, their path looks like a function that does not exist.
  describe('metrics', () => {
    const answer = (response: GatewayResponse) => ({
      status: response.status,
      body: response.body,
      ...Object.fromEntries(
        [
          'content-type',
          'sb-error-code',
          'access-control-allow-origin',
          'access-control-allow-headers',
          'access-control-expose-headers',
          'content-security-policy',
        ].map((header) => [header, response.headers.get(header)])
      ),
    })

    test('the gateway answers for the metrics path like the router for a missing function', async () => {
      const blocked = await gatewayFetch('/functions/v1/_internal/metrics', { timeoutMs: 5000 })
      const missing = await invoke(uniqueName('missing'))
      expect(blocked.status).toBe(404)
      expect(parseJson(blocked)).toEqual({ code: NOT_FOUND.code, message: NOT_FOUND.message })
      expect(answer(blocked)).toEqual(answer(missing))
    })

    testWhen(need.docker(), need.service('studio'))(
      'a service on the stack network can scrape them',
      async () => {
        const scrape = JSON.parse(
          await composeOrThrow([
            'exec',
            '-T',
            'studio',
            'node',
            '--input-type=module',
            '-e',
            SCRAPE,
          ])
        ) as { status: number; type: string; body: string; postStatus: number; postAllow: string }

        expect(scrape.status).toBe(200)
        expect(scrape.type).toMatch(/^text\/plain; version=0\.0\.4\b/)
        // A line without its help text or its value.
        const head = (line: string) =>
          line.startsWith('# HELP ')
            ? line.split(' ').slice(0, 3).join(' ')
            : line.startsWith('#')
              ? line
              : line.split(' ')[0]
        // Two lines describe a gauge. Then one sample for the router's worker
        // and one for the worker that collects the logs.
        for (const gauge of HEAP_GAUGES) {
          const lines = scrape.body.split('\n').filter((line) => line.includes(gauge))
          expect(lines.map(head)).toEqual([
            `# HELP ${gauge}`,
            `# TYPE ${gauge} gauge`,
            `${gauge}{worker="main"}`,
            `${gauge}{worker="event"}`,
          ])
        }
        // Read only.
        expect(scrape.postStatus).toBe(405)
        expect(scrape.postAllow).toBe('GET')
      }
    )
  })

  testWhen(need.docker())('the router has the FUNCTIONS_VERIFY_JWT of .env', async () => {
    expect(await routerVerifiesJwt()).toBe(stackVar('FUNCTIONS_VERIFY_JWT') === 'true')
  })

  // The router refuses a request before it looks for the function, so these
  // need no function of their own.
  describeWhen(needTokenCheck())('authentication', () => {
    test.each(TOKEN_CASES)('$code (401) for $sends', async ({ token, sends: _sends, ...error }) => {
      const value = typeof token === 'function' ? token() : token
      const response = await gatewayFetch('/functions/v1/hello', {
        headers: { Origin: ORIGIN, ...(value === undefined ? {} : bearer(value)) },
      })
      // `msg` repeats the message for clients from before the error codes.
      expect(routerError(response)).toEqual(expectedError(error, { msg: error.message }))
    })
  })

  // A function that asks for nothing itself: whether a request reaches it is
  // the router's decision alone.
  describeWhen(need.docker())('requests the router passes on', () => {
    let path = ''
    const call = (headers: Record<string, string>, method = 'GET') =>
      gatewayFetch(path, { method, headers: { Origin: ORIGIN, ...headers } })
    const reachedTheFunction = (response: GatewayResponse) => ({
      status: response.status,
      code: response.headers.get('sb-error-code'),
      body: response.status === 200 ? parseJson(response) : null,
    })
    const REACHED = { status: 200, code: null, body: { open: true } }

    beforeAll(async () => {
      const name = await createFunction('open', `Deno.serve(() => Response.json({ open: true }))\n`)
      path = `/functions/v1/${name}`
      await waitForFunction(name)
    })

    // With and without FUNCTIONS_VERIFY_JWT. With it, these are the tokens
    // that the router verifies and accepts.
    test.each(ACCEPTED)('a request with $sends', async ({ headers }) => {
      expect(reachedTheFunction(await call(await headers()))).toEqual(REACHED)
    })

    // A browser sends no token with a preflight, so the router asks for none.
    test('a preflight without a token', async () => {
      const preflight = await call({ 'Access-Control-Request-Method': 'POST' }, 'OPTIONS')
      expect(reachedTheFunction(preflight)).toEqual(REACHED)
    })

    // What the router refuses in the group above when it verifies tokens.
    describeWhen(needNoTokenCheck())('without a check of the token', () => {
      test.each([
        { sends: 'no token', headers: {} },
        { sends: 'a token that is not a JWT', headers: bearer('not-a-jwt') },
      ])('a request with $sends', async ({ headers }) => {
        expect(reachedTheFunction(await call(headers))).toEqual(REACHED)
      })
    })
  })

  describeWhen(need.docker())('worker errors', () => {
    test.each(WORKER_ERRORS)('$code ($status) for a function that $does', (row) =>
      expectWorkerError(row)
    )

    // A 500 that a function answers with is not an error of the router. It is
    // passed on whole, and the router adds two things: the code, and the
    // code's header to the list of headers that a page may read.
    test('EDGE_FUNCTION_ERROR (500) marks an error that a function answers with itself', async () => {
      const name = await createFunction(
        'edge-function-error',
        `Deno.serve(() => Response.json({ intentional: true }, {\n` +
          `  status: 500,\n` +
          `  headers: {\n` +
          `    'Access-Control-Allow-Origin': '${ORIGIN}',\n` +
          `    'Access-Control-Expose-Headers': 'x-function-test',\n` +
          `    'x-function-test': 'preserved',\n` +
          `  },\n` +
          `}))\n`
      )
      const response = await invoke(name)
      expect({
        status: response.status,
        code: response.headers.get('sb-error-code'),
        body: response.body,
        ownHeader: response.headers.get('x-function-test'),
        allowOrigin: response.headers.get('access-control-allow-origin'),
      }).toEqual({
        status: 500,
        code: 'EDGE_FUNCTION_ERROR',
        body: '{"intentional":true}',
        ownHeader: 'preserved',
        allowOrigin: ORIGIN,
      })
      expect(listed(response.headers.get('access-control-expose-headers'))).toEqual(
        expect.arrayContaining(['x-function-test', 'sb-error-code'])
      )
    })
  })

  describeWhen(need.docker())('resource limits', () => {
    test.each(RESOURCE_LIMITS)(
      '$code ($status) for a function that $does',
      { timeout: 45_000 },
      (row) => expectWorkerError(row)
    )
  })

  describe('idle timeout', () => {
    testWhen(need.docker(), need.slow())(
      `${IDLE_TIMEOUT.code} (${IDLE_TIMEOUT.status}) for a function that ${IDLE_TIMEOUT.does}`,
      { timeout: 200_000 },
      async () => {
        const start = Date.now()
        await expectWorkerError(IDLE_TIMEOUT, 180_000)
        // The time is set where the stack starts the runtime, the message that
        // names it is the router's. This keeps the two in step.
        expect(Math.round((Date.now() - start) / 1000)).toBeGreaterThanOrEqual(148)
      }
    )
  })

  // When the runtime's process ends, for example because the router's worker
  // crashed, Docker starts it again within seconds and requests are answered
  // as before. Only the container's restart count tells that it happened.
  describeWhen(need.docker())('the runtime process', () => {
    test('did not restart while the cases above ran', async () => {
      expect(await containerRestarts('functions')).toBe(restartsAtStart)
    })

    // Last in the file: no other case may run while the runtime is down.
    // The waits add up to less than the timeout of the test.
    testWhen(need.disruptive())(
      'is started again by Docker when it exits, and functions answer again',
      { timeout: 180_000 },
      async () => {
        const before = await containerRestarts('functions')
        // From inside the container: Docker does not restart a container that
        // was stopped through its own API. On an interrupt the runtime exits
        // at once, without waiting for its workers. The command's own exit
        // code says nothing, because its container goes down under it.
        const sent = await compose(['exec', '-T', 'functions', 'bash', '-c', 'kill -INT 1'], {
          timeoutMs: 10_000,
        })
        if (sent.problem !== null) throw new Error(`docker compose exec ${sent.problem}`)

        await waitFor(
          'Docker to restart the functions container',
          async () => ((await containerRestarts('functions')) > before ? true : undefined),
          { timeoutMs: 30_000 }
        )
        expectRestart('functions')
        // The gateway reaches the service again, and then a function answers.
        await waitForGateway({ timeoutMs: 45_000 })
        const response = await waitFor(
          'hello to answer after the restart',
          async () => {
            const answer = await invoke('hello', ANSWER_TIMEOUT_MS).catch(() => undefined)
            return answer?.status === 200 ? answer : undefined
          },
          { timeoutMs: 30_000 }
        )
        expect(parseJson(response)).toEqual(HELLO)
        expect(await containerRestarts('functions')).toBe(before + 1)
        // The container's health check starts over with the process. Leave
        // the stack as it was found: healthy.
        await waitFor(
          'the functions container to be healthy again',
          async () => {
            const containers = await stackContainers()
            const container = containers.find(({ service }) => service === 'functions')
            return container?.state === 'running' && container.health === 'healthy'
              ? true
              : undefined
          },
          { timeoutMs: 30_000 }
        )
      }
    )
  })
})
