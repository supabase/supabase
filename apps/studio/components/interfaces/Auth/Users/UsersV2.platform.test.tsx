import { USER_SEARCH_INDEXES } from '@supabase/pg-meta'
import { QueryClient } from '@tanstack/react-query'
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { FeatureFlagContext } from 'common'
import { HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'

import { UsersV2 } from './UsersV2'
import type { AuthConfigResponse } from '@/data/auth/auth-config-query'
import { authKeys } from '@/data/auth/keys'
import type { User } from '@/data/auth/users-infinite-query'
import { miscKeys } from '@/data/misc/keys'
import { projectKeys } from '@/data/projects/keys'
import type { ProjectDetail } from '@/data/projects/project-detail-query'
import { customRender } from '@/tests/lib/custom-render'
import { addAPIMock } from '@/tests/lib/msw'

type IndexStatus = { index_name: string; is_valid: boolean; is_ready: boolean }

const isUsersList = (sql: string) => /auth\.users/i.test(sql) && /order by/i.test(sql)
const isIndexStatuses = (sql: string) => /pg_index/i.test(sql)

const project: ProjectDetail = {
  cloud_provider: 'AWS',
  db_host: 'db.default.supabase.co',
  high_availability: false,
  id: 1,
  inserted_at: '2026-01-01T00:00:00Z',
  integration_source: null,
  is_branch_enabled: false,
  is_physical_backups_enabled: false,
  name: 'Test project',
  organization_id: 1,
  ref: 'default',
  region: 'us-east-1',
  restUrl: 'https://default.supabase.co',
  status: 'ACTIVE_HEALTHY',
  subscription_id: 'subscription-1',
  updated_at: '2026-01-01T00:00:00Z',
  connectionString: 'test-connection-string',
}

const mockAuthConfig = (hasOptedInToImprovedSearch: boolean) =>
  addAPIMock({
    method: 'get',
    path: '/platform/auth/:ref/config',
    response: () =>
      HttpResponse.json<AuthConfigResponse>({
        INDEX_WORKER_ENSURE_USER_SEARCH_INDEXES_EXIST: hasOptedInToImprovedSearch,
      } as AuthConfigResponse),
  })

/**
 * Records every pg-meta statement. The users list answers immediately; index statuses answer
 * only once `releaseIndexStatuses` is called (or never, without `indexStatuses`), and anything
 * else (e.g. the worker status) stays pending so the page renders while those requests are in flight.
 */
const mockPgMeta = (statements: string[], indexStatuses?: IndexStatus[]) => {
  let releaseIndexStatuses = () => {}
  const indexStatusesGate = new Promise<void>((resolve) => {
    releaseIndexStatuses = resolve
  })

  addAPIMock({
    method: 'post',
    path: '/platform/pg-meta/:ref/query',
    response: async ({ request }) => {
      const { query } = (await request.clone().json()) as { query: string }
      statements.push(query)
      if (isUsersList(query)) return HttpResponse.json<User[]>([])
      if (isIndexStatuses(query) && indexStatuses) {
        await indexStatusesGate
        return HttpResponse.json<IndexStatus[]>(indexStatuses)
      }
      return new Promise<never>(() => {})
    },
  })

  return { releaseIndexStatuses }
}

const renderUsers = (improvedUserSearch: boolean, searchParams?: string) => {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  queryClient.setQueryData(miscKeys.enabledFeaturesOverride(), { disabled_features: [] })
  // The project layout has resolved the project details by the time this page mounts
  queryClient.setQueryData(projectKeys.detail('default'), project)

  const rendered = customRender(
    <FeatureFlagContext.Provider
      value={{ configcat: { improvedUserSearch }, posthog: {}, hasLoaded: true }}
    >
      <UsersV2 />
    </FeatureFlagContext.Provider>,
    {
      queryClient,
      initialUrl: '/project/default/auth/users',
      nuqs: { searchParams, hasMemory: true },
    }
  )
  return { ...rendered, queryClient }
}

describe('UsersV2 list query', () => {
  it('loads the default list without waiting for the index or worker status when not opted in', async () => {
    const statements: string[] = []
    mockAuthConfig(false)
    mockPgMeta(statements)

    renderUsers(false)

    await waitFor(() => expect(statements.some(isUsersList)).toBe(true))
  })

  it.each(['?keywords=jane', '?userType=verified', '?providers=email', '?sortBy=email:asc'])(
    'waits for the index statuses before querying %s when not opted in',
    async (searchParams) => {
      const statements: string[] = []
      mockAuthConfig(false)
      const { releaseIndexStatuses } = mockPgMeta(statements, [])

      const { queryClient } = renderUsers(false, searchParams)

      await waitFor(() =>
        expect(queryClient.getQueryState(authKeys.authConfig('default'))?.status).toBe('success')
      )
      expect(statements.some(isUsersList)).toBe(false)
      expect(queryClient.isFetching({ queryKey: authKeys.usersInfinite('default') })).toBe(0)

      releaseIndexStatuses()

      await waitFor(() => expect(statements.some(isUsersList)).toBe(true))
    }
  )

  it('shows no result for a search that is still waiting on the index statuses', async () => {
    const statements: string[] = []
    mockAuthConfig(false)
    mockPgMeta(statements, [])
    renderUsers(false)
    expect(await screen.findByText('No users in your project')).toBeInTheDocument()

    await userEvent.type(screen.getByPlaceholderText(/search/i), 'jane{Enter}')

    // The held search has no results yet, so the default list's answer must not stand in for them
    await waitFor(() =>
      expect(screen.queryByText('No users in your project')).not.toBeInTheDocument()
    )
    expect(screen.queryByText('No users found')).not.toBeInTheDocument()
    expect(statements.filter(isUsersList)).toHaveLength(1)
  })

  it('requests the improved list only after the index statuses resolve once opted in', async () => {
    const statements: string[] = []
    mockAuthConfig(true)
    const { releaseIndexStatuses } = mockPgMeta(
      statements,
      USER_SEARCH_INDEXES.map((index_name) => ({ index_name, is_valid: true, is_ready: true }))
    )

    const { queryClient } = renderUsers(true)

    // Once the auth config has loaded, nothing else the list is waiting on is left except the index statuses
    await waitFor(() =>
      expect(queryClient.getQueryState(authKeys.authConfig('default'))?.status).toBe('success')
    )
    expect(statements.some(isUsersList)).toBe(false)
    expect(queryClient.isFetching({ queryKey: authKeys.usersInfinite('default') })).toBe(0)

    releaseIndexStatuses()

    await waitFor(() => expect(statements.some(isUsersList)).toBe(true))
    // Legacy pagination uses OFFSET and improved search a cursor, so a legacy request would show here
    expect(statements.filter(isUsersList).every((sql) => !/\boffset\b/i.test(sql))).toBe(true)
  })
})
