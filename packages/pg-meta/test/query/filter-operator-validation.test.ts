import { describe, expect, test } from 'vitest'

import { Query } from '../../src/query/Query'
import type { FilterOperator } from '../../src/query/types'

const selectWithOperator = (operator: string, value: unknown = 1) =>
  new Query().from('users', 'public').select().filter('id', operator as FilterOperator, value)

describe('filter operator validation', () => {
  test('rejects an operator carrying injected SQL', () => {
    expect(() => selectWithOperator('= 1 OR 1=1 --').toSql()).toThrow(
      'Invalid filter operator: = 1 OR 1=1 --'
    )
  })

  test('rejects a statement-terminating operator in a delete', () => {
    expect(() =>
      new Query()
        .from('users', 'public')
        .delete()
        .filter('id', '= 1; DROP TABLE users; --' as FilterOperator, 1)
        .toSql()
    ).toThrow('Invalid filter operator')
  })

  test('rejects an unknown operator in a tuple filter', () => {
    expect(() =>
      new Query()
        .from('users', 'public')
        .select()
        .filter(['id', 'name'], 'like' as FilterOperator, [1, 'x'])
        .toSql()
    ).toThrow('Invalid filter operator: like')
  })

  test('accepts every documented operator', () => {
    const operators: FilterOperator[] = [
      '=',
      '<>',
      '>',
      '<',
      '>=',
      '<=',
      '~~',
      '~~*',
      '!~~',
      '!~~*',
      'in',
      'is',
    ]
    for (const operator of operators) {
      const value = operator === 'in' ? [1, 2] : operator === 'is' ? 'null' : 1
      expect(() => selectWithOperator(operator, value).toSql()).not.toThrow()
    }
    expect(selectWithOperator('=', 1).toSql()).toContain('id = 1')
    expect(selectWithOperator('in', [1, 2]).toSql()).toContain('id in (1,2)')
    expect(selectWithOperator('is', 'null').toSql()).toContain('id is null')
  })
})
