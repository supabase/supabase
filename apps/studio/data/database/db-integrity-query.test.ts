import { QueryClient } from '@tanstack/react-query'
import type { components } from 'api-types'
import { HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'

import { dbIntegrityQueryOptions } from './db-integrity-query'
import { cleanCheckPayload } from '@/components/interfaces/Database/Collation/Collation.utils.fixtures'
import { addAPIMock, type APIErrorBody } from '@/tests/lib/msw'

type DbIntegrityTaskResponse = components['schemas']['DbIntegrityTaskResponse_Output']

const PATH = '/platform/database/:ref/db-integrity/operations/:op'

const fetchCheck = () =>
  new QueryClient({ defaultOptions: { queries: { retry: false } } }).fetchQuery(
    dbIntegrityQueryOptions({ projectRef: 'default', operation: 'collation_check' })
  )

describe('dbIntegrityQueryOptions', () => {
  it('resolves to null when no task exists', async () => {
    addAPIMock({
      method: 'get',
      path: PATH,
      response: () =>
        HttpResponse.json<APIErrorBody>(
          { message: '{"error":{"code":"task_not_found","message":"no task exists"}}' },
          { status: 404 }
        ),
    })

    await expect(fetchCheck()).resolves.toBeNull()
  })

  it('rejects on other errors', async () => {
    addAPIMock({
      method: 'get',
      path: PATH,
      response: () => HttpResponse.json<APIErrorBody>({ message: 'kaboom' }, { status: 500 }),
    })

    await expect(fetchCheck()).rejects.toMatchObject({ code: 500 })
  })

  it('resolves to the parsed snapshot', async () => {
    addAPIMock({
      method: 'get',
      path: PATH,
      response: () => HttpResponse.json<DbIntegrityTaskResponse>(cleanCheckPayload),
    })

    const snapshot = await fetchCheck()
    expect(snapshot?.status).toBe('succeeded')
    expect(snapshot).not.toHaveProperty('parameters')
  })

  it('resolves to null when the payload is unreadable', async () => {
    addAPIMock({
      method: 'get',
      path: PATH,
      response: () =>
        HttpResponse.json<DbIntegrityTaskResponse>({
          status: 'succeeded',
          result: { databases: 'nope' },
        }),
    })

    await expect(fetchCheck()).resolves.toBeNull()
  })
})
