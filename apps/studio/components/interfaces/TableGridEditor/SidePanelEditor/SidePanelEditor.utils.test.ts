import { describe, expect, test } from 'vitest'

import {
  formatRowsForInsert,
  getPrimaryKeyChange,
  getRowFromSidePanel,
} from './SidePanelEditor.utils'
import type { SupaRow } from '@/components/grid/types'
import type { SidePanel } from '@/state/table-editor'

describe('SidePanelEditor.utils.test.ts', () => {
  test('formatRowsForInsert should for format rows with basic data types correctly', () => {
    const rows = [
      { id: 1, text: 'A' },
      { id: 2, text: 'B' },
      { id: 3, text: 'C' },
    ]
    const headers = ['id', 'text']
    const columns = [
      { id: '1', name: 'id', data_type: 'bigint', format: 'int8', is_nullable: false },
      { id: '2', name: 'text', data_type: 'text', format: 'text', is_nullable: true },
    ]

    const formattedRows = formatRowsForInsert({ rows, headers, columns: columns as any })
    expect(formattedRows).toEqual(rows)
  })

  test('formatRowsForInsert should handle nullable columns if value is an empty string', () => {
    const rows = [
      { id: 1, text: 'A' },
      { id: 2, text: '' },
      { id: 3, text: 'C' },
    ]
    const headers = ['id', 'text']
    const columns = [
      { id: '1', name: 'id', data_type: 'bigint', format: 'int8', is_nullable: false },
      { id: '2', name: 'text', data_type: 'text', format: 'text', is_nullable: true },
    ]

    const formattedRows = formatRowsForInsert({ rows, headers, columns: columns as any })
    expect(formattedRows).toEqual([
      { id: 1, text: 'A' },
      { id: 2, text: null },
      { id: 3, text: 'C' },
    ])
  })

  test('formatRowsForInsert should only convert empty strings to null for selected columns', () => {
    const rows = [
      { id: 1, name: '', email: '' },
      { id: 2, name: 'Bob', email: '' },
    ]
    const headers = ['id', 'name', 'email']
    const columns = [
      { id: '1', name: 'id', data_type: 'bigint', format: 'int8', is_nullable: false },
      { id: '2', name: 'name', data_type: 'text', format: 'text', is_nullable: true },
      { id: '3', name: 'email', data_type: 'text', format: 'text', is_nullable: true },
    ]

    const formattedRows = formatRowsForInsert({
      rows,
      headers,
      columns: columns as any,
      emptyStringAsNullHeaders: ['email'],
    })

    expect(formattedRows).toEqual([
      { id: 1, name: '', email: null },
      { id: 2, name: 'Bob', email: null },
    ])
  })

  test('formatRowsForInsert should handle JSON object values properly', () => {
    const rows = [{ id: 1, value: '{"key": "value"}' }]
    const headers = ['id', 'value']
    const columns = [
      { id: '1', name: 'id', data_type: 'bigint', format: 'int8', is_nullable: false },
      { id: '2', name: 'value', data_type: 'json', format: 'jsonb', is_nullable: true },
    ]

    const formattedRows = formatRowsForInsert({ rows, headers, columns: columns as any })
    expect(formattedRows).toEqual([{ id: 1, value: { key: 'value' } }])
  })

  test('formatRowsForInsert should handle JSON array values properly', () => {
    const rows = [{ id: 1, value: '["item1", "item2", "item3"]' }]
    const headers = ['id', 'value']
    const columns = [
      { id: '1', name: 'id', data_type: 'bigint', format: 'int8', is_nullable: false },
      { id: '2', name: 'value', data_type: 'json', format: 'jsonb', is_nullable: true },
    ]

    const formattedRows = formatRowsForInsert({ rows, headers, columns: columns as any })
    expect(formattedRows).toEqual([{ id: 1, value: ['item1', 'item2', 'item3'] }])
  })

  test('formatRowsForInsert should handle Postgres array values properly', () => {
    const rows = [{ id: 1, value: '{"item1", "item2", "item3"}' }]
    const headers = ['id', 'value']
    const columns = [
      { id: '1', name: 'id', data_type: 'bigint', format: 'int8', is_nullable: false },
      { id: '2', name: 'value', data_type: 'ARRAY', format: '_text', is_nullable: true },
    ]

    const formattedRows = formatRowsForInsert({ rows, headers, columns: columns as any })
    expect(formattedRows).toEqual([{ id: 1, value: ['item1', 'item2', 'item3'] }])
  })

  test('formatRowsForInsert should handle Postgres array values properly if provided JSON string', () => {
    const rows = [{ id: 1, value: '["item1", "item2", "item3"]' }]
    const headers = ['id', 'value']
    const columns = [
      { id: '1', name: 'id', data_type: 'bigint', format: 'int8', is_nullable: false },
      { id: '2', name: 'value', data_type: 'ARRAY', format: '_text', is_nullable: true },
    ]

    const formattedRows = formatRowsForInsert({ rows, headers, columns: columns as any })
    expect(formattedRows).toEqual([{ id: 1, value: ['item1', 'item2', 'item3'] }])
  })
})

