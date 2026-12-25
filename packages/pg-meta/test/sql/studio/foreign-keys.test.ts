import { describe, expect, it } from 'vitest'

import { FOREIGN_KEY_CASCADE_ACTION, getAddForeignKeySQL } from '../../../src'

const buildForeignKeySql = (
  updateAction: string,
  deletionAction = FOREIGN_KEY_CASCADE_ACTION.NO_ACTION
) =>
  getAddForeignKeySQL({
    table: { schema: 'public', name: 'orders' },
    foreignKeys: [
      {
        schema: 'public',
        table: 'customers',
        columns: [{ source: 'customer_id', target: 'id' }],
        deletionAction,
        updateAction,
      },
    ],
  })

describe('getAddForeignKeySQL', () => {
  it.each([
    [FOREIGN_KEY_CASCADE_ACTION.CASCADE, 'ON UPDATE CASCADE'],
    [FOREIGN_KEY_CASCADE_ACTION.RESTRICT, 'ON UPDATE RESTRICT'],
    [FOREIGN_KEY_CASCADE_ACTION.SET_NULL, 'ON UPDATE SET NULL'],
    [FOREIGN_KEY_CASCADE_ACTION.SET_DEFAULT, 'ON UPDATE SET DEFAULT'],
  ])('emits %s as an update action', (action, clause) => {
    expect(buildForeignKeySql(action)).toContain(clause)
  })

  it('keeps update and delete actions independent', () => {
    const sql = buildForeignKeySql(
      FOREIGN_KEY_CASCADE_ACTION.SET_NULL,
      FOREIGN_KEY_CASCADE_ACTION.SET_DEFAULT
    )
    expect(sql).toContain('ON UPDATE SET NULL ON DELETE SET DEFAULT')
  })

  it('omits the update clause for no action', () => {
    expect(buildForeignKeySql(FOREIGN_KEY_CASCADE_ACTION.NO_ACTION)).not.toContain('ON UPDATE')
  })
})
