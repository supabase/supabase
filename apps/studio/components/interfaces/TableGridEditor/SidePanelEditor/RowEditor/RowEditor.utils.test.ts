import type { PGTable } from '@supabase/pg-meta'
import { MAX_ARRAY_SIZE, MAX_CHARACTERS } from '@supabase/pg-meta/src/query/table-row-query'
import { describe, expect, it, vi } from 'vitest'

import { RowField } from '@/components/interfaces/TableGridEditor/SidePanelEditor/RowEditor/RowEditor.types'
import {
  convertByteaToHex,
  generateReusedRowFields,
  generateRowFields,
  generateRowObjectFromFields,
  generateUpdateRowPayload,
  getPrimaryKeyMatch,
  getTruncatedFieldNames,
  isValueTruncated,
  mergeLargeValues,
  parseValue,
  validateFields,
} from '@/components/interfaces/TableGridEditor/SidePanelEditor/RowEditor/RowEditor.utils'

describe('generateRowFields - boolean defaults on insert', () => {
  const getFields = (defaultValue: string | null) =>
    generateRowFields(
      undefined,
      {
        primary_keys: [],
        columns: [
          {
            id: '1',
            name: 'active',
            format: 'bool',
            default_value: defaultValue,
            enums: [],
            comment: null,
            is_nullable: true,
            is_identity: false,
            is_generated: false,
          },
        ],
      } as unknown as PGTable,
      []
    )

  it.each(['random() < 0.5', '(1 = 1)', 'NULL::boolean'])(
    'leaves SQL default expressions for the database to evaluate: %s',
    (defaultValue) => {
      const fields = getFields(defaultValue)
      expect(fields[0].value).toBeUndefined()
      expect(generateRowObjectFromFields({ fields, useDefaultForEmptyValues: true })).toEqual({})
    }
  )

  it.each([
    ['true', true],
    ['false', false],
  ])('keeps literal boolean defaults: %s', (defaultValue, expected) => {
    const fields = getFields(defaultValue)
    expect(generateRowObjectFromFields({ fields, useDefaultForEmptyValues: true })).toEqual({
      active: expected,
    })
  })

  it('keeps explicit null for nullable columns without a default', () => {
    const fields = getFields(null)
    expect(generateRowObjectFromFields({ fields, useDefaultForEmptyValues: true })).toEqual({
      active: null,
    })
  })
})

describe('parseValue', () => {
  it('should return null when originalValue is null', () => {
    expect(parseValue(null, 'some format')).toBeNull()
  })

  it.each([
    { originalValue: 0, format: 'some format' },
    { originalValue: '', format: 'some format' },
    { originalValue: 42, format: '' },
    { originalValue: 'some value', format: 'some format' },
  ])('should return $originalValue unchanged', ({ originalValue, format }) => {
    expect(parseValue(originalValue, format)).toEqual(originalValue)
  })

  it.each([
    [],
    {},
    { key: 'value' },
    {
      glossary: {
        title: 'parent title',
        subItem: { title: 'subItem title', items: ['item1', 'item2'] },
      },
    },
    { width: 0, height: 0, length: 0, weight: 0 },
  ])('should return the JSON string representation of %j', (originalValue) => {
    expect(parseValue(originalValue, 'some format')).toEqual(JSON.stringify(originalValue))
  })

  it('should return string representation of originalValue when it is a boolean', () => {
    expect(parseValue(true, 'some format')).toEqual('true')
  })

  it('should return originalValue even when an error occurs', () => {
    const originalValue = 'some value'
    const format = 'some format'
    // Mocking an error occurring during parsing. Must be restored before the file
    // ends: the coverage provider serializes its data with JSON.stringify.
    const stringifySpy = vi.spyOn(JSON, 'stringify').mockImplementation(() => {
      throw new Error('Mocked error')
    })
    try {
      expect(parseValue(originalValue, format)).toEqual(originalValue)
    } finally {
      stringifySpy.mockRestore()
    }
  })
})

