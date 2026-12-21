import { DatabaseUpgradeStatus } from '@supabase/shared-types/out/events'
import { QueryClient } from '@tanstack/react-query'
import { act, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { components, platformComponents } from 'api-types'
import { mockAnimationsApi } from 'jsdom-testing-mocks'
import { HttpResponse } from 'msw'
import { useState, type ReactNode } from 'react'
import { toast } from 'sonner'
import { SonnerToaster } from 'ui'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { useCollationCheckToast } from './use-collation-check-toast'
import {
  checkDatabase,
  cleanCheckPayload,
  dirtyCheckPayload,
  succeeded,
} from '@/components/interfaces/Database/Collation/Collation.utils.fixtures'
import { CollationSection } from '@/components/interfaces/Database/Collation/CollationSection'
import { UpgradingState } from '@/components/layouts/ProjectLayout/UpgradingState'
import { projectKeys } from '@/data/projects/keys'
import { createMockOrganizationResponse } from '@/tests/helpers'
import { createMockAuthContext } from '@/tests/lib/auth-helpers'
import { customRender } from '@/tests/lib/custom-render'
import { MockFeatureFlags } from '@/tests/lib/feature-flags'
import { addAPIMock, type APIErrorBody } from '@/tests/lib/msw'
import { createMockProfileContext } from '@/tests/lib/profile-helpers'
import { mockProjectGrantContext } from '@/tests/lib/project-grant-mocks'
import { recordTelemetry, type RecordedTelemetryEvent } from '@/tests/lib/telemetry-recorder'

type DbIntegrityTaskResponse = components['schemas']['DbIntegrityTaskResponse_Output']
type ProjectDetailResponse = platformComponents['schemas']['ProjectDetailResponse_Output']

const DISMISSED_AT_KEY = 'collation-check-toast-dismissed-at-default'
const TOAST_TITLE = 'Some indexes need to be rebuilt'

mockAnimationsApi()

// Sonner captures the pointer on its toasts, which jsdom does not implement
Element.prototype.setPointerCapture = vi.fn()
Element.prototype.releasePointerCapture = vi.fn()

const CHECK_ENDED_AT = '2026-11-12T10:00:00.000000000Z'
const NEWER_CHECK_ENDED_AT = '2026-11-12T12:00:00.000000000Z'

type TaskState = DbIntegrityTaskResponse | 'missing' | { httpStatus: number }
type TimedTaskResponse = DbIntegrityTaskResponse & { created_at?: string; ended_at?: string }

const task = (payload: DbIntegrityTaskResponse, endedAt = CHECK_ENDED_AT): TimedTaskResponse => ({
  ...payload,
  created_at: endedAt,
  ended_at: endedAt,
})

const dirtyCheck = (endedAt?: string) =>
  task(succeeded([checkDatabase('postgres', false)]), endedAt)

const baseProject: ProjectDetailResponse = {
  cloud_provider: 'AWS',
  connectionString: 'postgresql://postgres:password@db.default.supabase.co:5432/postgres',
  db_host: 'db.default.supabase.co',
  dbVersion: 'supabase-postgres-17.4.1.060',
  high_availability: false,
  id: 1,
  infra_compute_size: 'micro',
  inserted_at: '2026-01-01T00:00:00.000Z',
  integration_source: null,
  is_branch_enabled: false,
  is_physical_backups_enabled: false,
  name: 'Production',
  organization_id: 1,
  ref: 'default',
  region: 'us-east-1',
  restUrl: 'https://default.supabase.co',
  status: 'ACTIVE_HEALTHY',
  subscription_id: 'subscription-1',
  updated_at: '2026-01-01T00:00:00.000Z',
}

/** Records the check reads, so a test can wait for the requests it depends on. */
function mockCheck(state: TaskState) {
  const requested: string[] = []
  addAPIMock({
    method: 'get',
    path: '/platform/database/:ref/db-integrity/operations/:op',
    response: ({ params }) => {
      requested.push(params.op as string)
      if (state === 'missing') {
        return HttpResponse.json<APIErrorBody>({ message: 'no task exists' }, { status: 404 })
      }
      if ('httpStatus' in state) {
        return HttpResponse.json<APIErrorBody>({ message: 'Failed' }, { status: state.httpStatus })
      }
      return HttpResponse.json<DbIntegrityTaskResponse>(state)
    },
  })
  return requested
}

function mockProjectContext(project: Partial<ProjectDetailResponse> = {}) {
  mockProjectGrantContext({ ref: 'default' })
  addAPIMock({
    method: 'get',
    path: '/platform/projects/:ref',
    response: { ...baseProject, ...project },
  })
  addAPIMock({
    method: 'get',
    path: '/platform/organizations',
    response: [createMockOrganizationResponse({ id: 1, slug: 'acme' })],
  })
}

const eventsNamed = (events: RecordedTelemetryEvent[], action: string) =>
  events.filter((event) => event.action === action)

const Flags = ({
  children,
  isCollationUxEnabled = true,
}: {
  children: ReactNode
  isCollationUxEnabled?: boolean
}) => (
  <MockFeatureFlags flags={{ collationUpgradeUxOrgs: isCollationUxEnabled ? '*' : '' }}>
    {children}
  </MockFeatureFlags>
)

const ToastHost = () => {
  useCollationCheckToast()
  return null
}

const Harness = () => (
  <>
    <ToastHost />
    <SonnerToaster theme="light" />
  </>
)

const createQueryClient = () =>
  new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } })

