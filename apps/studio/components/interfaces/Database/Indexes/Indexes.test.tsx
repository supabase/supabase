import { createRootRoute, createRoute } from '@tanstack/react-router'
import { fireEvent, screen, waitFor } from '@testing-library/react'
import type { platformComponents as components } from 'api-types'
import { HttpResponse } from 'msw'
import { beforeEach, describe, expect, test } from 'vitest'

import { Indexes } from './Indexes'
import type { DatabaseIndex } from '@/data/database-indexes/indexes-query'
import { Route as DatabaseRoute } from '@/routes/project/$ref/database'
import { Route as IndexesRoute } from '@/routes/project/$ref/database/indexes'
import { createTestRouter, customRender } from '@/tests/lib/custom-render'
import { addAPIMock } from '@/tests/lib/msw'

type ProjectDetailResponse = components['schemas']['ProjectDetailResponse_Output']

const MOCK_PROJECT: ProjectDetailResponse = {
  cloud_provider: 'AWS',
  connectionString: 'postgresql://postgres:password@db.default.supabase.co:5432/postgres',
  db_host: 'db.default.supabase.co',
  dbVersion: 'supabase-postgres-15.1.0',
  high_availability: false,
  id: 1,
  infra_compute_size: 'micro',
  inserted_at: '2026-01-01T00:00:00.000Z',
  integration_source: null,
  is_branch_enabled: false,
  is_physical_backups_enabled: false,
  name: 'Default Project',
  organization_id: 1,
  ref: 'default',
  region: 'us-east-1',
  restUrl: 'https://default.supabase.co',
  status: 'ACTIVE_HEALTHY',
  subscription_id: 'subscription-1',
  updated_at: '2026-01-01T00:00:00.000Z',
}

const PUBLIC_INDEXES: DatabaseIndex[] = [
  {
    name: 'idx_pw_table_actions_id',
    schema: 'public',
    table: 'pw_table_actions',
    columns: 'id',
    definition: 'CREATE INDEX idx_pw_table_actions_id ON public.pw_table_actions USING btree (id)',
  },
  {
    name: 'idx_orders_created_at',
    schema: 'public',
    table: 'orders',
    columns: 'created_at',
    definition: 'CREATE INDEX idx_orders_created_at ON public.orders USING btree (created_at)',
  },
]

const AUTH_INDEXES: DatabaseIndex[] = [
  {
    name: 'idx_auth_users_email',
    schema: 'auth',
    table: 'users',
    columns: 'email',
    definition: 'CREATE INDEX idx_auth_users_email ON auth.users USING btree (email)',
  },
]

function createIndexesRouter(initialUrl: string) {
  const rootRoute = createRootRoute()
  const projectRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: 'project/$ref',
  })
  const databaseRoute = createRoute({
    getParentRoute: () => projectRoute,
    path: 'database',
    validateSearch: DatabaseRoute.options.validateSearch,
  })
  const indexesRoute = createRoute({
    getParentRoute: () => databaseRoute,
    path: 'indexes',
    validateSearch: IndexesRoute.options.validateSearch,
  })
  return createTestRouter(
    initialUrl,
    rootRoute.addChildren([projectRoute.addChildren([databaseRoute.addChildren([indexesRoute])])])
  )
}

describe('Database Indexes URL search state', () => {
  beforeEach(() => {
    window.localStorage.clear()
    addAPIMock({
      method: 'get',
      path: '/platform/projects/:ref',
      response: () => HttpResponse.json<ProjectDetailResponse>(MOCK_PROJECT),
    })
    addAPIMock({
      method: 'post',
      path: '/platform/pg-meta/:ref/query',
      response: ({ request }) => {
        const key = new URL(request.url).searchParams.get('key') ?? ''
        if (key === 'schemas') {
          return HttpResponse.json<Array<{ id: number; name: string; owner: string }>>([
            { id: 1, name: 'public', owner: 'postgres' },
            { id: 2, name: 'auth', owner: 'supabase_auth_admin' },
          ])
        }
        if (key.startsWith('entity-types-')) {
          return HttpResponse.json<Array<{ data: { entities: unknown[]; count: number } }>>([
            { data: { entities: [], count: 0 } },
          ])
        }
        if (key === 'indexes-auth') {
          return HttpResponse.json<DatabaseIndex[]>(AUTH_INDEXES)
        }
        if (key === 'indexes-public') {
          return HttpResponse.json<DatabaseIndex[]>(PUBLIC_INDEXES)
        }
        return HttpResponse.json<Record<string, unknown>[]>([])
      },
    })
  })

  test('canonicalizes ?table= into ?search=, drops table, and filters visible indexes', async () => {
    const router = createIndexesRouter('/project/default/database/indexes?table=pw_table_actions')
    customRender(<Indexes />, { router })

    await waitFor(() => {
      const params = new URLSearchParams(router.state.location.searchStr)
      expect(params.get('search')).toBe('pw_table_actions')
      expect(params.has('table')).toBe(false)
    })

    expect(await screen.findByText('idx_pw_table_actions_id')).toBeInTheDocument()
    expect(screen.queryByText('idx_orders_created_at')).not.toBeInTheDocument()
    expect(screen.getByPlaceholderText('Search for an index')).toHaveValue('pw_table_actions')
  })

  test('preserves existing ?search= when both search and table are present and drops table', async () => {
    const router = createIndexesRouter(
      '/project/default/database/indexes?search=zzzprobe&table=pw_table_actions'
    )
    customRender(<Indexes />, { router })

    await waitFor(() => {
      const params = new URLSearchParams(router.state.location.searchStr)
      expect(params.get('search')).toBe('zzzprobe')
      expect(params.has('table')).toBe(false)
    })

    expect(await screen.findByText(/No results found/i)).toBeInTheDocument()
    expect(screen.getByPlaceholderText('Search for an index')).toHaveValue('zzzprobe')
    expect(screen.queryByText('idx_pw_table_actions_id')).not.toBeInTheDocument()
  })

  test('clearing the search input stays cleared without re-applying the initial table param', async () => {
    const router = createIndexesRouter('/project/default/database/indexes?table=pw_table_actions')
    customRender(<Indexes />, { router })

    expect(await screen.findByText('idx_pw_table_actions_id')).toBeInTheDocument()
    expect(screen.queryByText('idx_orders_created_at')).not.toBeInTheDocument()

    const searchInput = screen.getByPlaceholderText('Search for an index')
    fireEvent.change(searchInput, { target: { value: '' } })

    await waitFor(() => {
      const params = new URLSearchParams(router.state.location.searchStr)
      expect(params.has('search')).toBe(false)
      expect(params.has('table')).toBe(false)
    })

    expect(searchInput).toHaveValue('')
    expect(await screen.findByText('idx_orders_created_at')).toBeInTheDocument()
    expect(screen.getByText('idx_pw_table_actions_id')).toBeInTheDocument()
  })

  test('loads indexes for ?schema=auth directly via useQuerySchemaState', async () => {
    const router = createIndexesRouter('/project/default/database/indexes?schema=auth')
    customRender(<Indexes />, { router })

    expect(await screen.findByText('idx_auth_users_email')).toBeInTheDocument()
    expect(screen.queryByText('idx_pw_table_actions_id')).not.toBeInTheDocument()
  })
})