describe('generateRowObjectFromFields', () => {
  it('should not force NULL values', () => {
    const sampleRowFields: RowField[] = [
      {
        id: '1',
        name: 'id',
        value: undefined,
        comment: '',
        defaultValue: null,
        format: 'int8',
        enums: [],
        isNullable: false,
        isIdentity: false,
        isGenerated: false,
        isPrimaryKey: false,
      },
      {
        id: '2',
        name: 'time_not_null',
        value: undefined,
        comment: '',
        defaultValue: 'now()',
        format: 'timestamptz',
        isNullable: false,
        enums: [],
        isIdentity: false,
        isGenerated: false,
        isPrimaryKey: false,
      },
      {
        id: '3',
        name: 'time_nullable',
        value: undefined,
        comment: '',
        defaultValue: 'now()',
        format: 'timestamptz',
        isNullable: true,
        enums: [],
        isIdentity: false,
        isGenerated: false,
        isPrimaryKey: false,
      },
    ]
    const result = generateRowObjectFromFields({ fields: sampleRowFields })
    expect(result).toEqual({})
  })
  it('should discern EMPTY values for text', () => {
    const sampleRowFields: RowField[] = [
      {
        id: '1',
        name: 'id',
        value: undefined,
        comment: '',
        defaultValue: null,
        format: 'int8',
        enums: [],
        isNullable: false,
        isIdentity: false,
        isGenerated: false,
        isPrimaryKey: false,
      },
      {
        id: '2',
        name: 'name',
        value: '',
        comment: '',
        defaultValue: null,
        format: 'text',
        enums: [],
        isNullable: false,
        isIdentity: false,
        isGenerated: false,
        isPrimaryKey: false,
      },
    ]
    const result = generateRowObjectFromFields({ fields: sampleRowFields })
    expect(result).toEqual({ name: '' })
  })
  it('should omit cleared identity and default fields for new rows', () => {
    const sampleRowFields: RowField[] = [
      {
        id: '1',
        name: 'id',
        value: '',
        comment: '',
        defaultValue: null,
        format: 'int8',
        enums: [],
        isNullable: false,
        isIdentity: true,
        isGenerated: false,
        isPrimaryKey: true,
      },
      {
        id: '2',
        name: 'created_at',
        value: '',
        comment: '',
        defaultValue: 'now()',
        format: 'timestamptz',
        enums: [],
        isNullable: false,
        isIdentity: false,
        isGenerated: false,
        isPrimaryKey: false,
      },
      {
        id: '3',
        name: 'name',
        value: '',
        comment: '',
        defaultValue: null,
        format: 'text',
        enums: [],
        isNullable: false,
        isIdentity: false,
        isGenerated: false,
        isPrimaryKey: false,
      },
    ]
    const result = generateRowObjectFromFields({
      fields: sampleRowFields,
      useDefaultForEmptyValues: true,
    })
    expect(result).toEqual({ name: '' })
  })
  it('should discern NULL values for text', () => {
    const sampleRowFields: RowField[] = [
      {
        id: '1',
        name: 'id',
        value: undefined,
        comment: '',
        defaultValue: null,
        format: 'int8',
        enums: [],
        isNullable: false,
        isIdentity: false,
        isGenerated: false,
        isPrimaryKey: false,
      },
      {
        id: '2',
        name: 'name',
        value: null,
        comment: '',
        defaultValue: null,
        format: 'text',
        enums: [],
        isNullable: false,
        isIdentity: false,
        isGenerated: false,
        isPrimaryKey: false,
      },
    ]
    const result = generateRowObjectFromFields({ fields: sampleRowFields })
    expect(result).toEqual({ name: null })
  })
  it('should discern NULL values for booleans', () => {
    const sampleRowFields: RowField[] = [
      {
        id: '1',
        name: 'id',
        value: undefined,
        comment: '',
        defaultValue: null,
        format: 'int8',
        enums: [],
        isNullable: false,
        isIdentity: false,
        isGenerated: false,
        isPrimaryKey: false,
      },
      {
        id: '2',
        name: 'bool-test',
        value: null,
        comment: '',
        defaultValue: null,
        format: 'bool',
        enums: [],
        isNullable: false,
        isIdentity: false,
        isGenerated: false,
        isPrimaryKey: false,
      },
    ]
    const result = generateRowObjectFromFields({ fields: sampleRowFields })
    expect(result).toEqual({ 'bool-test': null })
  })
})

