import type { PGTable } from '@supabase/pg-meta'
import { createRootRoute, createRoute } from '@tanstack/react-router'
import { act, fireEvent, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { LOCAL_STORAGE_KEYS } from 'common'
import { mockAnimationsApi } from 'jsdom-testing-mocks'
import { http, HttpResponse } from 'msw'
import { toast } from 'sonner'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { z } from 'zod'

import { SidePanelEditor } from './SidePanelEditor'
import type { Schema } from '@/data/database/schemas-query'
import { ENTITY_TYPE } from '@/data/entity-types/entity-type-constants'
import type { Table } from '@/data/table-editor/table-editor-types'
import { searchString } from '@/lib/search-params'
import {
  createDatabaseSelectorState,
  DatabaseSelectorStateContext,
} from '@/state/database-selector'
import { createTableEditorState, TableEditorStateContext } from '@/state/table-editor'
import { TableEditorTableStateContextProvider } from '@/state/table-editor-table'
import { createTabsState, TabsStateContext } from '@/state/tabs'
import { createTestRouter, customRender } from '@/tests/lib/custom-render'
import { addAPIMock, mswServer } from '@/tests/lib/msw'
import { mockProjectSettings } from '@/tests/lib/project-connection-mocks'
import { mockProjectGrantContext } from '@/tests/lib/project-grant-mocks'

mockAnimationsApi()

const EDITOR_SEARCH = z.object({
  schema: searchString(),
  create: searchString(),
})

const createEditorRouter = (initialUrl: string) => {
  const rootRoute = createRootRoute()
  const projectRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: 'project/$ref',
  })
  const editorRoute = createRoute({
    getParentRoute: () => projectRoute,
    path: 'editor',
    validateSearch: EDITOR_SEARCH,
  })
  return createTestRouter(
    initialUrl,
    rootRoute.addChildren([projectRoute.addChildren([editorRoute])])
  )
}