const renderToast = (queryClient = createQueryClient(), { isCollationUxEnabled = true } = {}) => ({
  queryClient,
  ...customRender(
    <Flags isCollationUxEnabled={isCollationUxEnabled}>
      <Harness />
    </Flags>,
    {
      queryClient,
      profileContext: createMockProfileContext(),
      authContext: createMockAuthContext(),
    }
  ),
})

/** Lets every request already made finish and render, so an absent toast is a settled answer. */
async function settle(queryClient: QueryClient, requested: string[], expected: string[]) {
  await waitFor(() => expect(requested).toEqual(expect.arrayContaining(expected)))
  await waitFor(() => expect(queryClient.isFetching()).toBe(0))
  await act(async () => {})
}

describe('useCollationCheckToast', () => {
  let telemetry: RecordedTelemetryEvent[]

  beforeEach(() => {
    localStorage.clear()
    telemetry = recordTelemetry()
  })

  afterEach(() => {
    localStorage.clear()
    toast.dismiss()
  })

  describe('stays hidden', () => {
    it.each<[string, TaskState]>([
      ['there is no check yet', 'missing'],
      ['the check is forbidden', { httpStatus: 403 }],
      ['the check cannot be retrieved', { httpStatus: 500 }],
      ['the check found no issues', task(cleanCheckPayload)],
      ['the check did not succeed', task({ ...dirtyCheckPayload, status: 'failed' })],
      ['the check is still running', { status: 'running' }],
    ])('when %s', async (_, check) => {
      mockProjectContext()
      const requested = mockCheck(check)
      const consoleSpy = vi.spyOn(console, 'error')

      const { queryClient } = renderToast()
      await settle(queryClient, requested, ['collation_check'])

      expect(screen.queryByText(TOAST_TITLE)).not.toBeInTheDocument()
      expect(consoleSpy).not.toHaveBeenCalled()
      expect(telemetry).toEqual([])
      consoleSpy.mockRestore()
    })

    it('when the flag is off', async () => {
      mockProjectContext()
      const requested = mockCheck(dirtyCheck())

      const { queryClient } = renderToast(undefined, { isCollationUxEnabled: false })
      await act(async () => {})
      await settle(queryClient, requested, [])

      expect(requested).toEqual([])
      expect(screen.queryByText(TOAST_TITLE)).not.toBeInTheDocument()
    })

    it('when the project is not healthy', async () => {
      mockProjectContext({ status: 'COMING_UP' })
      const requested = mockCheck(dirtyCheck())

      const { queryClient } = renderToast()
      await act(async () => {})
      await settle(queryClient, requested, [])

      expect(requested).toEqual([])
      expect(screen.queryByText(TOAST_TITLE)).not.toBeInTheDocument()
    })
  })

  it('shows when the check has issues', async () => {
    mockProjectContext()
    const requested = mockCheck(dirtyCheck())

    renderToast()

    expect(await screen.findByText(TOAST_TITLE)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'View issues' })).toHaveAttribute(
      'href',
      '/project/default/settings/general#collation'
    )
    expect(requested).toEqual(['collation_check'])

    await waitFor(() => expect(telemetry).toHaveLength(1))
    expect(telemetry[0].action).toBe('collation_check_toast_exposed')
  })

  describe('requests', () => {
    it('reads the check once per page load, however often the layout remounts', async () => {
      mockProjectContext()
      const requested = mockCheck(dirtyCheck())

      const first = renderToast()
      await settle(first.queryClient, requested, ['collation_check'])
      first.unmount()

      const second = renderToast(first.queryClient)
      await settle(second.queryClient, requested, ['collation_check'])

      expect(requested).toEqual(['collation_check'])
    })

    it('reuses the result the toast already read when the section opens', async () => {
      mockProjectContext()
      const requested = mockCheck(task(cleanCheckPayload))

      const toastRender = renderToast()
      await settle(toastRender.queryClient, requested, ['collation_check'])
      expect(requested).toHaveLength(1)

      customRender(
        <Flags>
          <CollationSection />
        </Flags>,
        {
          queryClient: toastRender.queryClient,
          profileContext: createMockProfileContext(),
          authContext: createMockAuthContext(),
        }
      )

      await settle(toastRender.queryClient, requested, ['collation_check'])
      expect(requested).toHaveLength(1)
    })
  })

  describe('dismissal', () => {
    it('holds across remounts until a newer check finishes', async () => {
      mockProjectContext()
      mockCheck(dirtyCheck())

      const first = renderToast()
      await userEvent.click(await screen.findByRole('button', { name: 'Dismiss' }))

      await waitFor(() => expect(screen.queryByText(TOAST_TITLE)).not.toBeInTheDocument())
      expect(JSON.parse(localStorage.getItem(DISMISSED_AT_KEY) ?? 'null')).toBe(CHECK_ENDED_AT)
      await waitFor(() =>
        expect(eventsNamed(telemetry, 'collation_check_toast_dismiss_button_clicked')).toHaveLength(
          1
        )
      )
      first.unmount()

      const requested = mockCheck(dirtyCheck())
      const second = renderToast()
      await settle(second.queryClient, requested, ['collation_check'])
      expect(screen.queryByText(TOAST_TITLE)).not.toBeInTheDocument()
      second.unmount()

      mockCheck(dirtyCheck(NEWER_CHECK_ENDED_AT))
      renderToast()
      expect(await screen.findByText(TOAST_TITLE)).toBeInTheDocument()
    })

    it('counts opening the collation section as seeing the result', async () => {
      mockProjectContext()
      mockCheck(dirtyCheck())

      renderToast()
      await userEvent.click(await screen.findByRole('link', { name: 'View issues' }))

      expect(JSON.parse(localStorage.getItem(DISMISSED_AT_KEY) ?? 'null')).toBe(CHECK_ENDED_AT)
      await waitFor(() =>
        expect(eventsNamed(telemetry, 'collation_check_toast_action_clicked')).toHaveLength(1)
      )
    })
  })

  describe('project scope', () => {
    // The toaster lives at the app root, so it outlasts the layout that calls the hook
    const ScopeHarness = () => {
      const [layoutKey, setLayoutKey] = useState(0)
      const [isInProject, setIsInProject] = useState(true)
      return (
        <Flags>
          {isInProject && <ToastHost key={layoutKey} />}
          <button tabIndex={0} onClick={() => setLayoutKey((key) => key + 1)}>
            Change section
          </button>
          <button tabIndex={0} onClick={() => setIsInProject(false)}>
            Leave project
          </button>
          <SonnerToaster theme="light" />
        </Flags>
      )
    }

    const renderScope = () =>
      customRender(<ScopeHarness />, {
        queryClient: createQueryClient(),
        profileContext: createMockProfileContext(),
        authContext: createMockAuthContext(),
      })

    it('keeps one toast while the user moves between sections', async () => {
      mockProjectContext()
      const requested = mockCheck(dirtyCheck())

      renderScope()
      expect(await screen.findByText(TOAST_TITLE)).toBeInTheDocument()
      await waitFor(() => expect(telemetry).toHaveLength(1))

      await userEvent.click(screen.getByRole('button', { name: 'Change section' }))
      await act(async () => {})

      expect(screen.getByText(TOAST_TITLE)).toBeInTheDocument()
      expect(requested).toEqual(['collation_check'])
      expect(eventsNamed(telemetry, 'collation_check_toast_exposed')).toHaveLength(1)
    })

    it('removes the toast when the user leaves the project', async () => {
      mockProjectContext()
      mockCheck(dirtyCheck())

      renderScope()
      expect(await screen.findByText(TOAST_TITLE)).toBeInTheDocument()

      await userEvent.click(screen.getByRole('button', { name: 'Leave project' }))

      await waitFor(() => expect(screen.queryByText(TOAST_TITLE)).not.toBeInTheDocument())
    })
  })

  it('reads the check again when the user returns from an upgrade', async () => {
    mockProjectContext()
    const requested = mockCheck(task(cleanCheckPayload))
    addAPIMock({
      method: 'get',
      path: '/v1/projects/:ref/upgrade/status',
      response: {
        databaseUpgradeStatus: {
          initiated_at: CHECK_ENDED_AT,
          latest_status_at: NEWER_CHECK_ENDED_AT,
          status: DatabaseUpgradeStatus.Upgraded,
          target_version: '17',
        },
      },
    })

    const queryClient = createQueryClient()
    const { unmount } = renderToast(queryClient)
    await settle(queryClient, requested, ['collation_check'])
    unmount()

    mockProjectContext({ status: 'UPGRADING' })
    await act(() => queryClient.invalidateQueries({ queryKey: projectKeys.detail('default') }))
    customRender(
      <Flags>
        <ToastHost />
        <UpgradingState />
        <SonnerToaster theme="light" />
      </Flags>,
      {
        queryClient,
        profileContext: createMockProfileContext(),
        authContext: createMockAuthContext(),
      }
    )
    const returnButton = await screen.findByRole('button', { name: 'Return to project' })
    expect(requested).toEqual(['collation_check'])

    mockProjectContext()
    mockCheck(dirtyCheck(NEWER_CHECK_ENDED_AT))
    await userEvent.click(returnButton)

    expect(await screen.findByText(TOAST_TITLE)).toBeInTheDocument()
  })
})
