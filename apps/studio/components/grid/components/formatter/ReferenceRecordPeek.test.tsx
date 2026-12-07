import { QueryClient } from '@tanstack/react-query'
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { mockAnimationsApi, mockResizeObserver } from 'jsdom-testing-mocks'
import { HttpResponse } from 'msw'
import type { CalculatedColumn, RenderCellProps } from 'react-data-grid'
import { toast } from 'sonner'
import { afterEach, expect, test, vi } from 'vitest'

import { ColumnMenu } from '../menu/ColumnMenu'
import { BinaryFormatter } from './BinaryFormatter'
import { BooleanFormatter } from './BooleanFormatter'
import { DefaultFormatter } from './DefaultFormatter'
import { JsonFormatter } from './JsonFormatter'
import { ReferenceRecordPeek } from './ReferenceRecordPeek'
import { ADD_COLUMN_KEY } from '@/components/grid/constants'
import { parseSupaTable } from '@/components/grid/SupabaseGrid.utils'
import type { Filter, SupaRow } from '@/components/grid/types'
import { getGridColumns } from '@/components/grid/utils/gridColumns'
import { databaseExtensionsKeys } from '@/data/database-extensions/keys'
import type {
  ForeignKeyConstraint,
  ForeignKeyConstraintRaw,
} from '@/data/database/foreign-key-constraints-query'
import { ENTITY_TYPE } from '@/data/entity-types/entity-type-constants'
import { projectKeys } from '@/data/projects/keys'
import type { ProjectDetail } from '@/data/projects/project-detail-query'
import { tableEditorKeys } from '@/data/table-editor/keys'
import type { Table } from '@/data/table-editor/table-editor-types'
import { tableKeys } from '@/data/tables/keys'
import type { SafePostgresColumn } from '@/lib/postgres-types'
import {
  createRoleImpersonationState,
  RoleImpersonationStateContext,
} from '@/state/role-impersonation-state'
import {
  TableEditorTableStateContextProvider,
  useTableEditorTableStateSnapshot,
} from '@/state/table-editor-table'
import { customRender } from '@/tests/lib/custom-render'
import { addAPIMock } from '@/tests/lib/msw'

mockAnimationsApi()
const resizeObserver = mockResizeObserver()
const MASK = '••••••••'
const ref = 'default'
const connectionString = 'postgresql://localhost:5432/postgres'
const project: ProjectDetail = {
  ref,
  connectionString,
  id: 1,
  name: 'Test project',
  status: 'ACTIVE_HEALTHY',
  cloud_provider: 'AWS',
  region: 'us-east-1',
  db_host: 'localhost',
  restUrl: 'http://localhost:54321',
  organization_id: 1,
  subscription_id: 'test',
  inserted_at: '2026-01-01T00:00:00.000Z',
  updated_at: '2026-01-01T00:00:00.000Z',
  integration_source: null,
  high_availability: false,
  is_branch_enabled: false,
  is_physical_backups_enabled: false,
}
const filter: Filter = { column: 'id', operator: '=', value: 'sample-key' }

function makeTable(id: number, name: string, columns: Partial<SafePostgresColumn>[]): Table {
  return {
    entity_type: ENTITY_TYPE.TABLE,
    id,
    name,
    schema: 'public',
    comment: null,
    rls_enabled: true,
    rls_forced: false,
    replica_identity: 'DEFAULT',
    bytes: 0,
    size: '0 bytes',
    live_rows_estimate: 0,
    dead_rows_estimate: 0,
    primary_keys: [],
    relationships: [],
    columns: columns.map((column, i) => ({
      id: `${id}.${i + 1}`,
      table_id: id,
      schema: 'public',
      table: name,
      name: 'id',
      ordinal_position: i + 1,
      data_type: 'text',
      format: 'text',
      is_identity: false,
      identity_generation: null,
      is_generated: false,
      is_nullable: false,
      is_updatable: true,
      is_unique: false,
      check: null,
      default_value: null,
      enums: [],
      comment: null,
      ...column,
    })),
  }
}

