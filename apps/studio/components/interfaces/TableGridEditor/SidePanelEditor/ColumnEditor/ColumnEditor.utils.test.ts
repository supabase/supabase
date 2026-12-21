import { describe, expect, it } from 'vitest'

import {
  generateColumnField,
  generateCreateColumnPayload,
  generateUpdateColumnPayload,
} from './ColumnEditor.utils'
import type { RetrieveTableResult } from '@/data/tables/table-retrieve-query'
import type { SafePostgresColumn } from '@/lib/postgres-types'

const table = {
  schema: 'public',
  name: 'posts',
  primary_keys: [],
} as unknown as RetrieveTableResult

const tagsField = {
  ...generateColumnField({ name: 'tags', table: 'posts', schema: 'public', format: 'text' }),
  isArray: true,
}

const tagsColumn = {
  name: 'tags',
  data_type: 'ARRAY',
  format: '_text',
  default_value: null,
  comment: null,
  check: null,
  is_identity: false,
  is_nullable: true,
  is_unique: false,
} as unknown as SafePostgresColumn

describe('array column default values', () => {
  it.each([
    { input: '["a","b"]', expected: '{"a","b"}', format: 'literal' },
    { input: '["a[b]","c"]', expected: '{"a[b]","c"}', format: 'literal' },
    { input: '{a,b}', expected: '{a,b}', format: 'literal' },
    { input: "(ARRAY['a','b'])", expected: "(ARRAY['a','b'])", format: 'expression' },
  ])('sends $input as $expected', ({ input, expected, format }) => {
    const field = { ...tagsField, defaultValue: input }
    const expectedDefault = { defaultValue: expected, defaultValueFormat: format }

    expect(generateCreateColumnPayload(table, field)).toMatchObject(expectedDefault)
    expect(generateUpdateColumnPayload(tagsColumn, table, field)).toEqual(expectedDefault)
  })
})