describe('isValueTruncated', () => {
  describe('multibyte text', () => {
    it('detects a value cut by characters that is shorter than MAX_CHARACTERS characters', () => {
      // 5,000 three-byte characters is 15,000 bytes, so the query truncates it but `left()` keeps it whole
      const original = '日'.repeat(5000)
      expect(isValueTruncated(original + '...')).toBe(true)
    })

    it('does not flag a genuine multibyte value ending in an ellipsis', () => {
      expect(isValueTruncated('日'.repeat(100) + '...')).toBe(false)
    })

    it('does not flag a short ASCII value ending in an ellipsis', () => {
      expect(isValueTruncated('loading...')).toBe(false)
    })
  })

  it('should verify coordination with table-row-query.ts truncation patterns', () => {
    // Test the exact patterns that table-row-query.ts generates to ensure isValueTruncated stays in sync

    // Pattern 1: Text/JSON truncation (line 171 in table-row-query.ts)
    // left(column::text, 10240) || '...'
    const textTruncated = 'a'.repeat(10240) + '...'
    expect(isValueTruncated(textTruncated)).toBe(true)

    // Pattern 2: Text array with MAX_ARRAY_SIZE elements + "..." (lines 194, 210)
    // array_cat(column[1:50]::text[], array['...']::text[])
    const textArrayItems = Array(50).fill('"item"').join(',')
    const textArrayTruncated = `[${textArrayItems},"..."]`
    expect(isValueTruncated(textArrayTruncated)).toBe(true)

    // Pattern 3: JSON array with {"truncated": true} marker (lines 194, 210)
    // array_cat(column[1:50]::json[], array['{"truncated": true}'::json]::json[])
    const jsonArrayTruncated = `[${Array(5).fill('{"key":"value"}').join(',')},{"truncated":true}]`
    expect(isValueTruncated(jsonArrayTruncated)).toBe(true)
  })

  it('should detect multidimensional arrays with the truncation marker row', () => {
    expect(isValueTruncated('[["a","b"],["c","d"],["...","..."]]', '_text')).toBe(true)
    expect(isValueTruncated('[[["a","b"]],[["...","..."]]]', '_text')).toBe(true)
    expect(isValueTruncated('[[{"k":1}],[{"truncated":true}]]', '_jsonb')).toBe(true)
  })

  it('should not flag multidimensional arrays or 1D arrays of JSON arrays that are not truncated', () => {
    expect(isValueTruncated('[["item1","item2"],["item3","item4"]]', '_text')).toBe(false)
    expect(isValueTruncated('[["item"]]', '_jsonb')).toBe(false)
    expect(isValueTruncated('[["item"', '_jsonb')).toBe(false)
    // empty trailing entries have no marker
    expect(isValueTruncated('[["a"],[]]', '_text')).toBe(false)
    expect(isValueTruncated('[["a"],[[]]]', '_text')).toBe(false)
    // exactly MAX_ARRAY_SIZE entries, but complete
    const rows = Array.from({ length: MAX_ARRAY_SIZE }, (_, i) => [`a${i}`, 'b'])
    expect(isValueTruncated(JSON.stringify(rows), '_text')).toBe(false)
  })

  it('should return false for normal values', () => {
    expect(isValueTruncated('normal string')).toBe(false)
    expect(isValueTruncated('{"key": "value"}')).toBe(false)
    expect(isValueTruncated('["item1", "item2"]')).toBe(false)
    expect(isValueTruncated(null)).toBe(false)
    expect(isValueTruncated(undefined)).toBe(false)
  })

  it('should return false for empty strings', () => {
    expect(isValueTruncated('')).toBe(false)
  })

  it('should handle non-string values', () => {
    expect(isValueTruncated(123 as any)).toBe(false)
    expect(isValueTruncated({} as any)).toBe(false)
  })

  it('should not flag small jsonb arrays as truncated', () => {
    expect(
      isValueTruncated('[["infrequently","frequently","constantly"],["90","30","180"]]', 'jsonb')
    ).toBe(false)
  })

  it('should test edge cases that could break coordination with table-row-query.ts', () => {
    // Test values that are just under/at the thresholds to ensure boundaries are correct

    // Text longer than MAX_CHARACTERS with "..." should be detected
    const overLimitText = 'a'.repeat(10241) + '...'
    expect(isValueTruncated(overLimitText)).toBe(true)

    // Text at exactly MAX_CHARACTERS should NOT be detected (false positive protection)
    const exactLimitText = 'a'.repeat(10240)
    expect(isValueTruncated(exactLimitText)).toBe(false)

    // Text much shorter than MAX_CHARACTERS with "..." should NOT be detected
    const shortTextWithDots = 'short...'
    expect(isValueTruncated(shortTextWithDots)).toBe(false)

    // Array with exactly MAX_ARRAY_SIZE elements + "..." should be detected
    const exactArraySize = Array(50).fill('"x"').join(',')
    expect(isValueTruncated(`[${exactArraySize},"..."]`)).toBe(true)

    // Array with less than MAX_ARRAY_SIZE elements + "..." should NOT be detected
    const underArraySize = Array(49).fill('"x"').join(',')
    expect(isValueTruncated(`[${underArraySize},"..."]`)).toBe(false)

    // Ensure false positives don't occur for normal arrays ending with "..."
    expect(isValueTruncated('["normal", "array", "..."]')).toBe(false)

    // Ensure normal JSON objects with "truncated" key don't trigger false positives
    expect(isValueTruncated('[{"data": "normal", "truncated": false}]')).toBe(false)
    expect(isValueTruncated('{"truncated": true}')).toBe(false)
  })
})