const sourceId = 10
const targetId = 20
const sensitive = { comment: '[SENSITIVE]' }
const source = makeTable(sourceId, 'orders', [
  { name: 'public_label', ...sensitive },
  { name: 'ssn', ...sensitive },
])
const target = makeTable(targetId, 'customers', [
  { name: 'id' },
  { name: 'tenant' },
  { name: 'public_label' },
  { name: 'ssn', ...sensitive },
  { name: 'details', data_type: 'jsonb', format: 'jsonb', ...sensitive },
  { name: 'active', data_type: 'boolean', format: 'bool', ...sensitive },
  { name: 'token', data_type: 'bytea', format: 'bytea', ...sensitive },
])
const targetRow = {
  idx: 0,
  id: 'sample-key',
  tenant: 'sample-tenant',
  public_label: 'Public label',
  ssn: 'private value',
  details: '{"private":true}',
  active: true,
  token: '\\xfeed',
}

function makeQueryClient(sourceTable = source, targetTable = target) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false, staleTime: Infinity } },
  })
  queryClient.setQueryData(projectKeys.detail(ref), project)
  queryClient.setQueryData(databaseExtensionsKeys.list(ref), [])
  queryClient.setQueryData(tableEditorKeys.tableEditor(ref, sourceTable.id), sourceTable)
  queryClient.setQueryData(tableEditorKeys.tableEditor(ref, targetTable.id), targetTable)
  queryClient.setQueryData(
    tableKeys.retrieve(ref, targetTable.name, targetTable.schema),
    targetTable
  )
  return queryClient
}

function mockGridSql({
  fk,
  getRows = () => [targetRow],
}: {
  fk?: ForeignKeyConstraint
  getRows?: (query: string) => SupaRow[] | Promise<SupaRow[]>
} = {}) {
  addAPIMock({
    method: 'post',
    path: '/platform/pg-meta/:ref/query',
    response: async ({ request }) => {
      if (fk && new URL(request.url).searchParams.get('key') === 'foreign-key-constraints-public') {
        return HttpResponse.json<ForeignKeyConstraintRaw[]>([
          {
            ...fk,
            source_id: String(fk.source_id),
            target_id: String(fk.target_id),
            source_columns: `{${fk.source_columns.join(',')}}`,
            target_columns: `{${fk.target_columns.join(',')}}`,
          },
        ])
      }
      const { query } = (await request.json()) as { query: string }
      return HttpResponse.json<SupaRow[]>(await getRows(query))
    },
  })
}

function cellProps(column: CalculatedColumn<SupaRow>, row: SupaRow): RenderCellProps<SupaRow> {
  return {
    column,
    row,
    rowIdx: row.idx,
    tabIndex: -1,
    isCellEditable: false,
    onRowChange: () => {},
  }
}

function TestCell({ column, row }: { column: CalculatedColumn<SupaRow>; row: SupaRow }) {
  return column.renderCell?.(cellProps(column, row))
}

function peekUrl(name: string) {
  const link = screen.getByRole<HTMLAnchorElement>('link', { name })
  return new URL(link.href)
}

function viewRecordButton() {
  return screen.getByRole('button', { name: 'View referencing record' })
}

afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
})

test.each([
  ['text', DefaultFormatter, 'visible', 'visible', 'EMPTY'],
  ['JSON', JsonFormatter, '{ "key": "value" }', '{"key":"value"}', 'EMPTY'],
  ['truncated JSON', JsonFormatter, '{"key":...', '{"key":...', 'EMPTY'],
  ['boolean', BooleanFormatter, false, 'FALSE', MASK],
  ['binary', BinaryFormatter, { type: 'Buffer', data: [254, 237] }, '\\xfeed', 'NULL'],
] as const)(
  'masks %s values without masking nulls or changing empty-value rendering',
  (_type, Formatter, value, visible, empty) => {
    const [, column] = getGridColumns(parseSupaTable(target))
    const props = cellProps(column, { idx: 0, id: value })
    const view = render(<Formatter {...props} isMasked={false} />)
    expect(screen.getByText(visible)).toBeInTheDocument()
    view.rerender(<Formatter {...props} isMasked />)
    expect(screen.getByText(MASK)).toBeInTheDocument()
    expect(screen.queryByText(visible)).not.toBeInTheDocument()
    view.rerender(<Formatter {...props} row={{ idx: 0, id: null }} isMasked />)
    expect(screen.getByText('NULL')).toBeInTheDocument()
    view.rerender(<Formatter {...props} row={{ idx: 0, id: '' }} isMasked />)
    expect(screen.getByText(empty)).toBeInTheDocument()
  }
)

