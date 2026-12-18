import { QueryClient } from '@tanstack/react-query'
import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { mockAnimationsApi } from 'jsdom-testing-mocks'
import { HttpResponse } from 'msw'
import { toast, Toaster } from 'sonner'
import { describe, expect, it, vi } from 'vitest'

import { Header } from './Header'
import { ENTITY_TYPE } from '@/data/entity-types/entity-type-constants'
import type { Table } from '@/data/table-editor/table-editor-types'
import { TableEditorStateContextProvider } from '@/state/table-editor'
import {
  createTableEditorTableState,
  TableEditorTableStateContext,
} from '@/state/table-editor-table'
import { customRender } from '@/tests/lib/custom-render'
import { addAPIMock, type APIErrorBody } from '@/tests/lib/msw'
import { mockProjectGrantContext } from '@/tests/lib/project-grant-mocks'
import { recordTelemetry } from '@/tests/lib/telemetry-recorder'

mockAnimationsApi()

// jsdom cannot download blobs.
vi.mock('file-saver', () => ({ default: () => {} }))

const table: Table = {
  entity_type: ENTITY_TYPE.TABLE,
  id: 1,
  schema: 'private_schema',
  name: 'private_table',
  rls_enabled: false,
  rls_forced: false,
  replica_identity: 'DEFAULT',
  bytes: 0,
  size: '0 bytes',
  live_rows_estimate: 200,
  dead_rows_estimate: 0,
  comment: null,
  primary_keys: [],
  relationships: [],
  columns: [
    {
      id: '1.1',
      table_id: 1,
      schema: 'private_schema',
      table: 'private_table',
      name: 'private_column',
      ordinal_position: 1,
      data_type: 'text',
      format: 'text',
      is_identity: false,
      identity_generation: null,
      is_generated: false,
      is_nullable: true,
      is_updatable: true,
      is_unique: false,
      check: null,
      default_value: null,
      enums: [],
      comment: null,
    },
  ],
}

async function renderHeader({ projectAvailable = true } = {}) {
  toast.dismiss()
  const user = userEvent.setup()
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  const events = recordTelemetry()
  mockProjectGrantContext({ ref: 'default' })
  if (!projectAvailable) {
    addAPIMock({
      method: 'get',
      path: '/platform/projects/:ref',
      response: () => HttpResponse.json<APIErrorBody>({ message: 'Not found' }, { status: 404 }),
    })
  }
  addAPIMock({
    method: 'post',
    path: '/platform/pg-meta/:ref/query',
    response: ({ request }) => {
      const key = new URL(request.url).searchParams.get('key')
      if (key === 'table-editor-1') return HttpResponse.json<unknown[]>([{ entity: table }])
      if (key === 'table-rows-count-1') return HttpResponse.json<unknown[]>([{ count: 200 }])
      // fetchAllTableRows sends an empty query key for the export.
      if (key === 'table-rows-1' || key === '')
        return HttpResponse.json<unknown[]>([{ private_column: 'private_row' }])
      return HttpResponse.json<unknown[]>([])
    },
  })

  const state = createTableEditorTableState({
    projectRef: 'default',
    table,
    editable: false,
    onAddColumn: vi.fn(),
    onExpandJSONEditor: vi.fn(),
    onExpandTextEditor: vi.fn(),
  })
  state.setSelectedRows(new Set([0]))

  customRender(
    <TableEditorStateContextProvider>
      <TableEditorTableStateContext.Provider value={state}>
        <Header customHeader={null} isRefetching={false} />
        <Toaster />
      </TableEditorTableStateContext.Provider>
    </TableEditorStateContextProvider>,
    { initialUrl: '/project/default/editor/1', queryClient }
  )

  if (projectAvailable) {
    await screen.findByRole('button', { name: 'Select all rows in table' })
    // The count can reveal the button before the rows are available to select.
    await waitFor(() => expect(queryClient.isFetching()).toBe(0))
  }

  const choose = async (menu: 'Copy' | 'Export', name: string | RegExp) => {
    await user.click(screen.getByRole('button', { name: menu }))
    await user.click(await screen.findByRole('menuitem', { name }))
  }
  const exportEvents = () =>
    events.filter((event) => event.action === 'table_editor_rows_export_clicked')
  const expectSingleExport = async (format: string, allRowsSelected: boolean) => {
    await waitFor(() => expect(exportEvents()).toHaveLength(1))
    expect(exportEvents()[0].custom_properties).toMatchObject({
      format,
      allRowsSelected,
      feature_area: 'Table Editor',
      resource_type: 'table',
      entry_source: 'other',
    })
    expect(JSON.stringify(exportEvents())).not.toContain('private_')
  }
  return { user, choose, exportEvents, expectSingleExport }
}

describe('selected row export telemetry', () => {
  it.each(['csv', 'sql', 'json'])(
    'tracks one %s export for a partial selection without leaking data',
    async (format) => {
      const { choose, expectSingleExport } = await renderHeader()
      await choose('Export', `Export as ${format.toUpperCase()}`)
      await screen.findByText('Successfully exported 1 rows')

      await expectSingleExport(format, false)
    }
  )

  it.each(['csv', 'sql', 'cli'])(
    'tracks one %s click for all rows even when the dialog is dismissed',
    async (format) => {
      const { user, choose, exportEvents, expectSingleExport } = await renderHeader()
      await user.click(screen.getByRole('button', { name: 'Select all rows in table' }))
      const cli = format === 'cli'
      await choose('Export', cli ? /Export via CLI/ : `Export as ${format.toUpperCase()}`)
      const dialog = await screen.findByRole('dialog', {
        name: cli ? 'Export table data via CLI' : 'Confirm to export data',
      })
      await expectSingleExport(format, true)
      if (cli) await user.keyboard('{Escape}')
      else await user.click(within(dialog).getByRole('button', { name: 'Cancel' }))
      await waitFor(() => expect(dialog).not.toBeInTheDocument())
      expect(exportEvents()).toHaveLength(1)
    }
  )

  it('tracks only one CSV export when the user confirms exporting all rows', async () => {
    const { user, choose, expectSingleExport } = await renderHeader()
    await user.click(screen.getByRole('button', { name: 'Select all rows in table' }))
    await choose('Export', 'Export as CSV')
    const dialog = await screen.findByRole('dialog', { name: 'Confirm to export data' })
    await user.click(within(dialog).getByRole('button', { name: 'Submit' }))
    await screen.findByText('Successfully exported 1 rows')

    await expectSingleExport('csv', true)
  })

  it.each(['CSV', 'SQL', 'JSON'])('does not track Copy as %s', async (format) => {
    const { choose, exportEvents } = await renderHeader()
    await choose('Copy', `Copy as ${format}`)
    await screen.findByText('Copied rows to clipboard')
    expect(exportEvents()).toHaveLength(0)
  })

  it.each(['CSV', 'SQL', 'JSON'])('skips %s export tracking without a project', async (format) => {
    const { choose, exportEvents } = await renderHeader({ projectAvailable: false })
    await choose('Export', `Export as ${format}`)
    await screen.findByText('Project is required')
    expect(exportEvents()).toHaveLength(0)
  })
})
