import { getTableRowsCountSql } from '@supabase/pg-meta'
import { formatPatternMatchFilterValue } from '@supabase/pg-meta/src/query/table-row-query'
import { describe, expect, it } from 'vitest'

import { getTableRowDeleteAllSql } from './table-row-delete-all-mutation'
import { getAllTableRowsSql } from './table-rows-query'
import type { Filter, SupaTable } from '@/components/grid/types'
import type { Entity } from '@/data/table-editor/table-editor-types'

const makeFilter = (column: string, value: any, operator: Filter['operator'] = '='): Filter => ({
  column,
  operator,
  value,
})

const table = {
  id: 1,
  name: 'precise_values',
  schema: 'public',
  columns: [
    { name: 'id', dataType: 'bigint', format: 'int8' },
    { name: 'amount', dataType: 'numeric', format: 'numeric' },
    { name: 'name', dataType: 'text', format: 'text' },
  ],
} as unknown as SupaTable

const sqlFor = (filter: Filter) =>
  String(getAllTableRowsSql({ table, filters: [filter] }).sql.toSql())

describe('table row filters keep numeric values exact', () => {
  // High-precision numerics lose digits when coerced through Number(), so the
  // generated `=` comparison would no longer match the stored value.
  const preciseValues = [
    '0.123456789012345678901', // numeric(30, 21)
    '12345678901234567890.5',
    '9223372036854775807', // int8 max
    '-9223372036854775808', // int8 min
    '-9007199254740993', // just below MIN_SAFE_INTEGER
  ]

  it.each(preciseValues)('rows query emits %s as a quoted literal', (value) => {
    expect(sqlFor(makeFilter('amount', value))).toContain(`amount = '${value}'`)
  })

  it.each(preciseValues)('delete-all query emits %s as a quoted literal', (value) => {
    const sql = String(
      getTableRowDeleteAllSql({
        table: table as unknown as Entity,
        filters: [makeFilter('amount', value)],
      })
    )
    expect(sql).toContain(`amount = '${value}'`)
  })

  it('does not rewrite the numeric form of the input', () => {
    expect(sqlFor(makeFilter('amount', '1.0'))).toContain(`amount = '1.0'`)
    expect(sqlFor(makeFilter('amount', '1e3'))).toContain(`amount = '1e3'`)
  })
})

// "Filter by value" on an empty text cell applies `= ''`, so the grid lists only those rows. A query
// that skips the filter covers rows that the user can't see, and bulk delete would remove them.
describe('table row filters keep empty values', () => {
  const filters = [makeFilter('amount', '5'), makeFilter('name', '')]

  it('applies the filter when deleting all rows', () => {
    expect(getTableRowDeleteAllSql({ table: table as unknown as Entity, filters })).toBe(
      `delete from public.precise_values where amount = '5' and name = '';`
    )
  })

  it('deletes nothing when the column type has no empty value', () => {
    expect(
      getTableRowDeleteAllSql({
        table: table as unknown as Entity,
        filters: [makeFilter('amount', '')],
      })
    ).toBe('delete from public.precise_values where amount = NULL;')
  })

  it('applies the filter when exporting all rows', () => {
    expect(getAllTableRowsSql({ table, filters }).sql.toSql()).toContain(
      `from public.precise_values where amount = '5' and name = '' order by`
    )
  })

  it('applies the filter to exact and estimated row counts', () => {
    const countSql = `(select count(*) from public.precise_values where amount = '5' and name = '')`

    expect(getTableRowsCountSql({ table, filters, enforceExactCount: true })).toBe(
      `select ${countSql}, false as is_estimate;`
    )

    const approximateCountSql = getTableRowsCountSql({ table, filters })
    expect(approximateCountSql).toContain(countSql)
    expect(approximateCountSql).toContain(
      `pg_temp.count_estimate('select * from public.precise_values where amount = ''5'' and name = ''''')`
    )
  })
})

describe('formatPatternMatchFilterValue', () => {
  it('returns the value untouched for non-pattern operators', () => {
    expect(formatPatternMatchFilterValue('123', '=')).toBe('123')
    expect(formatPatternMatchFilterValue('abc', '=')).toBe('abc')
  })

  it.each(['~~', '~~*', '!~~', '!~~*'] as const)(
    'wraps the value in %%...%% for the %s operator when no wildcard is present',
    (operator) => {
      expect(formatPatternMatchFilterValue('al', operator)).toBe('%al%')
    }
  )

  it.each(['~~', '~~*', '!~~', '!~~*'] as const)(
    'leaves the value untouched for the %s operator when it already contains a % or _ wildcard',
    (operator) => {
      expect(formatPatternMatchFilterValue('al%', operator)).toBe('al%')
      expect(formatPatternMatchFilterValue('%al', operator)).toBe('%al')
      expect(formatPatternMatchFilterValue('j_hn', operator)).toBe('j_hn')
    }
  )
})

describe('getAllTableRowsSql jsonColumnsAsText', () => {
  const jsonTable = {
    id: 1,
    name: 'docs',
    schema: 'public',
    columns: [
      { name: 'id', dataType: 'bigint', format: 'int8' },
      { name: 'meta', dataType: 'jsonb', format: 'jsonb' },
      { name: 'tags', dataType: 'ARRAY', format: '_jsonb' },
    ],
  } as unknown as SupaTable

  it('casts json columns to text after the star select, and skips json arrays', () => {
    const sql = String(
      getAllTableRowsSql({ table: jsonTable, jsonColumnsAsText: true }).sql.toSql()
    )
    expect(sql).toContain('meta::text')
    expect(sql).not.toContain('tags::text')
  })

  it('leaves the select untouched by default', () => {
    const sql = String(getAllTableRowsSql({ table: jsonTable }).sql.toSql())
    expect(sql).not.toContain('::text')
  })
})
