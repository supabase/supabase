import { act, fireEvent, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { consentState, LOCAL_STORAGE_KEYS } from 'common'
import { mockAnimationsApi } from 'jsdom-testing-mocks'
import { HttpResponse } from 'msw'
import type { ReactNode } from 'react'
import { afterEach, beforeEach, describe, expect, it, onTestFinished, vi } from 'vitest'

import { TABLE_SEARCH_TRACK_DEBOUNCE_MS, TableEditorMenu } from './TableEditorMenu'
import { ENTITY_TYPE } from '@/data/entity-types/entity-type-constants'
import type { EntityTypesResponse } from '@/data/entity-types/entity-types-infinite-query'
import { useQuerySchemaState } from '@/hooks/misc/useSchemaQueryState'
import { TableEditorStateContextProvider } from '@/state/table-editor'
import { customRender } from '@/tests/lib/custom-render'
import { addAPIMock } from '@/tests/lib/msw'
import { mockPermissions } from '@/tests/lib/msw-permissions'
import { allPermissionsFor } from '@/tests/lib/permissions-fixtures'

mockAnimationsApi()

describe('TableEditorMenu', () => {
  const telemetryRequests: Array<Record<string, unknown>> = []

  beforeEach(() => {
    telemetryRequests.length = 0

    const previousConsent = consentState.hasConsented
    consentState.hasConsented = true
    onTestFinished(() => {
      consentState.hasConsented = previousConsent
    })

    mockPermissions(allPermissionsFor(['default-org']))

    addAPIMock({ method: 'get', path: '/platform/projects/:ref/run-lints', response: [] })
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
      method: 'get',
      path: '/platform/projects/:ref',
      // @ts-expect-error partial project response for useSelectedProjectQuery
      response: {
        cloud_provider: 'localhost',
        id: 1,
        inserted_at: '2021-08-02T06:40:40.646Z',
        name: 'Default Project',
        organization_id: 1,
        ref: 'default',
        region: 'local',
        status: 'ACTIVE_HEALTHY',
      },
    })

    addAPIMock({
      method: 'post',
      path: '/platform/pg-meta/:ref/query',
      response: async ({ request }) => {
        const { query } = (await request.json()) as { query: string }
        if (query.includes('pg_namespace') && !query.includes('pg_class')) {
          return HttpResponse.json([
            { id: 1, name: 'public' },
            { id: 2, name: 'auth' },
            { id: 3, name: 'custom_app' },
          ])
        }
        if (query.includes('entities') && query.includes('count')) {
          const orders = {
            id: 10,
            schema: 'public',
            name: 'orders',
            type: ENTITY_TYPE.TABLE,
            comment: null,
            rls_enabled: true,
            is_partition: false,
          }
          const entities = /c\.relkind in \([^)]*'r'/.test(query) ? [orders] : []
          return HttpResponse.json<EntityTypesResponse[]>([
            { data: { entities, count: entities.length } },
          ])
        }
        return HttpResponse.json<unknown[]>([])
      },
    })

    addAPIMock({
      method: 'post',
      path: '/platform/telemetry/event',
      response: async ({ request }) => {
        telemetryRequests.push((await request.json()) as Record<string, unknown>)
        return HttpResponse.json<Record<string, never>>({}, { status: 201 })
      },
    })
  })

  afterEach(() => {
    vi.useRealTimers()
    localStorage.removeItem(LOCAL_STORAGE_KEYS.LAST_SELECTED_SCHEMA('default'))
  })

  const ExternalSchemaSwitcher = ({ schema }: { schema: string }) => {
    const { setSelectedSchema } = useQuerySchemaState()
    return (
      <button type="button" tabIndex={0} onClick={() => setSelectedSchema(schema)}>
        Switch schema externally
      </button>
    )
  }

  const renderMenu = (extra?: ReactNode) =>
    customRender(
      <TableEditorStateContextProvider>
        <TableEditorMenu />
        {extra}
      </TableEditorStateContextProvider>,
      {
        initialUrl: '/project/default/editor?schema=public',
      }
    )

  it('lets users reset a type filter that hides every table in the schema', async () => {
    // The virtualized list needs a nonzero viewport height in JSDOM.
    const height = vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(400)
    onTestFinished(() => {
      height.mockRestore()
    })
    const user = userEvent.setup()
    renderMenu()

    await waitFor(() => expect(screen.getByText('orders')).toBeVisible())
    const filterStatus = screen.getByRole('status')
    expect(filterStatus).toBeEmptyDOMElement()

    await user.click(screen.getByRole('button', { name: 'Filter' }))
    await user.click(await screen.findByRole('checkbox', { name: /^table$/i }))
    await user.keyboard('{Escape}')

    await waitFor(() =>
      expect(
        within(filterStatus).getByText('No tables or views match the selected types.')
      ).toBeVisible()
    )
    expect(screen.queryByText('No tables or views')).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Reset filters' }))
    await waitFor(() => expect(screen.getByText('orders')).toBeVisible())
    expect(screen.getByRole('status')).toBe(filterStatus)
    expect(filterStatus).toBeEmptyDOMElement()
  })

  it('tracks schema switches once per change with the schema type and no schema names', async () => {
    const user = userEvent.setup()
    renderMenu()

    const trigger = await screen.findByTestId('schema-selector')

    // Re-selecting the current schema should not fire an event
    await user.click(trigger)
    await user.click(await screen.findByRole('option', { name: 'public' }))
    expect(telemetryRequests).toHaveLength(0)

    // Switch to a protected schema (verifies cmdk option click fires once, not twice)
    await user.click(trigger)
    await user.click(await screen.findByRole('option', { name: 'auth' }))

    await waitFor(() => {
      expect(telemetryRequests).toMatchObject([
        {
          action: 'table_editor_schema_selector_updated',
          custom_properties: { schemaType: 'protected' },
        },
      ])
    })

    // Switch to a custom schema
    await user.click(trigger)
    await user.click(await screen.findByRole('option', { name: 'custom_app' }))

    await waitFor(() => {
      expect(telemetryRequests).toHaveLength(2)
    })
    expect(telemetryRequests[1]).toMatchObject({
      action: 'table_editor_schema_selector_updated',
      custom_properties: { schemaType: 'custom' },
    })
    expect(JSON.stringify(telemetryRequests)).not.toContain('custom_app')
  })

  it('debounces table search and cancels pending events when cleared or switching schemas', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    renderMenu(<ExternalSchemaSwitcher schema="custom_app" />)

    const searchInput = await screen.findByPlaceholderText('Search tables...')

    // Rapid edits collapse into a single debounced event with no query text
    fireEvent.change(searchInput, { target: { value: 'u' } })
    fireEvent.change(searchInput, { target: { value: 'us' } })
    fireEvent.change(searchInput, { target: { value: 'users_secret' } })

    expect(telemetryRequests).toHaveLength(0)

    await act(async () => {
      await vi.advanceTimersByTimeAsync(TABLE_SEARCH_TRACK_DEBOUNCE_MS)
    })

    await waitFor(() => {
      expect(telemetryRequests).toHaveLength(1)
    })
    expect(telemetryRequests[0]).toMatchObject({
      action: 'table_editor_table_search_submitted',
    })
    expect(JSON.stringify(telemetryRequests)).not.toContain('users_secret')

    // Clearing before debounce elapses cancels the event
    fireEvent.change(searchInput, { target: { value: 'orders' } })
    fireEvent.change(searchInput, { target: { value: '' } })

    await act(async () => {
      await vi.advanceTimersByTimeAsync(TABLE_SEARCH_TRACK_DEBOUNCE_MS)
    })

    expect(telemetryRequests).toHaveLength(1)

    // Switching schemas via the selector while a search debounce is pending cancels the search event
    fireEvent.change(searchInput, { target: { value: 'invoices' } })
    await user.click(await screen.findByTestId('schema-selector'))
    await user.click(await screen.findByRole('option', { name: 'auth' }))

    await act(async () => {
      await vi.advanceTimersByTimeAsync(TABLE_SEARCH_TRACK_DEBOUNCE_MS)
    })

    await waitFor(() => {
      expect(telemetryRequests).toHaveLength(2)
    })
    expect(telemetryRequests[1]).toMatchObject({
      action: 'table_editor_schema_selector_updated',
      custom_properties: { schemaType: 'protected' },
    })

    // Switching schemas externally (e.g. clicking a table tab in another schema) also cancels the search event
    fireEvent.change(searchInput, { target: { value: 'payments' } })
    await user.click(screen.getByRole('button', { name: 'Switch schema externally' }))

    await act(async () => {
      await vi.advanceTimersByTimeAsync(TABLE_SEARCH_TRACK_DEBOUNCE_MS)
    })

    expect(telemetryRequests).toHaveLength(2)
  })
})
