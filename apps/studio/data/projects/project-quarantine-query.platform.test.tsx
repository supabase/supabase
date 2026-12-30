import { useQuery } from '@tanstack/react-query'
import { act, screen } from '@testing-library/react'
import { HttpResponse } from 'msw'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { projectKeys } from './keys'
import { projectQuarantineQueryOptions } from './project-quarantine-query'
import { handleError } from '@/data/fetchers'
import { getQueryClient } from '@/data/query-client'
import { customRender } from '@/tests/lib/custom-render'
import { addAPIMock, type APIErrorBody } from '@/tests/lib/msw'

const MESSAGE = 'Project is quarantined. Release the quarantine before running this operation.'
const RECHECK_INTERVAL_MS = 60 * 1000

const refuse = async (code = 409) => handleError({ message: MESSAGE, code })
const isMarked = (ref: string) => getQueryClient().getQueryData(projectKeys.quarantine(ref))

const Status = () => {
  const { data } = useQuery(projectQuarantineQueryOptions({ projectRef: 'project-a' }))
  return <p>{data ? 'quarantined' : 'available'}</p>
}

describe('project quarantine', () => {
  beforeEach(() => vi.useFakeTimers({ shouldAdvanceTime: true }))
  afterEach(() => {
    vi.useRealTimers()
    getQueryClient().clear()
  })

  it('marks only the project whose query was refused', async () => {
    await getQueryClient()
      .fetchQuery({ queryKey: ['projects', 'project-a', 'tables'], queryFn: () => refuse() })
      .catch(() => {})

    expect(isMarked('project-a')).toBe(true)
    expect(isMarked('project-b')).toBeUndefined()
  })

  it.each([{ ref: 'project-a' }, { projectRef: 'project-a' }])(
    'marks the project of a refused mutation with %o',
    async (variables) => {
      const client = getQueryClient()
      await client
        .getMutationCache()
        .build(client, { mutationFn: () => refuse() })
        .execute(variables)
        .catch(() => {})

      expect(isMarked('project-a')).toBe(true)
    }
  )

  it('ignores the message on any status other than 409', async () => {
    await getQueryClient()
      .fetchQuery({ queryKey: ['projects', 'project-a', 'sql'], queryFn: () => refuse(400) })
      .catch(() => {})

    expect(isMarked('project-a')).toBeUndefined()
  })

  it('stays quarantined until a recheck is no longer refused', async () => {
    let status = 409
    addAPIMock({
      method: 'get',
      path: '/platform/database/:ref/db-integrity/operations/:op',
      response: () => HttpResponse.json<APIErrorBody>({ message: MESSAGE }, { status }),
    })
    const queryClient = getQueryClient()
    queryClient.setQueryData(projectKeys.quarantine('project-a'), true)
    customRender(<Status />, { queryClient })

    // A failed recheck says nothing about the quarantine
    for (const next of [409, 503]) {
      status = next
      await act(() => vi.advanceTimersByTimeAsync(RECHECK_INTERVAL_MS))
      expect(screen.getByText('quarantined')).toBeInTheDocument()
    }

    status = 404
    await act(() => vi.advanceTimersByTimeAsync(RECHECK_INTERVAL_MS))
    expect(await screen.findByText('available')).toBeInTheDocument()
  })
})