test('renders non-sensitive text, JSON, boolean, and binary grid cells without a table provider', () => {
  const table = makeTable(sourceId, 'orders', [
    { name: 'label' },
    { name: 'details', data_type: 'jsonb', format: 'jsonb' },
    { name: 'active', data_type: 'boolean', format: 'bool' },
    { name: 'token', data_type: 'bytea', format: 'bytea' },
  ])
  const [, ...columns]: CalculatedColumn<SupaRow>[] = getGridColumns(parseSupaTable(table))
  const row: SupaRow = {
    idx: 0,
    label: 'Order label',
    details: '{ "quantity": 2 }',
    active: false,
    token: { type: 'Buffer', data: [254, 237] },
  }

  render(
    <>
      {columns.map((column) => (
        <div key={column.key}>
          <TestCell column={column} row={row} />
        </div>
      ))}
    </>
  )

  for (const value of ['Order label', '{"quantity":2}', 'FALSE', '\\xfeed']) {
    expect(screen.getByText(value)).toBeVisible()
  }
})

function foreignKeyTables(count: number, sensitiveSource = false, sensitiveTarget = false) {
  const targetColumns = ['id', 'tenant'].slice(0, count)
  const names = ['customer_id', 'customer_tenant'].slice(0, count)
  const sourceTable = makeTable(
    sourceId,
    'orders',
    names.map((name) => ({ name, ...(sensitiveSource && sensitive) }))
  )
  const targetTable = sensitiveTarget
    ? {
        ...target,
        columns: target.columns.map((column) =>
          column.name === 'id' ? { ...column, ...sensitive } : column
        ),
      }
    : target
  sourceTable.relationships = names.map((name, i) => ({
    id: 1,
    constraint_name: 'customer_fk',
    source_schema: sourceTable.schema,
    source_table_name: sourceTable.name,
    source_column_name: name,
    target_table_schema: targetTable.schema,
    target_table_name: targetTable.name,
    target_column_name: targetColumns[i],
    deletion_action: 'a',
    update_action: 'a',
  }))
  const fk: ForeignKeyConstraint = {
    id: 1,
    constraint_name: 'customer_fk',
    source_id: sourceId,
    source_schema: sourceTable.schema,
    source_table: sourceTable.name,
    source_columns: names,
    target_id: targetId,
    target_schema: targetTable.schema,
    target_table: targetTable.name,
    target_columns: targetColumns,
    deletion_action: 'a',
    update_action: 'a',
  }
  return { sourceTable, targetTable, fk, names }
}

const sourceRow = { idx: 0, customer_id: 'sample-key', customer_tenant: 'sample-tenant' }

test.each([false, true])(
  'renders a non-sensitive FK and blank gutter without a table provider (target sensitive: %s)',
  async (sensitiveTarget) => {
    const { sourceTable, targetTable, fk } = foreignKeyTables(1, false, sensitiveTarget)
    const [, column, gutter] = getGridColumns(parseSupaTable(sourceTable), {
      tableId: sourceId,
      onAddColumn: () => {},
      onExpandJSONEditor: () => {},
      onExpandTextEditor: () => {},
    })
    mockGridSql({ fk })
    const view = customRender(
      <>
        <TestCell column={column} row={sourceRow} />
        <TestCell column={gutter} row={{ ...sourceRow, [ADD_COLUMN_KEY]: 'not a value column' }} />
      </>,
      { queryClient: makeQueryClient(sourceTable, targetTable) }
    )
    expect(view.container).toHaveTextContent('sample-key')
    expect(view.container).not.toHaveTextContent('not a value column')
    fireEvent.click(await screen.findByRole('button', { name: 'View referencing record' }))
    const url = peekUrl(sensitiveTarget ? 'Open table (unfiltered)' : 'Open table')
    expect(url.searchParams.getAll('filter')).toEqual(sensitiveTarget ? [] : ['id:eq:sample-key'])
  }
)