describe('convertByteaToHex', () => {
  it('should convert buffer data to hex', () => {
    const input = { type: 'Buffer' as 'Buffer', data: [72, 101, 108, 108, 111] }
    expect(convertByteaToHex(input)).toBe('\\x48656c6c6f')
  })

  it('should convert empty buffer', () => {
    const input = { type: 'Buffer' as 'Buffer', data: [] }
    expect(convertByteaToHex(input)).toBe('\\x')
  })

  it('should handle errors gracefully and return original value', () => {
    const invalidInput = { type: 'Buffer' as 'Buffer', data: null as any }
    expect(convertByteaToHex(invalidInput)).toBe(invalidInput)
  })

  it('should handle malformed input', () => {
    const malformedInput = { type: 'NotBuffer' } as any
    expect(convertByteaToHex(malformedInput)).toBe(malformedInput)
  })
})

describe('validateFields', () => {
  const createField = (overrides: Partial<RowField>): RowField => ({
    id: '1',
    name: 'test_field',
    comment: '',
    format: 'text',
    enums: [],
    value: '',
    defaultValue: null,
    isNullable: true,
    isIdentity: false,
    isGenerated: false,
    isPrimaryKey: false,
    ...overrides,
  })

  it('should validate array fields with valid JSON', () => {
    const fields: RowField[] = [
      createField({
        name: 'tags',
        format: '_text',
        value: '["valid", "array"]',
      }),
    ]
    expect(validateFields(fields)).toEqual({})
  })

  it('should return error for invalid array', () => {
    const fields: RowField[] = [
      createField({
        name: 'tags',
        format: '_text',
        value: '[invalid array',
      }),
    ]
    expect(validateFields(fields)).toEqual({ tags: 'Value is an invalid array' })
  })

  it('should accept valid JSON', () => {
    const fields: RowField[] = [
      createField({
        name: 'data',
        format: 'jsonb',
        value: '{}',
      }),
    ]
    expect(validateFields(fields)).toEqual({})
  })

  it('should return error for invalid JSON', () => {
    const fields: RowField[] = [
      createField({
        name: 'data',
        format: 'json',
        value: '{invalid json}',
      }),
    ]
    expect(validateFields(fields)).toEqual({ data: 'Value is invalid JSON' })
  })

  it('should skip validation for truncated JSON values', () => {
    // Create a value larger than MAX_CHARACTERS (10KB) with "..." at the end
    const truncatedValue = '{"key": "value"}'.repeat(800) + '...'
    const fields: RowField[] = [
      createField({
        name: 'data',
        format: 'json',
        value: truncatedValue,
      }),
    ]
    expect(validateFields(fields)).toEqual({})
  })

  it('should validate identity fields but ignore the early return', () => {
    const fields: RowField[] = [
      createField({
        name: 'id',
        format: '_text',
        value: '[invalid array',
        isIdentity: true,
      }),
    ]
    // The early return in validateFields doesn't actually skip array/json validation
    expect(validateFields(fields)).toEqual({ id: 'Value is an invalid array' })
  })

  it('should validate fields with default values but ignore the early return', () => {
    const fields: RowField[] = [
      createField({
        name: 'status',
        format: 'json',
        value: '{invalid json}',
        defaultValue: 'active',
      }),
    ]
    // The early return in validateFields doesn't actually skip array/json validation
    expect(validateFields(fields)).toEqual({ status: 'Value is invalid JSON' })
  })

  it('should handle empty JSON fields', () => {
    const fields: RowField[] = [
      createField({
        name: 'data',
        format: 'jsonb',
        value: '',
      }),
    ]
    expect(validateFields(fields)).toEqual({})
  })

  it('should handle null values in JSON fields', () => {
    const fields: RowField[] = [
      createField({
        name: 'data',
        format: 'json',
        value: null,
      }),
    ]
    expect(validateFields(fields)).toEqual({})
  })

  it('should skip validation for generated columns', () => {
    const fields: RowField[] = [
      createField({
        name: 'gen_tags',
        format: '_text',
        value: '[invalid array',
        isGenerated: true,
      }),
    ]
    expect(validateFields(fields)).toEqual({})
  })

  it('should validate multiple fields and return all errors', () => {
    const fields: RowField[] = [
      createField({
        name: 'tags',
        format: '_text',
        value: '[invalid array',
      }),
      createField({
        name: 'data',
        format: 'json',
        value: '{invalid json}',
      }),
      createField({
        name: 'valid_field',
        format: 'text',
        value: 'valid value',
      }),
    ]
    expect(validateFields(fields)).toEqual({
      tags: 'Value is an invalid array',
      data: 'Value is invalid JSON',
    })
  })
})

