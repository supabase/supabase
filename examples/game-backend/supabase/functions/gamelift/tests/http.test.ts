import { HTTPException } from '@hono/hono/http-exception'
import { withSupabase } from 'npm:@supabase/server@^1'
import { assert, assertEquals } from 'jsr:@std/assert'
import { describe, it } from 'jsr:@std/testing/bdd'

import { RepositoryError } from '../../_shared/db-error.ts'
import { AppError, classifyError, supabaseCors } from '../../_shared/http.ts'

const awsError = (name: string, fault: 'client' | 'server', httpStatusCode: number) =>
  Object.assign(new Error(`${name}: secret detail`), {
    name,
    $fault: fault,
    $metadata: { httpStatusCode },
  })

describe('classifyError', () => {
  it('passes AppError status, message and details through', () => {
    assertEquals(classifyError(new AppError(422, 'Balance too low', '90105', { need: 5 })), {
      status: 422,
      message: 'Balance too low',
      code: '90105',
      details: { need: 5 },
    })
  })

  it('uses the HTTPException status', () => {
    assertEquals(classifyError(new HTTPException(403, { message: 'Forbidden' })).status, 403)
  })

  it('maps RepositoryError SQLSTATEs and hides 5xx messages', () => {
    assertEquals(classifyError(new RepositoryError('permission denied', '42501')), {
      status: 403,
      message: 'permission denied',
      code: '42501',
    })
    assertEquals(classifyError(new RepositoryError('relation "x" does not exist', '42P01')), {
      status: 500,
      message: 'Internal error',
      code: '42P01',
    })
  })

  it('maps AWS SDK errors without leaking their message', () => {
    assertEquals(classifyError(awsError('ThrottlingException', 'client', 400)).status, 429)
    assertEquals(classifyError(awsError('InvalidRequestException', 'client', 400)), {
      status: 502,
      message: 'Upstream request rejected',
      code: 'InvalidRequestException',
    })
    assertEquals(classifyError(awsError('InternalServiceException', 'server', 500)).status, 502)
  })

  it('maps timeouts to 504 and anything else to a generic 500', () => {
    assertEquals(classifyError(new DOMException('timed out', 'TimeoutError')).status, 504)
    assertEquals(classifyError(new Error('boom')), { status: 500, message: 'Internal error' })
    assertEquals(classifyError('a string').status, 500)
  })
})

describe('supabaseCors', () => {
  it('lets withSupabase answer preflight with the SDK headers and x-request-id', async () => {
    const handler = withSupabase({ auth: 'user', cors: supabaseCors }, async () => new Response('ok'))

    const res = await handler(
      new Request('http://localhost/functions/v1/gamelift/match', {
        method: 'OPTIONS',
        headers: {
          Origin: 'https://game.example',
          'Access-Control-Request-Method': 'POST',
          'Access-Control-Request-Headers': 'authorization, content-type, x-request-id',
        },
      })
    )

    assertEquals(res.status, 204)
    const allowed = res.headers
      .get('Access-Control-Allow-Headers')!
      .split(',')
      .map((h) => h.trim())
    for (const header of ['authorization', 'apikey', 'content-type', 'traceparent', 'x-request-id']) {
      assert(allowed.includes(header), `${header} is not allowed`)
    }
  })
})