function SourceCells({ showMenus, row }: { showMenus: boolean; row: SupaRow }) {
  const { gridColumns } = useTableEditorTableStateSnapshot()
  const columns = gridColumns.slice(1, -1)
  return (
    <>
      {showMenus && columns.map((column) => <ColumnMenu key={column.key} column={column} />)}
      <TestCell column={columns[0]} row={row} />
    </>
  )
}

async function showColumnData(name: string) {
  fireEvent.keyDown(screen.getByRole('button', { name: `Column ${name} actions` }), {
    key: 'Enter',
  })
  await act(async () => fireEvent.click(screen.getByRole('menuitem', { name: 'Show data' })))
}

test.each([1, 2])(
  'closes the %i-column FK peek when its reveal expires after a header unmount',
  async (count) => {
    const { sourceTable, targetTable, fk, names } = foreignKeyTables(count, true)
    mockGridSql({ fk })
    const ui = (showMenus: boolean) => (
      <TableEditorTableStateContextProvider projectRef={ref} table={sourceTable}>
        <SourceCells showMenus={showMenus} row={sourceRow} />
      </TableEditorTableStateContextProvider>
    )
    const view = customRender(ui(true), {
      queryClient: makeQueryClient(sourceTable, targetTable),
    })
    await screen.findByRole('button', { name: 'View referencing record' })
    expect(screen.getByText(MASK)).toBeInTheDocument()
    vi.useFakeTimers({ shouldAdvanceTime: true })
    for (const name of names) {
      expect(viewRecordButton()).toHaveAttribute('aria-disabled', 'true')
      fireEvent.click(viewRecordButton())
      expect(screen.queryByRole('link', { name: /Open table/ })).not.toBeInTheDocument()
      await showColumnData(name)
    }
    expect(screen.getByText('sample-key')).toBeInTheDocument()
    expect(viewRecordButton()).not.toHaveAttribute('aria-disabled', 'true')
    fireEvent.click(viewRecordButton())
    expect(peekUrl('Open table (unfiltered)').searchParams.has('filter')).toBe(false)
    view.rerender(ui(false))
    expect(screen.getByRole('link', { name: 'Open table (unfiltered)' })).toBeVisible()
    await act(() => vi.advanceTimersByTimeAsync(5000))
    expect(screen.queryByRole('link', { name: /Open table/ })).not.toBeInTheDocument()
    expect(viewRecordButton()).toHaveAttribute('aria-disabled', 'true')
    expect(screen.getByText(MASK)).toBeInTheDocument()
  }
)

test.each(['remove the marker from', 'drop'])(
  'revokes a reveal when metadata updates %s the column',
  async (change) => {
    const row = { idx: 0, public_label: 'Source label', ssn: 'Source SSN' }
    const ui = (table: Table) => (
      <TableEditorTableStateContextProvider projectRef={ref} table={table}>
        <SourceCells showMenus row={row} />
      </TableEditorTableStateContextProvider>
    )
    const view = customRender(ui(source), { queryClient: makeQueryClient() })
    await showColumnData('public_label')
    expect(screen.getByText('Source label')).toBeInTheDocument()
    const columns =
      change === 'drop'
        ? source.columns.slice(1)
        : [{ ...source.columns[0], comment: null }, source.columns[1]]
    view.rerender(ui({ ...source, columns }))
    view.rerender(ui(source))
    expect(await screen.findByText(MASK)).toBeInTheDocument()
    expect(screen.queryByText('Source label')).not.toBeInTheDocument()
  }
)