describe('generateRowObjectFromFields - additional cases', () => {
  const createField = (overrides: Partial<RowField>): RowField => ({
    id: '1',
    name: 'test_field',
    comment: '',
    format: 'text',
    enums: [],
    value: '',
    defaultValue: null,
    isNullable: true,
    isIdentity: false,
    isGenerated: false,
    isPrimaryKey: false,
    ...overrides,
  })

  it('should handle array fields', () => {
    const fields: RowField[] = [
      createField({
        name: 'tags',
        format: '_text',
        value: '["tag1", "tag2"]',
      }),
    ]
    expect(generateRowObjectFromFields({ fields })).toEqual({ tags: ['tag1', 'tag2'] })
  })

  it('should handle null array fields', () => {
    const fields: RowField[] = [
      createField({
        name: 'tags',
        format: '_text',
        value: null,
      }),
    ]
    expect(generateRowObjectFromFields({ fields })).toEqual({ tags: null })
  })

  it('should handle undefined array fields', () => {
    const fields: RowField[] = [
      createField({
        name: 'tags',
        format: '_text',
        value: undefined,
      }),
    ]
    expect(generateRowObjectFromFields({ fields })).toEqual({})
  })

  it('should handle JSON fields', () => {
    const fields: RowField[] = [
      createField({
        name: 'metadata',
        format: 'jsonb',
        value: '{"key": "value"}',
      }),
    ]
    expect(generateRowObjectFromFields({ fields })).toEqual({ metadata: { key: 'value' } })
  })

  it('should handle JSON fields with object values', () => {
    const fields: RowField[] = [
      createField({
        name: 'metadata',
        format: 'json',
        value: { key: 'value' } as any,
      }),
    ]
    expect(generateRowObjectFromFields({ fields })).toEqual({ metadata: { key: 'value' } })
  })

  // Null values are kept (explicit NULL) either way, only undefined values are omitted
  it.each([false, true])(
    'should handle boolean true/false/null (includeUndefinedValues: %s)',
    (includeUndefinedValues) => {
      const fields: RowField[] = [
        createField({ name: 'active', format: 'bool', value: 'true' }),
        createField({ name: 'deleted', format: 'bool', value: 'false' }),
        createField({ name: 'optional', format: 'bool', value: 'null' }),
      ]
      const result = generateRowObjectFromFields({ fields, includeUndefinedValues })
      expect(result).toEqual({ active: true, deleted: false, optional: null })
    }
  )

  it('should handle boolean with undefined value', () => {
    const fields: RowField[] = [
      createField({
        name: 'active',
        format: 'bool',
        value: undefined,
      }),
    ]
    const result = generateRowObjectFromFields({ fields })
    expect(result).toEqual({})
  })

  it('should handle datetime fields with seconds', () => {
    const fields: RowField[] = [
      createField({
        name: 'created_at',
        format: 'timestamptz',
        value: '2023-12-01T10:30:45',
      }),
    ]
    const result: any = generateRowObjectFromFields({ fields })
    expect(result.created_at).toBeDefined()
    expect(typeof result.created_at).toBe('string')
  })

  it('should handle datetime fields without seconds', () => {
    const fields: RowField[] = [
      createField({
        name: 'created_at',
        format: 'timestamp',
        value: '2023-12-01T10:30',
      }),
    ]
    const result: any = generateRowObjectFromFields({ fields })
    expect(result.created_at).toBeDefined()
    expect(typeof result.created_at).toBe('string')
  })

  it('should include undefined properties when includeUndefinedValues is true', () => {
    const fields: RowField[] = [
      createField({
        name: 'optional_field',
        format: 'text',
        value: undefined,
      }),
      createField({
        name: 'active_field',
        format: 'text',
        value: 'value',
      }),
    ]
    const result = generateRowObjectFromFields({ fields, includeUndefinedValues: true })
    expect(result).toEqual({ optional_field: undefined, active_field: 'value' })
  })

  it('should omit undefined properties by default', () => {
    const fields: RowField[] = [
      createField({
        name: 'optional_field',
        format: 'text',
        value: undefined,
      }),
      createField({
        name: 'active_field',
        format: 'text',
        value: 'value',
      }),
    ]
    const result = generateRowObjectFromFields({ fields })
    expect(result).toEqual({ active_field: 'value' })
  })

  it('should keep null properties (explicit NULL) even when includeUndefinedValues is false', () => {
    const fields: RowField[] = [
      createField({
        name: 'nullable_field',
        format: 'text',
        value: null,
      }),
      createField({
        name: 'active_field',
        format: 'text',
        value: 'value',
      }),
    ]
    const result = generateRowObjectFromFields({ fields })
    expect(result).toEqual({ nullable_field: null, active_field: 'value' })
  })

  it('should preserve empty strings for text types', () => {
    const fields: RowField[] = [
      createField({
        name: 'description',
        format: 'text',
        value: '',
      }),
      createField({
        name: 'title',
        format: 'varchar',
        value: '',
      }),
    ]
    const result = generateRowObjectFromFields({ fields })
    expect(result).toEqual({ description: '', title: '' })
  })

  it('should omit undefined values for non-text types', () => {
    const fields: RowField[] = [
      createField({
        name: 'count',
        format: 'int4',
        value: undefined,
      }),
      createField({
        name: 'price',
        format: 'numeric',
        value: undefined,
      }),
    ]
    const result = generateRowObjectFromFields({ fields })
    expect(result).toEqual({})
  })

  it('should omit generated columns even when they hold a value', () => {
    const fields: RowField[] = [
      createField({
        name: 'price',
        format: 'int4',
        value: '100',
      }),
      createField({
        name: 'is_discounted',
        format: 'bool',
        value: 'false',
        // pg-meta populates default_value with the generation expression for generated columns
        defaultValue: '(price < 100)',
        isGenerated: true,
      }),
    ]
    const result = generateRowObjectFromFields({ fields, useDefaultForEmptyValues: true })
    expect(result).toEqual({ price: '100' })
  })

  it('should omit generated columns when includeUndefinedValues is true', () => {
    const fields: RowField[] = [
      createField({
        name: 'price',
        format: 'int4',
        value: '100',
      }),
      createField({
        name: 'is_discounted',
        format: 'bool',
        value: 'true',
        isGenerated: true,
      }),
    ]
    const result = generateRowObjectFromFields({ fields, includeUndefinedValues: true })
    expect(result).toEqual({ price: '100' })
  })
})

