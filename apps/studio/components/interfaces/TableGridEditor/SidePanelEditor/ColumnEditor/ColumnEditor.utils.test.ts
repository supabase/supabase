import { describe, expect, it } from 'vitest'

import { generateColumnFieldFromPGColumn, generateUpdateColumnPayload } from './ColumnEditor.utils'
import type { RetrieveTableResult } from '@/data/tables/table-retrieve-query'
import type { SafePostgresColumn } from '@/lib/postgres-types'

const table = {
  schema: 'public',
  name: 'items',
  primary_keys: [],
  relationships: [],
} as unknown as RetrieveTableResult

const editDefaultValue = (from: string, to: string) => {
  const column = {
    name: 'value',
    default_value: from,
    comment: null,
    check: null,
  } as unknown as SafePostgresColumn
  const field = generateColumnFieldFromPGColumn(column, table, [])
  return generateUpdateColumnPayload(column, table, { ...field, defaultValue: to })
}

describe('generateUpdateColumnPayload', () => {
  // The column editor shows a saved default the way Postgres prints it, with quotes and a cast
  it.each([
    ["'active'::text", "'archived'::text"],
    ["'active'::character varying", "'it''s (new)'::character varying"],
    ["'{}'::jsonb", `'{"a": 1}'::jsonb`],
    ["'{}'::text[]", "'{a,b}'::text[]"],
    ["'-1'::integer", "'-2'::integer"],
    [
      "'2024-01-01 00:00:00'::timestamp without time zone",
      "'2025-01-01 00:00:00'::timestamp without time zone",
    ],
  ])('sends a default edited from %s to %s as an expression', (from, to) => {
    expect(editDefaultValue(from, to)).toEqual({
      defaultValue: to,
      defaultValueFormat: 'expression',
    })
  })

  it.each(['archived', "it's", 'a::b', "'quoted'"])('sends %s as a literal', (value) => {
    expect(editDefaultValue("'active'::text", value)).toEqual({
      defaultValue: value,
      defaultValueFormat: 'literal',
    })
  })
})
