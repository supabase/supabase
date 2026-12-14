import { describe, expect, it } from 'vitest'

import {
  getColumnCheckedStates,
  getTableCheckedStates,
  groupPrivilegeOperations,
  toggleColumnPrivilegeOperations,
  toggleTablePrivilegeOperations,
  type PrivilegeOperation,
} from './Privileges.utils'

const TABLE_ID = 42
const ROLE = 'anon'

const tableOp = (type: PrivilegeOperation['type'], privilege_type: string): PrivilegeOperation => ({
  object: 'table',
  type,
  id: TABLE_ID,
  grantee: ROLE,
  privilege_type,
})

const columnOp = (
  type: PrivilegeOperation['type'],
  id: string,
  privilege_type: string
): PrivilegeOperation => ({ object: 'column', type, id, grantee: ROLE, privilege_type })

const tableStates = (overrides: Record<string, boolean> = {}) => ({
  SELECT: false,
  INSERT: false,
  UPDATE: false,
  DELETE: false,
  ...overrides,
})

const columnStates = (selectByColumn: Record<string, boolean>) =>
  Object.fromEntries(
    Object.entries(selectByColumn).map(([id, select]) => [
      id,
      { SELECT: select, INSERT: false, UPDATE: false },
    ])
  )

function toggleTable(
  operations: PrivilegeOperation[],
  defaults: Record<string, boolean>,
  privilegeType: string
) {
  return toggleTablePrivilegeOperations(operations, {
    tableId: TABLE_ID,
    role: ROLE,
    privilegeType,
    tableCheckedStates: getTableCheckedStates(operations, defaults, TABLE_ID, ROLE),
  })
}

describe('toggleTablePrivilegeOperations', () => {
  it('leaves no pending operations when a privilege is toggled off and back on', () => {
    const defaults = tableStates({ SELECT: true })

    const afterOff = toggleTable([], defaults, 'SELECT')
    expect(afterOff).toEqual([tableOp('revoke', 'SELECT')])

    expect(toggleTable(afterOff, defaults, 'SELECT')).toEqual([])
  })

  it('drops pending column operations for a privilege when the table privilege is granted', () => {
    const pending = [
      columnOp('grant', '42.1', 'SELECT'),
      columnOp('grant', '42.2', 'SELECT'),
      columnOp('grant', '42.1', 'INSERT'),
    ]

    const next = toggleTable(pending, tableStates(), 'SELECT')

    expect(next).toEqual([columnOp('grant', '42.1', 'INSERT'), tableOp('grant', 'SELECT')])
    expect(pending).toHaveLength(3)
  })
})

describe('toggleColumnPrivilegeOperations', () => {
  it('revokes the table privilege and grants it on every other enabled column when one column is revoked', () => {
    const defaultTable = tableStates({ SELECT: true })
    const defaultColumns = columnStates({ '42.1': true, '42.2': true, '42.3': true })

    const next = toggleColumnPrivilegeOperations([], {
      tableId: TABLE_ID,
      role: ROLE,
      columnId: '42.1',
      privilegeType: 'SELECT',
      tableCheckedStates: defaultTable,
      columnCheckedStates: defaultColumns,
    })

    expect(next.filter((op) => op.object === 'table')).toEqual([tableOp('revoke', 'SELECT')])
    expect(
      next
        .filter((op) => op.type === 'grant')
        .map((op) => op.id)
        .sort()
    ).toEqual(['42.2', '42.3'])

    expect(getTableCheckedStates(next, defaultTable, TABLE_ID, ROLE).SELECT).toBe(false)
    const columns = getColumnCheckedStates(next, defaultColumns, ROLE)
    expect(columns['42.1'].SELECT).toBe(false)
    expect(columns['42.2'].SELECT).toBe(true)
    expect(columns['42.3'].SELECT).toBe(true)
  })

  it('collapses into a single table grant when the last missing column is granted', () => {
    const pending = [columnOp('grant', '42.1', 'SELECT')]
    const defaultColumns = columnStates({ '42.1': false, '42.2': true, '42.3': false })
    const currentColumns = getColumnCheckedStates(pending, defaultColumns, ROLE)

    const next = toggleColumnPrivilegeOperations(pending, {
      tableId: TABLE_ID,
      role: ROLE,
      columnId: '42.3',
      privilegeType: 'SELECT',
      tableCheckedStates: tableStates(),
      columnCheckedStates: currentColumns,
    })

    expect(next).toEqual([tableOp('grant', 'SELECT')])
  })
})

describe('getTableCheckedStates and getColumnCheckedStates', () => {
  it('ignore operations for another role, and table states ignore another table', () => {
    const defaultTable = tableStates({ SELECT: true })
    const defaultColumns = columnStates({ '42.1': true })
    const otherRole: PrivilegeOperation[] = [
      { ...tableOp('revoke', 'SELECT'), grantee: 'authenticated' },
      { ...columnOp('revoke', '42.1', 'SELECT'), grantee: 'authenticated' },
    ]
    const otherTable: PrivilegeOperation[] = [{ ...tableOp('revoke', 'SELECT'), id: 7 }]

    expect(
      getTableCheckedStates([...otherRole, ...otherTable], defaultTable, TABLE_ID, ROLE)
    ).toEqual(defaultTable)
    expect(getColumnCheckedStates(otherRole, defaultColumns, ROLE)).toEqual(defaultColumns)
  })
})

describe('groupPrivilegeOperations', () => {
  it('groups operations in execution order and coerces table and column ids', () => {
    const groups = groupPrivilegeOperations([
      columnOp('grant', '42.2', 'SELECT'),
      { ...tableOp('grant', 'INSERT'), id: '42' },
      columnOp('revoke', '42.1', 'UPDATE'),
      tableOp('revoke', 'DELETE'),
    ])

    expect(Object.keys(groups)).toEqual([
      'revokeTable',
      'grantTable',
      'revokeColumn',
      'grantColumn',
    ])
    expect(groups).toEqual({
      revokeTable: [{ relationId: 42, grantee: ROLE, privilegeType: 'DELETE' }],
      grantTable: [{ relationId: 42, grantee: ROLE, privilegeType: 'INSERT' }],
      revokeColumn: [{ column_id: '42.1', grantee: ROLE, privilege_type: 'UPDATE' }],
      grantColumn: [{ column_id: '42.2', grantee: ROLE, privilege_type: 'SELECT' }],
    })
  })
})
