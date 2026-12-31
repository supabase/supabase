import { describe, expect, test } from 'vitest'

import {
  buildFilterFromCellValue,
  columnToFilterProperty,
  isComplexValue,
} from './FilterPopoverNew.utils'

describe('isComplexValue', () => {
  test.each([null, undefined, 'hello', '', 42, 0, -1, 3.14, true, false])(
    'returns false for primitive %j',
    (value) => {
      expect(isComplexValue(value)).toBe(false)
    }
  )

  test.each([{}, { nested: { key: 'value' } }, [], [1, 2, 3], [{ key: 'value' }]])(
    'returns true for object or array %j',
    (value) => {
      expect(isComplexValue(value)).toBe(true)
    }
  )
})

describe('buildFilterFromCellValue', () => {
  test.each([
    ['Alice', 'Alice'],
    ['', ''],
    ['2024-01-01T12:00:00Z', '2024-01-01T12:00:00Z'],
    [42, '42'],
    [0, '0'],
    [-100, '-100'],
    [true, 'true'],
    [false, 'false'],
  ])('uses the equals operator for %j', (cellValue, expected) => {
    expect(buildFilterFromCellValue('col', cellValue)).toEqual({
      column: 'col',
      operator: '=',
      value: expected,
    })
  })

  test.each([null, undefined])('uses the is operator for %j', (cellValue) => {
    expect(buildFilterFromCellValue('col', cellValue)).toEqual({
      column: 'col',
      operator: 'is',
      value: 'null',
    })
  })
})

describe('columnToFilterProperty', () => {
  test.each([
    ['time', 'time without time zone'],
    ['timetz', 'time with time zone'],
  ])('accepts a time value without calendar options for %s', (format, dataType) => {
    const property = columnToFilterProperty({ name: 'opens_at', format, dataType, position: 1 })

    expect(property.type).toBe('string')
    expect(property.options).toBeUndefined()
    expect(property.operators).toContainEqual(expect.objectContaining({ value: '>' }))
    expect(property.operators).not.toContainEqual(expect.objectContaining({ value: '~~' }))
  })

  test.each(['date', 'timestamp', 'timestamptz'])('keeps calendar presets for %s', (format) => {
    const property = columnToFilterProperty({
      name: 'created_at',
      format,
      dataType: format,
      position: 1,
    })

    expect(property.type).toBe('date')
    expect(property.options).toContainEqual(expect.objectContaining({ label: 'Today' }))
  })
})