const createMockRetrievedTable = ({
  id = 99,
  name,
  schema,
}: {
  id?: number
  name: string
  schema: string
}): PGTable => ({
  id,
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
  primary_keys: [{ schema, table_name: name, name: 'id', table_id: id }],
  relationships: [],
  columns: [
    {
      id: `${id}.1`,
      table_id: id,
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

const setupApiMocks = ({
  dbSchema,
  executedQueries,
  executedQueryKeys,
  insertErrorMessage,
}: {
  dbSchema: string
  executedQueries: string[]
  executedQueryKeys?: string[]
  insertErrorMessage?: string
}) => {
  mockProjectGrantContext({ ref: 'default' })
  mockProjectSettings()
  addAPIMock({
    method: 'get',
    path: '/platform/projects/:ref/config/postgrest',
    response: {
      db_schema: dbSchema,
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
      const key = new URL(request.url).searchParams.get('key')
      if (key && executedQueryKeys) executedQueryKeys.push(key)

      const body = (await request.json()) as { query: string }
      const query = body.query
      executedQueries.push(query)

      if (insertErrorMessage && /^insert into/i.test(query.trim())) {
        return HttpResponse.json({ message: insertErrorMessage }, { status: 400 })
      }

      if (key === 'schemas') {
        return HttpResponse.json<Schema[]>([
          { id: 1, name: 'public', owner: 'postgres', comment: null },
          { id: 2, name: 'billing', owner: 'postgres', comment: null },
        ])
      }

      if (key === 'tables-public') {
        return HttpResponse.json<PGTable[]>([
          createMockRetrievedTable({ id: 50, schema: 'public', name: 'customers' }),
        ])
      }

      if (query.includes('grant_count')) {
        return HttpResponse.json<{ grant_count: number }[]>([{ grant_count: 3 }])
      }

      if (/CREATE TABLE\s+/i.test(query)) {
        return HttpResponse.json<unknown[]>([])
      }

      // pgMeta.tables.retrieve query includes schema and table name literals
      const retrieveSchemaMatch = query.match(/schema\s*=\s*'([^']+)'/i)
      const retrieveNameMatch = query.match(/name\s*=\s*'([^']+)'/i)
      if (retrieveSchemaMatch && retrieveNameMatch) {
        return HttpResponse.json<PGTable[]>([
          createMockRetrievedTable({
            id: retrieveNameMatch[1] === 'customers' ? 50 : 99,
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
}

describe('SidePanelEditor new-table draft schema binding', () => {
  let executedQueries: string[]

  beforeEach(() => {
    executedQueries = []
    localStorage.removeItem(LOCAL_STORAGE_KEYS.LAST_SELECTED_SCHEMA('default'))
  })

  afterEach(() => {
    localStorage.removeItem(LOCAL_STORAGE_KEYS.LAST_SELECTED_SCHEMA('default'))
  })

  it('keeps an open new-table draft bound to its opening schema when URL schema changes or drops via Back', async () => {
    const user = userEvent.setup()
    const executedQueryKeys: string[] = []
    // Expose `public`, leave `billing` unexposed so Data API exposure UI visibly distinguishes schemas.
    setupApiMocks({ dbSchema: 'public', executedQueries, executedQueryKeys })

    const router = createEditorRouter('/project/default/editor?schema=billing')
    const tableEditor = createTableEditorState()
    const tabs = createTabsState('default')
    const onTableCreated = vi.fn()

    customRender(
      <TableEditorStateContext.Provider value={tableEditor}>
        <TabsStateContext.Provider value={tabs}>
          <SidePanelEditor onTableCreated={onTableCreated} />
        </TabsStateContext.Provider>
      </TableEditorStateContext.Provider>,
      { router }
    )

    act(() => {
      tableEditor.onAddTable()
    })

    const dialog = await screen.findByRole('dialog')
    expect(dialog).toHaveTextContent('Create a new table under billing')
    expect(
      await screen.findByText('The "billing" schema is not exposed via the Data API')
    ).toBeInTheDocument()
    expect(screen.getByRole('switch')).toBeDisabled()

    const nameInput = screen.getByTestId('table-name-input')
    await user.click(nameInput)
    await user.paste('invoices')

    // Another tab updates localStorage, then the user navigates Back (dropping `?schema=`)
    // and also changes `?schema=` explicitly to `public`.
    localStorage.setItem(LOCAL_STORAGE_KEYS.LAST_SELECTED_SCHEMA('default'), 'other_tab')
    await act(async () => {
      await router.navigate({ href: '/project/default/editor?create=table', replace: true })
    })
    await act(async () => {
      await router.navigate({
        href: '/project/default/editor?create=table&schema=public',
        replace: true,
      })
    })

    // Open draft header, Data API settings, and foreign-key UI must stay pinned to `billing`.
    expect(screen.getByRole('dialog')).toHaveTextContent('Create a new table under billing')
    expect(
      screen.getByText('The "billing" schema is not exposed via the Data API')
    ).toBeInTheDocument()
    expect(screen.getByRole('switch')).toBeDisabled()

    expect(executedQueryKeys).toContain('foreign-key-constraints-billing')
    expect(executedQueryKeys).not.toContain('foreign-key-constraints-public')

    await user.click(await screen.findByRole('button', { name: 'Add foreign key relation' }))
    const tableSelectTrigger = await screen.findByRole('combobox', {
      name: 'Select a table to reference to',
    })
    await user.click(tableSelectTrigger)
    await user.click(
      within(await screen.findByRole('listbox')).getByRole('option', { name: /customers/i })
    )
    expect(
      await screen.findByRole('combobox', { name: 'Column from billing.invoices' })
    ).toBeInTheDocument()
    expect(
      screen.queryByRole('combobox', { name: 'Column from public.invoices' })
    ).not.toBeInTheDocument()

    // Close the nested ForeignKeySelector panel before saving the table.
    const cancelButtons = screen.getAllByRole('button', { name: 'Cancel' })
    await user.click(cancelButtons[cancelButtons.length - 1])
    await user.click(await screen.findByRole('button', { name: 'Discard changes' }))
    await waitFor(() => {
      expect(screen.queryByText('Select a table to reference to')).not.toBeInTheDocument()
    })

    fireEvent.click(screen.getByRole('button', { name: 'Save' }))

    await waitFor(() => {
      expect(onTableCreated).toHaveBeenCalledWith(
        expect.objectContaining({ schema: 'billing', name: 'invoices' })
      )
    })

    const createTableSql = executedQueries.find((query) => query.includes('CREATE TABLE'))
    expect(createTableSql).toContain('CREATE TABLE billing.invoices')
    expect(createTableSql).not.toContain('public.invoices')
    expect(createTableSql).not.toContain('other_tab.invoices')
  })

  it('preserves user-toggled Data API access on an exposed schema and latches a new schema on next open', async () => {
    const user = userEvent.setup()
    setupApiMocks({ dbSchema: 'public, billing', executedQueries })

    const router = createEditorRouter('/project/default/editor?schema=billing')
    const databaseSelector = createDatabaseSelectorState()
    databaseSelector.setSelectedDatabaseId('default')
    const tableEditor = createTableEditorState()
    const tabs = createTabsState('default')

    customRender(
      <DatabaseSelectorStateContext.Provider value={databaseSelector}>
        <TableEditorStateContext.Provider value={tableEditor}>
          <TabsStateContext.Provider value={tabs}>
            <SidePanelEditor />
          </TabsStateContext.Provider>
        </TableEditorStateContext.Provider>
      </DatabaseSelectorStateContext.Provider>,
      { router }
    )

    act(() => {
      tableEditor.onAddTable()
    })

    expect(await screen.findByRole('dialog')).toHaveTextContent('Create a new table under billing')

    const nameInput = screen.getByTestId('table-name-input')
    await user.click(nameInput)
    await user.paste('invoices')

    const apiSwitch = screen.getByRole('switch')
    await waitFor(() => {
      expect(apiSwitch).not.toBeDisabled()
      expect(apiSwitch).toBeChecked()
    })
    expect(
      await screen.findByDisplayValue('https://default.supabase.co/rest/v1/billing.invoices')
    ).toBeInTheDocument()

    // User explicitly turns Data API access OFF for this new table.
    await user.click(apiSwitch)
    expect(apiSwitch).not.toBeChecked()

    // Changing `?schema=` while the panel is open must not reset Data API privileges or API URL.
    await act(async () => {
      await router.navigate({
        href: '/project/default/editor?create=table&schema=public',
        replace: true,
      })
    })

    expect(screen.getByRole('dialog')).toHaveTextContent('Create a new table under billing')
    expect(screen.getByRole('switch')).not.toBeChecked()
    expect(
      await screen.findByDisplayValue('https://default.supabase.co/rest/v1/billing.invoices')
    ).toBeInTheDocument()

    // Closing and opening a new table again latches the newly active schema (`public`).
    act(() => {
      tableEditor.closeSidePanel()
    })
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    })

    act(() => {
      tableEditor.onAddTable()
    })

    expect(await screen.findByRole('dialog')).toHaveTextContent('Create a new table under public')
  })

  it('keeps the new table panel and `?create=` in step', async () => {
    setupApiMocks({ dbSchema: 'public', executedQueries: [], executedQueryKeys: [] })

    const router = createEditorRouter('/project/default/editor?create=table')
    const tableEditor = createTableEditorState()

    customRender(
      <TableEditorStateContext.Provider value={tableEditor}>
        <TabsStateContext.Provider value={createTabsState('default')}>
          <SidePanelEditor />
        </TabsStateContext.Provider>
      </TableEditorStateContext.Provider>,
      { router }
    )

    // Opened by the URL, and closing the panel removes the param
    expect(await screen.findByRole('dialog')).toHaveTextContent('Create a new table')
    // Already in the URL, so nothing is added for Back to step through
    expect(router.history.length).toBe(1)
    act(() => tableEditor.closeSidePanel())
    await waitFor(() => expect(router.state.location.href).toBe('/project/default/editor'))

    // Opened from the UI adds the param, and removing the param closes the panel
    act(() => tableEditor.onAddTable())
    await waitFor(() =>
      expect(router.state.location.href).toBe('/project/default/editor?create=table')
    )
    await act(async () => router.history.push('/project/default/editor'))
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(tableEditor.sidePanel).toBeUndefined()
  })

  it('closes the new table panel on Back, without carrying its edits to the next one', async () => {
    const user = userEvent.setup()
    setupApiMocks({ dbSchema: 'public', executedQueries: [], executedQueryKeys: [] })

    const router = createEditorRouter('/project/default/editor')
    const tableEditor = createTableEditorState()

    customRender(
      <TableEditorStateContext.Provider value={tableEditor}>
        <TabsStateContext.Provider value={createTabsState('default')}>
          <SidePanelEditor />
        </TabsStateContext.Provider>
      </TableEditorStateContext.Provider>,
      { router }
    )

    act(() => tableEditor.onAddTable())
    await waitFor(() =>
      expect(router.state.location.href).toBe('/project/default/editor?create=table')
    )
    await user.type(within(await screen.findByRole('dialog')).getByLabelText('Name'), 'drafts')

    await act(async () => router.history.back())
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(router.state.location.href).toBe('/project/default/editor')

    act(() => tableEditor.onAddTable())
    const dialog = await screen.findByRole('dialog')
    await user.click(within(dialog).getByRole('button', { name: 'Cancel' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument()
    await waitFor(() => expect(router.state.location.href).toBe('/project/default/editor'))

    // Closing adds an entry too, so Back reopens the panel
    await act(async () => router.history.back())
    expect(await screen.findByRole('dialog')).toHaveTextContent('Create a new table')
  })

  it('adds and removes `?create=column` along with the new column panel', async () => {
    setupApiMocks({ dbSchema: 'public', executedQueries: [], executedQueryKeys: [] })

    const router = createEditorRouter('/project/default/editor?create=column')
    const tableEditor = createTableEditorState()
    const table: Table = {
      ...createMockRetrievedTable({ name: 'invoices', schema: 'public' }),
      entity_type: ENTITY_TYPE.TABLE,
      columns: [],
      relationships: [],
    }

    customRender(
      <TableEditorStateContext.Provider value={tableEditor}>
        <TabsStateContext.Provider value={createTabsState('default')}>
          <TableEditorTableStateContextProvider projectRef="default" table={table}>
            <SidePanelEditor selectedTable={table} />
          </TableEditorTableStateContextProvider>
        </TabsStateContext.Provider>
      </TableEditorStateContext.Provider>,
      { router }
    )

    await waitFor(() => expect(tableEditor.sidePanel).toEqual({ type: 'column' }))
    act(() => tableEditor.closeSidePanel())
    await waitFor(() => expect(router.state.location.href).toBe('/project/default/editor'))

    act(() => tableEditor.onAddColumn())
    await waitFor(() =>
      expect(router.state.location.href).toBe('/project/default/editor?create=column')
    )
  })
})

describe('SidePanelEditor new table from pasted data', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('reports an error instead of success when the rows fail to insert', async () => {
    const user = userEvent.setup()
    const toastSuccess = vi.spyOn(toast, 'success')
    const toastError = vi.spyOn(toast, 'error')
    const onTableCreated = vi.fn()
    setupApiMocks({
      dbSchema: 'public',
      executedQueries: [],
      insertErrorMessage: 'value is out of range for type bigint',
    })

    const tableEditor = createTableEditorState()
    customRender(
      <TableEditorStateContext.Provider value={tableEditor}>
        <TabsStateContext.Provider value={createTabsState('default')}>
          <SidePanelEditor onTableCreated={onTableCreated} />
        </TabsStateContext.Provider>
      </TableEditorStateContext.Provider>,
      { router: createEditorRouter('/project/default/editor?schema=public') }
    )
    act(() => {
      tableEditor.onAddTable()
    })

    await user.click(await screen.findByTestId('table-name-input'))
    await user.paste('payments')

    await user.click(screen.getByRole('button', { name: 'Import data from CSV' }))
    await user.click(await screen.findByRole('tab', { name: 'Paste text' }))
    await user.click(within(screen.getByRole('tabpanel')).getByRole('textbox'))
    await user.paste('customer,amount\nacme,42')
    await screen.findByText(/Your table will have 1 rows/)
    const saveButtons = screen.getAllByRole('button', { name: 'Save' })
    await user.click(saveButtons[saveButtons.length - 1])
    await waitFor(() => {
      expect(screen.queryByRole('tab', { name: 'Paste text' })).not.toBeInTheDocument()
    })

    await user.click(screen.getByRole('button', { name: 'Save' }))

    await waitFor(() => {
      expect(onTableCreated).toHaveBeenCalled()
    })
    expect(toastError).toHaveBeenCalledWith(
      'Created table payments, but there was an error importing its data: value is out of range for type bigint',
      expect.anything()
    )
    expect(toastSuccess).not.toHaveBeenCalled()
  })
})
