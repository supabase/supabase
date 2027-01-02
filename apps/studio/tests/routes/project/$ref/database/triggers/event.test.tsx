import { fireEvent, screen, waitFor } from '@testing-library/react'
import { mockAnimationsApi } from 'jsdom-testing-mocks'
import { HttpResponse } from 'msw'
import { beforeEach, describe, expect, it } from 'vitest'

import type { DatabaseEventTrigger } from '@/data/database-event-triggers/database-event-triggers-query'
import type { ProjectDetail } from '@/data/projects/project-detail-query'
import { Route as DatabaseLayoutRoute } from '@/routes/project/$ref/database'
import { Route } from '@/routes/project/$ref/database/triggers/event'
import { addAPIMock } from '@/tests/lib/msw'
import { renderRoute } from '@/tests/lib/route-render'

mockAnimationsApi()

const EVENT_TRIGGERS: DatabaseEventTrigger[] = [
  {
    oid: 1,
    name: 'user_ddl_audit',
    event: 'ddl_command_end',
    enabled_mode: 'ORIGIN',
    tags: ['CREATE TABLE'],
    function_name: 'audit_ddl',
    function_schema: 'public',
    owner: 'postgres',
    function_definition: null,
  },
  {
    oid: 2,
    name: 'supabase_system_trigger',
    event: 'ddl_command_end',
    enabled_mode: 'ORIGIN',
    tags: ['CREATE TABLE'],
    function_name: 'system_ddl',
    function_schema: 'public',
    owner: 'supabase_admin',
    function_definition: null,
  },
]

const renderEventTriggersRoute = (url: string) =>
  renderRoute(Route, {
    routeId: '/project/$ref/database/triggers/event',
    url,
    parentSearch: {
      '/project/$ref/database': {
        validateSearch: DatabaseLayoutRoute.options.validateSearch,
      },
    },
  })

describe('/project/$ref/database/triggers/event search params', () => {
  beforeEach(() => {
    addAPIMock({
      method: 'get',
      path: '/platform/projects/:ref',
      response: () =>
        HttpResponse.json<ProjectDetail>({
          cloud_provider: 'AWS',
          connectionString: null,
          db_host: 'localhost',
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
          restUrl: 'http://localhost:54321',
          status: 'ACTIVE_HEALTHY',
          subscription_id: 'test-subscription',
          updated_at: '2026-01-01T00:00:00Z',
        }),
    })
    addAPIMock({
      method: 'post',
      path: '/platform/pg-meta/:ref/query',
      response: () => HttpResponse.json<DatabaseEventTrigger[]>(EVENT_TRIGGERS),
    })
  })

  it('defaults owner filter to postgres and preserves cleared all-owners state via ?owner=', async () => {
    const { router } = await renderEventTriggersRoute('/project/default/database/triggers/event')

    expect(await screen.findByText('user_ddl_audit')).toBeInTheDocument()
    expect(screen.queryByText('supabase_system_trigger')).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: /Owner/ }))
    fireEvent.click(await screen.findByRole('button', { name: 'Clear' }))
    fireEvent.click(screen.getByRole('button', { name: 'Apply' }))

    await waitFor(() => {
      expect(router.state.location.searchStr).toBe('?owner=')
    })
    expect(await screen.findByText('supabase_system_trigger')).toBeInTheDocument()
    expect(screen.getByText('user_ddl_audit')).toBeInTheDocument()
  })

  it('accepts legacy nuqs JSON-encoded owner bookmarks', async () => {
    await renderEventTriggersRoute(
      '/project/default/database/triggers/event?owner=%5B%22supabase_admin%22%5D'
    )

    expect(await screen.findByText('supabase_system_trigger')).toBeInTheDocument()
    expect(screen.queryByText('user_ddl_audit')).not.toBeInTheDocument()
  })

  it('accepts legacy nuqs empty JSON array (?owner=%5B%5D) as all owners', async () => {
    await renderEventTriggersRoute('/project/default/database/triggers/event?owner=%5B%5D')

    expect(await screen.findByText('user_ddl_audit')).toBeInTheDocument()
    expect(screen.getByText('supabase_system_trigger')).toBeInTheDocument()
  })
})
