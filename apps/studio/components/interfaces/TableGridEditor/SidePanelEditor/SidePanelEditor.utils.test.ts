import { describe, expect, test } from 'vitest'

import type { ForeignKey } from './ForeignKeySelector/ForeignKeySelector.types'
import {
  applyRenamesToForeignKey,
  findAmbiguousForeignKeyColumn,
  findRenameConflict,
  formatRowsForInsert,
  getPrimaryKeyChange,
  getRenamedColumns,
  getRowFromSidePanel,
} from './SidePanelEditor.utils'
import { parseSpreadsheetText } from './SpreadsheetImport/SpreadsheetImport.utils'
import type { SupaRow } from '@/components/grid/types'
import type { RetrieveTableResult } from '@/data/tables/table-retrieve-query'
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

  test('formatRowsForInsert keeps empty strings for non-nullable columns when parsing pasted CSV text', async () => {
    const csv = `id,title,note\n1,"",\n2,,example\n3,ok,example`
    const { headers, rows, emptyStringAsNullHeaders } = await parseSpreadsheetText({
      text: csv,
      emptyStringAsNullHeaders: undefined,
    })
    const columns: NonNullable<RetrieveTableResult['columns']> = [
      {
        id: '1',
        table_id: 1,
        schema: 'public',
        table: 'csv_paste',
        name: 'id',
        ordinal_position: 1,
        data_type: 'integer',
        format: 'int4',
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
      },
      {
        id: '2',
        table_id: 1,
        schema: 'public',
        table: 'csv_paste',
        name: 'title',
        ordinal_position: 2,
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
      },
      {
        id: '3',
        table_id: 1,
        schema: 'public',
        table: 'csv_paste',
        name: 'note',
        ordinal_position: 3,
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
    ]

    const formattedRows = formatRowsForInsert({
      rows,
      headers,
      columns,
      emptyStringAsNullHeaders,
    })

    expect(formattedRows).toEqual([
      { id: '1', title: '', note: null },
      { id: '2', title: '', note: 'example' },
      { id: '3', title: 'ok', note: 'example' },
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

describe('getRenamedColumns', () => {
  const table = {
    columns: [
      { id: '1.1', name: 'id' },
      { id: '1.2', name: 'parent_id' },
    ],
  } as any

  test('maps original names to new names for renamed existing columns only', () => {
    const columns = [
      { id: '1.1', name: 'renamed_id' },
      { id: '1.2', name: 'parent_id' },
      { id: 'a-new-uuid', name: 'extra' },
    ]
    expect(getRenamedColumns({ table, columns })).toEqual(new Map([['id', 'renamed_id']]))
  })

  test('compares and stores trimmed names, as the column update does', () => {
    const columns = [
      { id: '1.1', name: 'id ' },
      { id: '1.2', name: 'owner_id ' },
    ]
    expect(getRenamedColumns({ table, columns })).toEqual(new Map([['parent_id', 'owner_id']]))
  })
})

describe('applyRenamesToForeignKey', () => {
  const originalTable = { schema: 'public', name: 't' }
  const existing = { source_columns: ['parent_id'] }
  const foreignKey: ForeignKey = {
    id: 1,
    schema: 'public',
    table: 't',
    columns: [{ source: 'parent_id', target: 'id' }],
    deletionAction: 'CASCADE',
    updateAction: 'NO ACTION',
  }
  const resolve = (overrides: Partial<Parameters<typeof applyRenamesToForeignKey>[0]>) =>
    applyRenamesToForeignKey({
      foreignKey,
      existing,
      renamedColumns: new Map(),
      originalTable,
      updatedTable: originalTable,
      ...overrides,
    })

  test('points a self-referencing key at the renamed target column', () => {
    const result = resolve({ renamedColumns: new Map([['id', 'renamed_id']]) })
    expect(result.columns).toEqual([{ source: 'parent_id', target: 'renamed_id' }])
  })

  test('points a key at the renamed source column', () => {
    const result = resolve({ renamedColumns: new Map([['parent_id', 'owner_id']]) })
    expect(result.columns).toEqual([{ source: 'owner_id', target: 'id' }])
  })

  test('leaves the target alone when the key references another table', () => {
    const result = resolve({
      foreignKey: { ...foreignKey, table: 'other' },
      renamedColumns: new Map([['id', 'renamed_id']]),
    })
    expect(result.columns).toEqual([{ source: 'parent_id', target: 'id' }])
    expect(result.table).toBe('other')
  })

  test('keeps a source picked from the form even when it matches another renamed column', () => {
    // a -> c and b -> a: the key was on b, and the form now offers b as "a"
    const swapped = resolve({
      foreignKey: { ...foreignKey, columns: [{ source: 'a', target: 'id' }] },
      existing: { source_columns: ['b'] },
      renamedColumns: new Map([
        ['a', 'c'],
        ['b', 'a'],
      ]),
    })
    expect(swapped.columns).toEqual([{ source: 'a', target: 'id' }])

    const untouched = resolve({
      foreignKey: { ...foreignKey, columns: [{ source: 'b', target: 'id' }] },
      existing: { source_columns: ['b'] },
      renamedColumns: new Map([
        ['a', 'c'],
        ['b', 'a'],
      ]),
    })
    expect(untouched.columns).toEqual([{ source: 'a', target: 'id' }])
  })

  test('maps a self-reference target the user changed, since targets are saved column names', () => {
    const result = resolve({
      foreignKey: { ...foreignKey, columns: [{ source: 'parent_id', target: 'code' }] },
      renamedColumns: new Map([['code', 'slug']]),
    })
    expect(result.columns).toEqual([{ source: 'parent_id', target: 'slug' }])
  })

  test('rebases a self-reference onto the renamed table, and leaves other tables alone', () => {
    const updatedTable = { schema: 'public', name: 't2' }
    const self = resolve({ updatedTable })
    expect([self.schema, self.table]).toEqual(['public', 't2'])

    const other = resolve({ foreignKey: { ...foreignKey, table: 'other' }, updatedTable })
    expect([other.schema, other.table]).toEqual(['public', 'other'])
  })

  test('returns the same key when nothing was renamed', () => {
    expect(resolve({})).toBe(foreignKey)
  })
})

describe('findAmbiguousForeignKeyColumn', () => {
  const foreignKey = (source: string): ForeignKey => ({
    id: 1,
    schema: 'public',
    table: 't',
    columns: [{ source, target: 'id' }],
    deletionAction: 'CASCADE',
    updateAction: 'NO ACTION',
  })
  const swap = new Map([
    ['a', 'c'],
    ['b', 'a'],
  ])
  const find = (
    source: string,
    existingSource: string,
    renamedColumns: ReadonlyMap<string, string>,
    columnNames: string[]
  ) =>
    findAmbiguousForeignKeyColumn({
      foreignKey: foreignKey(source),
      existing: { source_columns: [existingSource] },
      renamedColumns,
      columnNames,
    })

  test("flags a source that matches the existing key and is another column's new name", () => {
    expect(find('a', 'a', swap, ['c', 'a'])).toBe('a')
  })

  test('flags a source that a newly added column now uses', () => {
    expect(find('a', 'a', new Map([['a', 'c']]), ['c', 'a'])).toBe('a')
  })

  test('does not flag the renamed name picked from the form', () => {
    expect(find('c', 'a', new Map([['a', 'c']]), ['c', 'a'])).toBeUndefined()
  })

  test('does not flag a source that was changed in the form', () => {
    expect(find('a', 'b', swap, ['c', 'a'])).toBeUndefined()
  })

  test('does not flag an untouched source whose original name is free after the rename', () => {
    expect(find('b', 'b', swap, ['c', 'a'])).toBeUndefined()
  })

  test('does not flag anything when no column was renamed', () => {
    expect(find('a', 'a', new Map(), ['a', 'b'])).toBeUndefined()
  })
})

describe('findRenameConflict', () => {
  test('flags two columns that swap names', () => {
    expect(
      findRenameConflict(
        new Map([
          ['name', 'parent_id'],
          ['parent_id', 'name'],
        ])
      )
    ).toBe('parent_id')
  })

  test('flags a rename into the name another renamed column is leaving', () => {
    expect(
      findRenameConflict(
        new Map([
          ['a', 'b'],
          ['b', 'c'],
        ])
      )
    ).toBe('b')
  })

  test('does not flag renames that do not run into each other', () => {
    expect(
      findRenameConflict(
        new Map([
          ['a', 'x'],
          ['b', 'y'],
        ])
      )
    ).toBeUndefined()
  })

  test('does not flag when nothing was renamed', () => {
    expect(findRenameConflict(new Map())).toBeUndefined()
  })
})