describe('getRowFromSidePanel', () => {
  const mockRow: SupaRow = { idx: 1, id: 123, name: 'Test Row' }

  test('returns undefined when sidePanel is undefined', () => {
    expect(getRowFromSidePanel(undefined)).toBeUndefined()
  })

  test('returns row from json side panel', () => {
    const sidePanel: SidePanel = {
      type: 'json',
      jsonValue: { row: mockRow, column: 'data', value: '{}' },
    }
    expect(getRowFromSidePanel(sidePanel)).toEqual(mockRow)
  })

  test('returns row from cell side panel', () => {
    const sidePanel: SidePanel = {
      type: 'cell',
      value: { row: mockRow, column: 'name' },
    }
    expect(getRowFromSidePanel(sidePanel)).toEqual(mockRow)
  })

  test('returns undefined from cell side panel when value is undefined', () => {
    const sidePanel: SidePanel = {
      type: 'cell',
    }
    expect(getRowFromSidePanel(sidePanel)).toBeUndefined()
  })

  test('returns row from row side panel', () => {
    const sidePanel: SidePanel = {
      type: 'row',
      row: mockRow,
    }
    expect(getRowFromSidePanel(sidePanel)).toEqual(mockRow)
  })

  test('returns undefined from row side panel when row is undefined', () => {
    const sidePanel: SidePanel = {
      type: 'row',
    }
    expect(getRowFromSidePanel(sidePanel)).toBeUndefined()
  })

  test('returns row from foreign-row-selector side panel', () => {
    const sidePanel: SidePanel = {
      type: 'foreign-row-selector',
      foreignKey: {
        foreignKey: {
          schema: 'public',
          table: 'users',
          columns: [{ source: 'user_id', target: 'id' }],
          deletionAction: 'NO ACTION',
          updateAction: 'NO ACTION',
        },
        row: mockRow,
        column: { name: 'user_id' } as any,
      },
    }
    expect(getRowFromSidePanel(sidePanel)).toEqual(mockRow)
  })

  test.each<SidePanel>([
    { type: 'table', mode: 'new' },
    { type: 'column' },
    { type: 'schema', mode: 'new' },
    { type: 'csv-import' },
    { type: 'operation-queue' },
  ])('returns undefined for $type side panel', (sidePanel) => {
    expect(getRowFromSidePanel(sidePanel)).toBeUndefined()
  })
})

describe('getPrimaryKeyChange', () => {
  const tableColumns = [
    { id: '1.1', name: 'tenant_id' },
    { id: '1.2', name: 'user_id' },
    { id: '1.3', name: 'note' },
  ]
  const primaryKeys = (...names: string[]) =>
    names.map((name) => ({ table_id: 1, name, schema: 'public', table_name: 't' }))
  const table = { columns: tableColumns, primary_keys: primaryKeys('tenant_id', 'user_id') } as any

  test('is unchanged when the key columns are untouched', () => {
    const columns = [
      { id: '1.1', name: 'tenant_id', isPrimaryKey: true },
      { id: '1.2', name: 'user_id', isPrimaryKey: true },
      { id: '1.3', name: 'note', isPrimaryKey: false },
    ]
    expect(getPrimaryKeyChange({ table, columns })).toEqual({
      isUpdated: false,
      columnNames: ['tenant_id', 'user_id'],
    })
  })

  test('is unchanged when a key column is only renamed', () => {
    const columns = [
      { id: '1.1', name: 'org_id', isPrimaryKey: true },
      { id: '1.2', name: 'user_id', isPrimaryKey: true },
    ]
    expect(getPrimaryKeyChange({ table, columns }).isUpdated).toBe(false)
  })

  test('is unchanged when the form lists key columns in a different order', () => {
    const columns = [
      { id: '1.2', name: 'user_id', isPrimaryKey: true },
      { id: '1.1', name: 'tenant_id', isPrimaryKey: true },
    ]
    expect(getPrimaryKeyChange({ table, columns })).toEqual({
      isUpdated: false,
      columnNames: ['tenant_id', 'user_id'],
    })
  })

  test('detects a column added to the key and keeps the existing order first', () => {
    const columns = [
      { id: '1.3', name: 'note', isPrimaryKey: true },
      { id: '1.2', name: 'user_id', isPrimaryKey: true },
      { id: '1.1', name: 'tenant_id', isPrimaryKey: true },
    ]
    expect(getPrimaryKeyChange({ table, columns })).toEqual({
      isUpdated: true,
      columnNames: ['tenant_id', 'user_id', 'note'],
    })
  })

  test('returns trimmed column names for the key', () => {
    const columns = [
      { id: '1.1', name: 'tenant_id ', isPrimaryKey: true },
      { id: '1.2', name: 'user_id', isPrimaryKey: true },
    ]
    expect(getPrimaryKeyChange({ table, columns }).columnNames).toEqual(['tenant_id', 'user_id'])
  })

  test('detects a column removed from the key', () => {
    const columns = [
      { id: '1.1', name: 'tenant_id', isPrimaryKey: true },
      { id: '1.2', name: 'user_id', isPrimaryKey: false },
    ]
    expect(getPrimaryKeyChange({ table, columns })).toEqual({
      isUpdated: true,
      columnNames: ['tenant_id'],
    })
  })

  test('detects a new column that is flagged as key', () => {
    const noKeyTable = { columns: tableColumns, primary_keys: [] } as any
    const columns = [
      { id: '1.3', name: 'note', isPrimaryKey: false },
      { id: 'a-new-uuid', name: 'id', isPrimaryKey: true },
    ]
    expect(getPrimaryKeyChange({ table: noKeyTable, columns })).toEqual({
      isUpdated: true,
      columnNames: ['id'],
    })
  })

  test('treats a key it cannot map to column ids as changed', () => {
    const unmapped = { columns: tableColumns, primary_keys: primaryKeys('gone') } as any
    const columns = [{ id: '1.1', name: 'tenant_id', isPrimaryKey: true }]
    expect(getPrimaryKeyChange({ table: unmapped, columns }).isUpdated).toBe(true)
  })
})
