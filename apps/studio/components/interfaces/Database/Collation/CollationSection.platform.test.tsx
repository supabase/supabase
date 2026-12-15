import { QueryClient } from '@tanstack/react-query'
import { act, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { components } from 'api-types'
import { mockAnimationsApi } from 'jsdom-testing-mocks'
import { HttpResponse } from 'msw'
import { beforeEach, describe, expect, it, onTestFinished } from 'vitest'

import { COLLATION_DOCS_URL } from './Collation.constants'
import {
  checkDatabase,
  cleanCheckPayload,
  dirtyCheckPayload,
  succeeded,
} from './Collation.utils.fixtures'
import { CollationSection } from './CollationSection'
import { createMockAuthContext } from '@/tests/lib/auth-helpers'
import { customRender } from '@/tests/lib/custom-render'
import { MockFeatureFlags } from '@/tests/lib/feature-flags'
import { addAPIMock, mswServer, type APIErrorBody } from '@/tests/lib/msw'
import { createMockProfileContext } from '@/tests/lib/profile-helpers'
import { mockProjectGrantContext } from '@/tests/lib/project-grant-mocks'

type DbIntegrityTaskResponse = components['schemas']['DbIntegrityTaskResponse_Output']

mockAnimationsApi()

const CHECK_ENDED_AT = '2026-11-12T10:00:00.000000000Z'
const CHECK_PATH = '/platform/database/default/db-integrity/operations/collation_check'

type TaskState = DbIntegrityTaskResponse | 'missing' | { httpStatus: number }

// The generated response type omits the task timestamps the snapshot schema reads
type TimedTaskResponse = DbIntegrityTaskResponse & { created_at?: string; ended_at?: string }

const task = (payload: DbIntegrityTaskResponse): TimedTaskResponse => ({
  ...payload,
  created_at: CHECK_ENDED_AT,
  ended_at: CHECK_ENDED_AT,
})

const checkWithIssues = task(
  succeeded([
    checkDatabase('postgres', false, {
      reindex_targets: [
        { schema: 'public', table: 'posts', index: 'posts_title_idx', size_bytes: 8192 },
      ],
    }),
    checkDatabase('analytics', false, { reindex_targets: [{ size_bytes: 4096 }] }),
    checkDatabase('template1', true),
  ])
)

function mockCheck(state: TaskState) {
  addAPIMock({
    method: 'get',
    path: '/platform/database/:ref/db-integrity/operations/:op',
    response: () => {
      if (state === 'missing') {
        return HttpResponse.json<APIErrorBody>({ message: 'no task exists' }, { status: 404 })
      }
      if ('httpStatus' in state) {
        return HttpResponse.json<APIErrorBody>({ message: 'Failed' }, { status: state.httpStatus })
      }
      return HttpResponse.json<DbIntegrityTaskResponse>(state)
    },
  })
}

/** Records every request made during the test, so it can assert the section only reads the check. */
function recordRequests() {
  const requests: string[] = []
  const handleRequest = ({ request }: { request: Request }) => {
    requests.push(`${request.method} ${new URL(request.url).pathname}`)
  }
  mswServer.events.on('request:start', handleRequest)
  onTestFinished(() => {
    mswServer.events.removeListener('request:start', handleRequest)
  })
  return requests
}

const renderSection = ({
  isCollationUxEnabled = true,
  queryClient,
}: { isCollationUxEnabled?: boolean; queryClient?: QueryClient } = {}) =>
  customRender(
    <MockFeatureFlags flags={{ collationUpgradeUxOrgs: isCollationUxEnabled ? '*' : '' }}>
      <CollationSection />
    </MockFeatureFlags>,
    {
      queryClient,
      profileContext: createMockProfileContext(),
      authContext: createMockAuthContext(),
    }
  )

const isCheckRequest = (request: string) => request.endsWith(CHECK_PATH)

describe('CollationSection', () => {
  beforeEach(() => {
    // The docs link reads the selected project and organization for telemetry
    mockProjectGrantContext({ ref: 'default' })
  })

  it('renders nothing and reads nothing when the collation flag is off', async () => {
    const requests = recordRequests()
    mockCheck(checkWithIssues)

    const { container } = renderSection({ isCollationUxEnabled: false })
    await act(async () => {})

    expect(container).toBeEmptyDOMElement()
    expect(requests.filter(isCheckRequest)).toEqual([])
  })

  it.each<[string, TaskState]>([
    ['no check has run', 'missing'],
    ['the check found no issues', task(cleanCheckPayload)],
    ['the check did not succeed', task({ ...dirtyCheckPayload, status: 'failed' })],
    ['the check is still running', { status: 'running' }],
    ['the check is forbidden', { httpStatus: 403 }],
    ['the check cannot be retrieved', { httpStatus: 500 }],
  ])('renders nothing when %s', async (_label, state) => {
    const requests = recordRequests()
    mockCheck(state)
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })

    const { container } = renderSection({ queryClient })

    await waitFor(() => expect(requests.filter(isCheckRequest)).toHaveLength(1))
    await waitFor(() => expect(queryClient.isFetching()).toBe(0))
    await act(async () => {})
    expect(container).toBeEmptyDOMElement()
  })

  it('renders under the collation anchor when the check has issues', async () => {
    mockCheck(checkWithIssues)

    renderSection()

    const heading = await screen.findByRole('heading', { name: 'Remaining collation drift issues' })
    expect(document.getElementById('collation')).toContainElement(heading)
  })

  it('lists the remaining issues in a dialog and only reads the check', async () => {
    const requests = recordRequests()
    mockCheck(checkWithIssues)

    renderSection()
    await userEvent.click(await screen.findByRole('button', { name: 'View issues' }))

    const dialog = await screen.findByRole('dialog', { name: 'Collation drift issues' })
    expect(within(dialog).getByText(/Last checked/)).toBeInTheDocument()
    expect(within(dialog).getByRole('link', { name: 'Learn more' })).toHaveAttribute(
      'href',
      COLLATION_DOCS_URL
    )
    expect(within(dialog).getByText('template1')).toBeInTheDocument()

    // A database whose targets name their index expands to list them
    await userEvent.click(within(dialog).getByRole('button', { name: /postgres/ }))
    expect(await within(dialog).findByText('posts_title_idx')).toBeInTheDocument()

    // Unnamed targets can only be counted, so their database row does not expand
    expect(within(dialog).queryByRole('button', { name: /analytics/ })).not.toBeInTheDocument()
    expect(within(dialog).getByText('analytics')).toBeInTheDocument()

    await userEvent.click(within(dialog).getByRole('button', { name: 'Close' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())

    expect(requests.filter((request) => request.includes('db-integrity'))).toEqual([
      expect.stringMatching(new RegExp(`^GET .*${CHECK_PATH}$`)),
    ])
    expect(requests.filter((request) => !request.startsWith('GET'))).toEqual([])
  })
})