test('masks only the target comments and warns only after a sensitive clipboard write succeeds', async () => {
  const user = userEvent.setup()
  vi.spyOn(document, 'hasFocus').mockReturnValue(true)
  const writeText = vi.spyOn(navigator.clipboard, 'writeText')
  const warning = vi.spyOn(toast, 'warning')
  const success = vi.spyOn(toast, 'success')
  const error = vi.spyOn(toast, 'error')
  mockGridSql()
  customRender(
    <TableEditorTableStateContextProvider projectRef={ref} table={source}>
      <SourceCells showMenus row={{ idx: 0, public_label: 'Source label' }} />
      <ReferenceRecordPeek table={target} filters={[filter]} />
    </TableEditorTableStateContextProvider>,
    { queryClient: makeQueryClient() }
  )
  const grid = screen.getByRole('grid')
  resizeObserver.mockElementSize(grid, { contentBoxSize: { inlineSize: 1400, blockSize: 140 } })
  resizeObserver.resize(grid)
  const visible = await within(grid).findByText(targetRow.public_label)
  await showColumnData('ssn')
  const masks = within(grid).getAllByText(MASK)
  expect(masks).toHaveLength(4)
  expect(within(grid).queryByText(targetRow.ssn)).not.toBeInTheDocument()

  const pending = Promise.withResolvers<void>()
  writeText.mockReturnValueOnce(pending.promise)
  fireEvent.contextMenu(masks[0])
  await user.click(screen.getByRole('menuitem', { name: 'Copy cell' }))
  expect(writeText).toHaveBeenLastCalledWith(targetRow.ssn)
  expect(warning).not.toHaveBeenCalled()
  expect(success).not.toHaveBeenCalled()
  await act(async () => pending.resolve())
  expect(warning).toHaveBeenCalledWith('Copied sensitive data to clipboard')

  fireEvent.contextMenu(visible)
  await user.click(screen.getByRole('menuitem', { name: 'Copy cell' }))
  expect(writeText).toHaveBeenLastCalledWith(targetRow.public_label)
  expect(success).toHaveBeenCalledWith('Copied cell value to clipboard')

  writeText.mockRejectedValueOnce(new Error('Clipboard denied'))
  fireEvent.contextMenu(masks[0])
  await user.click(screen.getByRole('menuitem', { name: 'Copy cell' }))
  expect(error).toHaveBeenCalledWith('Unable to copy to clipboard')
  expect(warning).toHaveBeenCalledTimes(1)
  expect(success).toHaveBeenCalledTimes(1)
})

test.each(['role', 'filter'])(
  'clears prior rows while requesting with a new %s',
  async (change) => {
    const role = createRoleImpersonationState(ref, { current: async () => undefined })
    const pending = Promise.withResolvers<SupaRow[]>()
    const newRequestSeen = vi.fn()
    mockGridSql({
      getRows: (query) => {
        const newRequest =
          change === 'role'
            ? query.includes("set_config('role', 'anon', true)")
            : query.includes("'next-key'")
        if (!newRequest) return [targetRow]
        newRequestSeen()
        return pending.promise
      },
    })
    const ui = (filters: Filter[]) => (
      <RoleImpersonationStateContext.Provider value={role}>
        <ReferenceRecordPeek table={target} filters={filters} />
      </RoleImpersonationStateContext.Provider>
    )
    const view = customRender(ui([filter]), { queryClient: makeQueryClient() })
    expect(await screen.findByText('sample-key')).toBeInTheDocument()
    if (change === 'role') {
      await act(() => role.setRole({ type: 'postgrest', role: 'anon' }))
    } else {
      view.rerender(ui([{ ...filter, value: 'next-key' }]))
    }
    await waitFor(() => expect(screen.queryByText('sample-key')).not.toBeInTheDocument())
    await waitFor(() => expect(newRequestSeen).toHaveBeenCalledOnce())
    pending.resolve([])
    expect(await screen.findByText('No results were returned')).toBeInTheDocument()
  }
)
