import { act, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { projectKeys } from './keys'
import { useProjectDetailQuery, type Project } from './project-detail-query'
import { handleError } from '@/data/fetchers'
import { getQueryClient } from '@/data/query-client'
import { customRender } from '@/tests/lib/custom-render'
import { mockProjectGrantContext } from '@/tests/lib/project-grant-mocks'

const MESSAGE = 'Project is quarantined. Release the quarantine before running this operation.'
const RECHECK_INTERVAL_MS = 60 * 1000

const refuse = async (code = 409) => handleError({ message: MESSAGE, code })
const isMarked = (ref: string) =>
  getQueryClient().getQueryData<Project>(projectKeys.detail(ref))?.is_quarantined

const Status = () => {
  const { data } = useProjectDetailQuery({ ref: 'project-a' })
  if (!data) return <p>loading</p>
  return <p>{data.is_quarantined ? 'quarantined' : 'available'}</p>
}

describe('project quarantine', () => {
  beforeEach(() => vi.useFakeTimers({ shouldAdvanceTime: true }))
  afterEach(() => {
    vi.useRealTimers()
    getQueryClient().clear()
  })

  describe('when a request is refused', () => {
    beforeEach(() => {
      for (const ref of ['project-a', 'project-b']) {
        getQueryClient().setQueryData(projectKeys.detail(ref), { ref, is_quarantined: false })
      }
    })

    it('marks only the project whose query was refused', async () => {
      await getQueryClient()
        .fetchQuery({ queryKey: ['projects', 'project-a', 'tables'], queryFn: () => refuse() })
        .catch(() => {})

      expect(isMarked('project-a')).toBe(true)
      expect(isMarked('project-b')).toBe(false)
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

      expect(isMarked('project-a')).toBe(false)
    })
  })

  it('stays quarantined until the project details say it was lifted', async () => {
    const recheck = async (isQuarantined: boolean | undefined) => {
      mockProjectGrantContext({ ref: 'project-a', isQuarantined })
      await act(() => vi.advanceTimersByTimeAsync(RECHECK_INTERVAL_MS))
    }
    mockProjectGrantContext({ ref: 'project-a', isQuarantined: true })
    customRender(<Status />, { queryClient: getQueryClient() })
    expect(await screen.findByText('quarantined')).toBeInTheDocument()

    // Omitted when the API couldn't determine it
    await recheck(undefined)
    expect(screen.getByText('quarantined')).toBeInTheDocument()

    await recheck(false)
    expect(await screen.findByText('available')).toBeInTheDocument()
  })
})
