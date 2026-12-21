import type { PGTable } from '@supabase/pg-meta'
import { QueryClient } from '@tanstack/react-query'
import { fireEvent, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { LOCAL_STORAGE_KEYS } from 'common'
import { mockAnimationsApi } from 'jsdom-testing-mocks'
import { http, HttpResponse } from 'msw'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'

import { Route as EditorLayoutRoute } from '@/routes/project/$ref/editor'
import { Route } from '@/routes/project/$ref/editor/new'
import { TableEditorStateContextProvider } from '@/state/table-editor'
import { createTabsState, TabsStateContext } from '@/state/tabs'
import { CustomWrapper } from '@/tests/lib/custom-render'
import { addAPIMock, mswServer } from '@/tests/lib/msw'
import { mockProjectSettings } from '@/tests/lib/project-connection-mocks'
import { mockProjectGrantContext } from '@/tests/lib/project-grant-mocks'
import { renderRoute } from '@/tests/lib/route-render'

mockAnimationsApi()

const createMockRetrievedTable = ({ name, schema }: { name: string; schema: string }): PGTable => ({
  id: 99,
  schema,
  name,
  rls_enabled: true,
  rls_forced: false,
  replica_identity: 'DEFAULT',
  bytes: 0,
  size: '0 bytes',
  live_rows_estimate: 0,
  dead_rows_estimate: 0,
  comment: null,
  primary_keys: [{ schema, table_name: name, name: 'id', table_id: 99 }],
  relationships: [],
  columns: [
    {
      id: '99.1',
      table_id: 99,
      schema,
      table: name,
      name: 'id',
      ordinal_position: 1,
      data_type: 'bigint',
      format: 'int8',
      is_identity: true,
      identity_generation: 'BY DEFAULT',
      is_generated: false,
      is_nullable: false,
      is_updatable: true,
      is_unique: false,
      check: null,
      default_value: null,
      enums: [],
      comment: null,
    },
  ],
})

describe('/project/$ref/editor/new route', () => {
  beforeEach(() => {
    mockProjectGrantContext({ ref: 'default' })
    mockProjectSettings()
    addAPIMock({
      method: 'get',
      path: '/platform/projects/:ref/config/postgrest',
      response: {
        db_schema: 'public',
        db_anon_role: 'anon',
        role_claim_key: '.role',
        jwt_secret: '',
        max_rows: 1000,
        db_extra_search_path: 'public',
      },
    })
    addAPIMock({
      method: 'post',
      path: '/platform/pg-meta/:ref/query',
      response: async ({ request }) => {
        const body = (await request.json()) as { query: string }
        const query = body.query

        if (query.includes('grant_count')) {
          return HttpResponse.json<{ grant_count: number }[]>([{ grant_count: 3 }])
        }

        if (/CREATE TABLE\s+/i.test(query)) {
          return HttpResponse.json<unknown[]>([])
        }

        const retrieveSchemaMatch = query.match(/schema\s*=\s*'([^']+)'/i)
        const retrieveNameMatch = query.match(/name\s*=\s*'([^']+)'/i)
        if (retrieveSchemaMatch && retrieveNameMatch) {
          return HttpResponse.json<PGTable[]>([
            createMockRetrievedTable({
              schema: retrieveSchemaMatch[1],
              name: retrieveNameMatch[1],
            }),
          ])
        }

        return HttpResponse.json<unknown[]>([])
      },
    })
    mswServer.use(
      http.get('*/api/enabled-features-overrides', () =>
        HttpResponse.json<{ disabled_features: string[] }>({ disabled_features: [] })
      )
    )
  })

  afterEach(() => {
    localStorage.removeItem(LOCAL_STORAGE_KEYS.LAST_SELECTED_SCHEMA('default'))
  })

  it('preserves table.schema in the URL after creating a table from /editor/new', async () => {
    const user = userEvent.setup()
    const queryClient = new QueryClient({
      defaultOptions: {
        queries: { retry: false },
        mutations: { retry: false },
      },
    })
    const tabs = createTabsState('default')

    const { router } = await renderRoute(Route, {
      routeId: '/project/$ref/editor/new',
      url: '/project/default/editor/new?skip=true&schema=billing',
      parentSearch: {
        '/project/$ref/editor': {
          validateSearch: EditorLayoutRoute.options.validateSearch,
        },
      },
      renderOptions: {
        wrapper: ({ children }) => (
          <CustomWrapper queryClient={queryClient} renderRouter={false}>
            <TableEditorStateContextProvider>
              <TabsStateContext.Provider value={tabs}>{children}</TabsStateContext.Provider>
            </TableEditorStateContextProvider>
          </CustomWrapper>
        ),
      },
    })

    await user.click(await screen.findByText('Create a table'))

    const dialog = await screen.findByRole('dialog')
    expect(dialog).toHaveTextContent('Create a new table under billing')

    const nameInput = screen.getByTestId('table-name-input')
    await user.click(nameInput)
    await user.paste('invoices')

    fireEvent.click(screen.getByRole('button', { name: 'Save' }))

    await waitFor(() => {
      expect(router.state.location.pathname).toBe('/project/default/editor/99')
      expect(router.state.location.search).toEqual({ schema: 'billing' })
    })
  })
})