describe('generateUpdateRowPayload', () => {
  const createField = (overrides: Partial<RowField>): RowField => ({
    id: '1',
    name: 'test_field',
    comment: '',
    format: 'text',
    enums: [],
    value: '',
    defaultValue: null,
    isNullable: true,
    isIdentity: false,
    isGenerated: false,
    isPrimaryKey: false,
    ...overrides,
  })

  it('should not include generated columns in update payloads', () => {
    const fields: RowField[] = [
      createField({ name: 'id', format: 'int8', value: '1', isPrimaryKey: true }),
      createField({ name: 'price', format: 'int4', value: '90' }),
      createField({ name: 'is_discounted', format: 'bool', value: 'true', isGenerated: true }),
    ]
    const payload = generateUpdateRowPayload({ id: '1', price: '100', is_discounted: true }, fields)
    expect(payload).toEqual({ price: '90' })
  })
})

describe('generateReusedRowFields', () => {
  const makeField = (overrides: Partial<RowField>): RowField => ({
    id: '1',
    name: 'col',
    comment: '',
    format: 'text',
    enums: [],
    value: 'copied',
    defaultValue: null,
    isNullable: true,
    isIdentity: false,
    isGenerated: false,
    isPrimaryKey: false,
    ...overrides,
  })

  const reuse = (fields: RowField[]) =>
    generateReusedRowFields({
      fields,
      blankFields: fields.map((field) => ({ ...field, value: undefined })),
    })

  it('keeps values of plain columns', () => {
    const [field] = reuse([makeField({ name: 'title', value: 'hello' })])
    expect(field.value).toBe('hello')
  })

  it('keeps values with a literal default', () => {
    const [field] = reuse([makeField({ defaultValue: "'draft'::text", value: 'published' })])
    expect(field.value).toBe('published')
  })

  it('keeps values with a literal default containing parentheses', () => {
    const [field] = reuse([makeField({ defaultValue: "'a(b'::text", value: 'x' })])
    expect(field.value).toBe('x')
  })

  it.each([
    ['primary key', { isPrimaryKey: true }],
    ['identity', { isIdentity: true }],
    ['uuid default', { defaultValue: 'gen_random_uuid()' }],
    ['sequence default', { defaultValue: "nextval('seq'::regclass)" }],
    ['timestamp default', { defaultValue: 'now()' }],
    ['CURRENT_TIMESTAMP default', { defaultValue: 'CURRENT_TIMESTAMP' }],
    ['CURRENT_DATE default', { defaultValue: 'CURRENT_DATE' }],
    ['CURRENT_USER default', { defaultValue: 'CURRENT_USER' }],
  ])('clears %s columns', (_, overrides) => {
    const [field] = reuse([makeField(overrides)])
    expect(field.value).toBeUndefined()
  })

  it('clears truncated values', () => {
    const [field] = reuse([
      makeField({ format: 'jsonb', value: '{"a":"' + 'x'.repeat(20000) + '...' }),
    ])
    expect(field.value).toBeUndefined()
  })

  it('leaves a boolean with a function default unset so the database evaluates it', () => {
    const [field] = generateReusedRowFields({
      fields: [makeField({ format: 'bool', defaultValue: 'random() > 0.5', value: 'true' })],
      blankFields: [makeField({ format: 'bool', value: 'random() > 0.5' })],
    })
    expect(field.value).toBeUndefined()
  })

  it('keeps a boolean with a literal default', () => {
    const [field] = generateReusedRowFields({
      fields: [makeField({ format: 'bool', defaultValue: 'true', value: 'false' })],
      blankFields: [makeField({ format: 'bool', value: 'true' })],
    })
    expect(field.value).toBe('false')
  })

  it('uses the blank field value when clearing', () => {
    const [field] = generateReusedRowFields({
      fields: [makeField({ format: 'bool', isPrimaryKey: true, value: 'true' })],
      blankFields: [makeField({ format: 'bool', value: 'null' })],
    })
    expect(field.value).toBe('null')
  })
})

