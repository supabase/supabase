import { describe, expect, it } from 'vitest'

import {
  generateColumnField,
  generateCreateColumnPayload,
  generateUpdateColumnPayload,
} from './ColumnEditor.utils'

type UpdateArgs = Parameters<typeof generateUpdateColumnPayload>

const table = {
  schema: 'public',
  name: 'posts',
  columns: [],
  primary_keys: [],
} as unknown as UpdateArgs[1]

const buildField = (defaultValue: string | null, isArray = true) => ({
  ...generateColumnField({ name: 'tags', format: 'text' }),
  isArray,
  defaultValue,
})

const buildOriginalColumn = (defaultValue: string | null = null) =>
  ({
    id: '1.1',
    name: 'tags',
    comment: null,
    check: null,
    data_type: 'ARRAY',
    format: '_text',
    default_value: defaultValue,
    is_identity: false,
    is_nullable: true,
    is_unique: false,
  }) as unknown as UpdateArgs[0]

const defaultValueCases = [
  {
    description: 'converts an array to a Postgres array literal',
    input: '["a", "b"]',
    defaultValue: '{"a", "b"}',
    defaultValueFormat: 'literal',
  },
  {
    description: 'converts a nested array',
    input: '[[1, 2], [3, 4]]',
    defaultValue: '{{1, 2}, {3, 4}}',
    defaultValueFormat: 'literal',
  },
  {
    description: 'keeps brackets that are part of an item',
    input: '["[draft]", "a \\"[b]\\""]',
    defaultValue: '{"[draft]", "a \\"[b]\\""}',
    defaultValueFormat: 'literal',
  },
  {
    description: 'keeps escaped characters outside of quotes',
    input: '[a\\"b, \\[c\\]]',
    defaultValue: '{a\\"b, \\[c\\]}',
    defaultValueFormat: 'literal',
  },
  {
    description: 'does not mistake an array with parentheses in an item for an expression',
    input: '["f(x)"]',
    defaultValue: '{"f(x)"}',
    defaultValueFormat: 'literal',
  },
  {
    description: 'keeps a Postgres array literal as is',
    input: '{"[a]",b}',
    defaultValue: '{"[a]",b}',
    defaultValueFormat: 'literal',
  },
  {
    description: 'keeps an expression as is',
    input: "(ARRAY['a', 'b']::text[])",
    defaultValue: "(ARRAY['a', 'b']::text[])",
    defaultValueFormat: 'expression',
  },
]

describe('ColumnEditor.utils: default value of an array column', () => {
  it.each(defaultValueCases)(
    '$description when creating a column',
    ({ input, defaultValue, defaultValueFormat }) => {
      expect(generateCreateColumnPayload(table, buildField(input))).toMatchObject({
        defaultValue,
        defaultValueFormat,
      })
    }
  )

  it.each(defaultValueCases)(
    '$description when updating a column',
    ({ input, defaultValue, defaultValueFormat }) => {
      expect(
        generateUpdateColumnPayload(buildOriginalColumn(), table, buildField(input))
      ).toStrictEqual({ defaultValue, defaultValueFormat })
    }
  )

  it('does not include the default value in the update when it has not changed', () => {
    const defaultValue = "ARRAY['a'::text]"

    expect(
      generateUpdateColumnPayload(
        buildOriginalColumn(defaultValue),
        table,
        buildField(defaultValue)
      )
    ).toStrictEqual({})
  })

  it('removes the default value when it is set to NULL', () => {
    expect(
      generateUpdateColumnPayload(buildOriginalColumn("'{}'::text[]"), table, buildField(null))
    ).toStrictEqual({ defaultValue: null, defaultValueFormat: 'expression' })
  })

  it('keeps brackets in the default value of a column that is not an array', () => {
    expect(generateCreateColumnPayload(table, buildField('[1, 2]', false))).toMatchObject({
      defaultValue: '[1, 2]',
      defaultValueFormat: 'literal',
    })
  })
})
