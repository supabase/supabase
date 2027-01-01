import { act, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HttpResponse } from 'msw'
import { describe, expect, it, vi } from 'vitest'

import { Pagination } from './Pagination'
import { ENTITY_TYPE } from '@/data/entity-types/entity-type-constants'
import type { Table } from '@/data/table-editor/table-editor-types'
import { TableEditorStateContextProvider } from '@/state/table-editor'
import {
  createTableEditorTableState,
  TableEditorTableStateContext,
} from '@/state/table-editor-table'
import { customRender } from '@/tests/lib/custom-render'
import { addAPIMock } from '@/tests/lib/msw'
import { mockProjectGrantContext } from '@/tests/lib/project-grant-mocks'

const table: Table = {
  entity_type: ENTITY_TYPE.TABLE,
  id: 1,
  schema: 'public',
  name: 'orders',
  rls_enabled: false,
  rls_forced: false,
  replica_identity: 'DEFAULT',
  bytes: 0,
  size: '0 bytes',
  live_rows_estimate: 450,
  dead_rows_estimate: 0,
  comment: null,
  primary_keys: [],
  relationships: [],
  columns: [
    {
      id: '1.1',
      table_id: 1,
      schema: 'public',
      table: 'orders',
      name: 'status',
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

async function renderPagination() {
  const user = userEvent.setup()
  const state = createTableEditorTableState({
    projectRef: 'default',
    table,
    editable: false,
    onAddColumn: vi.fn(),
    onExpandJSONEditor: vi.fn(),
    onExpandTextEditor: vi.fn(),
  })
  state.setFilters([{ column: 'status', operator: '=', value: 'pending' }])
  const unfilteredCount = Promise.withResolvers<number>()
  mockProjectGrantContext({ ref: 'default' })
  addAPIMock({
    method: 'post',
    path: '/platform/pg-meta/:ref/query',
    response: async ({ request }) => {
      const key = new URL(request.url).searchParams.get('key')
      if (key === 'table-editor-1') return HttpResponse.json<unknown[]>([{ entity: table }])
      if (key === 'table-rows-count-1') {
        const count = state.filters.length > 0 ? 12 : await unfilteredCount.promise
        return HttpResponse.json<unknown[]>([{ count }])
      }
      return HttpResponse.json<unknown[]>([])
    },
  })

  customRender(
    <TableEditorStateContextProvider>
      <TableEditorTableStateContext.Provider value={state}>
        <Pagination />
      </TableEditorTableStateContext.Provider>
    </TableEditorStateContextProvider>,
    { initialUrl: '/project/default/editor/1' }
  )
  await screen.findByText('of 1')
  return { user, state, input: screen.getByRole('textbox'), unfilteredCount }
}

describe('Pagination', () => {
  it('keeps selected rows when the requested page resolves to the current page', async () => {
    const { user, state, input } = await renderPagination()
    await act(async () => state.setSelectedRows(new Set([0, 2])))
    await user.clear(input)
    await user.keyboard('4{Enter}')

    expect(state.page).toBe(1)
    expect(input).toHaveValue('1')
    expect([...state.selectedRows]).toEqual([0, 2])
  })

  it('waits for the updated row count before accepting a page number', async () => {
    const { user, state, input, unfilteredCount } = await renderPagination()
    await act(async () => state.clearFilters())
    await act(async () => state.setSelectedRows(new Set([0])))
    expect(input).toBeDisabled()
    await user.type(input, '4{Enter}')

    unfilteredCount.resolve(450)
    await screen.findByText('of 5')
    expect(input).toBeEnabled()
    expect(state.page).toBe(1)
    expect(input).toHaveValue('1')
    expect([...state.selectedRows]).toEqual([0])

    await user.clear(input)
    await user.keyboard('4[NumpadEnter]')
    expect(state.page).toBe(4)
    expect(input).toHaveValue('4')
  })
})