describe('large values when duplicating', () => {
  const makeField = (overrides: Partial<RowField>): RowField => ({
    id: '1',
    name: 'col',
    comment: '',
    format: 'text',
    enums: [],
    value: 'copied',
    defaultValue: null,
    isNullable: true,
    isIdentity: false,
    isGenerated: false,
    isPrimaryKey: false,
    ...overrides,
  })
  const truncated = 'a'.repeat(MAX_CHARACTERS + 1) + '...'

  describe('getTruncatedFieldNames', () => {
    it('returns the fields whose values were truncated', () => {
      const fields = [
        makeField({ name: 'title', value: 'short' }),
        makeField({ name: 'body', value: truncated }),
        makeField({ name: 'meta', format: 'jsonb', value: truncated }),
      ]
      expect(getTruncatedFieldNames(fields)).toEqual(['body', 'meta'])
    })

    it.each([
      ['primary key', { isPrimaryKey: true }],
      ['identity', { isIdentity: true }],
      ['function default', { defaultValue: 'gen_random_uuid()' }],
      ['generated', { isGenerated: true }],
    ])('skips %s fields, which are never copied', (_, overrides) => {
      expect(getTruncatedFieldNames([makeField({ value: truncated, ...overrides })])).toEqual([])
    })
  })

  describe('getPrimaryKeyMatch', () => {
    const table = {
      primary_keys: [{ name: 'org_id' }, { name: 'id' }],
      columns: [
        { name: 'org_id', format: 'int8' },
        { name: 'id', format: 'bytea' },
      ],
    } as unknown as PGTable

    it('matches on every primary key column', () => {
      const match = getPrimaryKeyMatch({
        row: { idx: 0, org_id: 7, id: { type: 'Buffer', data: [1, 2] }, other: 'x' },
        table,
      })
      expect(match).toEqual({ org_id: 7, id: '\\x0102' })
    })

    it('returns undefined when the table has no primary key', () => {
      const noPk = { primary_keys: [], columns: [] } as unknown as PGTable
      expect(getPrimaryKeyMatch({ row: { idx: 0, id: 1 }, table: noPk })).toBeUndefined()
    })

    it('returns undefined when the row is missing a primary key value', () => {
      expect(getPrimaryKeyMatch({ row: { idx: 0, org_id: 7 }, table })).toBeUndefined()
    })
  })

  describe('mergeLargeValues', () => {
    it('fills in fetched values and leaves other fields alone', () => {
      const fields = [
        makeField({ name: 'title', value: 'edited by the user' }),
        makeField({ name: 'body', value: undefined }),
      ]
      const result = mergeLargeValues({ fields, values: { body: 'the full text' } })

      expect(result.fields.map((f) => f.value)).toEqual(['edited by the user', 'the full text'])
      expect(result.unavailable).toEqual([])
    })

    it('stringifies jsonb values the way row values are', () => {
      const fields = [makeField({ name: 'meta', format: 'jsonb', value: undefined })]
      const result = mergeLargeValues({ fields, values: { meta: { a: [1, 2] } } })

      expect(result.fields[0].value).toBe('{"a":[1,2]}')
    })

    it('converts bytea values to hex', () => {
      const fields = [makeField({ name: 'blob', format: 'bytea', value: undefined })]
      const result = mergeLargeValues({
        fields,
        values: { blob: { type: 'Buffer', data: [255, 0] } },
      })

      expect(result.fields[0].value).toBe('\\xff00')
    })

    it('reports null values as unavailable and keeps the field unchanged', () => {
      const fields = [makeField({ name: 'body', value: undefined })]
      const result = mergeLargeValues({ fields, values: { body: null } })

      expect(result.fields[0].value).toBeUndefined()
      expect(result.unavailable).toEqual(['body'])
    })
  })
})
