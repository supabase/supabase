import type { PGPublication, PGTable } from '@supabase/pg-meta'
import { QueryClient } from '@tanstack/react-query'
import { screen, waitFor } from '@testing-library/react'
import { HttpResponse } from 'msw'
import { beforeEach, describe, expect, it } from 'vitest'

import type { SchemasData } from '@/data/database/schemas-query'
import { permissionKeys } from '@/data/permissions/keys'
import { tableKeys } from '@/data/tables/keys'
import { Route } from '@/routes/project/$ref/database/publications/$id'
import { createMockAuthContext } from '@/tests/lib/auth-helpers'
import { type APIErrorBody, addAPIMock } from '@/tests/lib/msw'
import { mockPermissionsError } from '@/tests/lib/msw-permissions'
import { createMockProfileContext } from '@/tests/lib/profile-helpers'
import { mockProjectGrantContext } from '@/tests/lib/project-grant-mocks'
import { renderRoute } from '@/tests/lib/route-render'

const publication: PGPublication = {
  id: 42,
  name: 'events',
  owner: 'postgres',
  publish_insert: true,
  publish_update: true,
  publish_delete: true,
  publish_truncate: true,
  tables: [],
}

const table: PGTable = {
  id: 1,
  name: 'orders',
  schema: 'public',
  rls_enabled: true,
  rls_forced: false,
  replica_identity: 'DEFAULT',
  bytes: 0,
  size: '0 bytes',
  live_rows_estimate: 0,
  dead_rows_estimate: 0,
  comment: null,
  primary_keys: [],
  relationships: [],
  columns: [],
}

async function renderPublication(loadPublications: () => Promise<PGPublication[] | APIErrorBody>) {
  addAPIMock({
    method: 'post',
    path: '/platform/pg-meta/:ref/query',
    response: async ({ request }) => {
      const key = new URL(request.url).searchParams.get('key')
      if (key === 'publications') {
        const result = await loadPublications()
        return Array.isArray(result)
          ? HttpResponse.json<PGPublication[]>(result)
          : HttpResponse.json<APIErrorBody>(result, { status: 500 })
      }
      if (key === 'tables-public') return HttpResponse.json<PGTable[]>([table])
      if (key === 'schemas') {
        return HttpResponse.json<SchemasData>([
          { id: 1, name: 'public', owner: 'postgres', comment: null },
        ])
      }
      return HttpResponse.json<unknown[]>([])
    },
  })
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  await renderRoute(Route, {
    routeId: '/project/$ref/database/publications/$id',
    url: '/project/default/database/publications/42',
    authContext: createMockAuthContext(),
    profileContext: createMockProfileContext(),
    queryClient,
  })
  return queryClient
}

describe('PublicationsTables', () => {
  beforeEach(() => {
    mockProjectGrantContext({ ref: 'default' })
  })

  it('waits for the publication before deciding whether the selected ID exists', async () => {
    const pending = Promise.withResolvers<PGPublication[]>()
    const client = await renderPublication(() => pending.promise)

    try {
      await waitFor(() =>
        expect(
          client.getQueryState(tableKeys.list('default', 'public', { includeColumns: undefined }))
            ?.status
        ).toBe('success')
      )
      expect(screen.queryByText(/cannot be found/)).not.toBeInTheDocument()
      expect(screen.getByRole('table', { busy: true })).toBeInTheDocument()
    } finally {
      pending.resolve([publication])
    }
    expect(
      await screen.findByRole('switch', { name: 'Toggle replication for orders' })
    ).toBeEnabled()
    expect(screen.queryByText(/cannot be found/)).not.toBeInTheDocument()
  })

  it('links failed publication requests to support for the current project', async () => {
    await renderPublication(async () => ({ message: 'Could not load publications' }))
    expect(await screen.findByText('Failed to retrieve publications')).toBeInTheDocument()
    expect(screen.queryByText(/cannot be found/)).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: /contact support/i })).toHaveAttribute(
      'href',
      expect.stringContaining('projectRef=default')
    )
  })

  it('keeps the controls disabled without restarting a failed permissions request', async () => {
    mockPermissionsError({ status: 403 })
    const client = await renderPublication(async () => [publication])

    expect(
      await screen.findByRole('switch', { name: 'Toggle replication for orders' })
    ).toBeDisabled()
    expect(
      screen.getByText('You need additional permissions to update database replications.')
    ).toBeInTheDocument()
    expect(client.getQueryState(permissionKeys.listV2())).toMatchObject({
      status: 'error',
      fetchStatus: 'idle',
      errorUpdateCount: 1,
    })
  })

  it('reports a missing ID once the publication list has loaded', async () => {
    await renderPublication(async () => [])
    expect(
      await screen.findByText('The selected publication with ID 42 cannot be found')
    ).toBeInTheDocument()
  })
})
