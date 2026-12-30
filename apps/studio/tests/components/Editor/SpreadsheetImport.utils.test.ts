import { describe, expect, test } from 'vitest'

import {
  inferColumnType,
  parseSpreadsheetText,
} from '@/components/interfaces/TableGridEditor/SidePanelEditor/SpreadsheetImport/SpreadsheetImport.utils'

describe('SpreadsheetImport.utils: inferColumnType', () => {
  test('should default column type to text if no rows to infer from', () => {
    const mockData: Array<unknown> = []
    const type = inferColumnType('id', mockData)
    expect(type).toBe('text')
  })
  test('should default column type to text if the first row has no data to infer from', () => {
    const mockData = [{ name: 'bob', age: '42' }]
    const type = inferColumnType('id', mockData)
    expect(type).toBe('text')
  })
  test('should default column type to text if the first row data value is null', () => {
    const mockData = [{ id: 'null', name: 'bob', age: '42' }]
    const type = inferColumnType('id', mockData)
    expect(type).toBe('text')
  })
  test('should infer integer types correctly', () => {
    const mockData = [{ name: 'bob', age: '42' }]
    const type = inferColumnType('age', mockData)
    expect(type).toBe('int8')
  })
  test('should infer float types correctly', () => {
    const mockData = [{ name: 'bob', height: '161.72' }]
    const type = inferColumnType('height', mockData)
    expect(type).toBe('float8')
  })
  test('should infer boolean types correctly', () => {
    const mockData1 = [{ name: 'bob', height: '161.72', isWorking: 'true' }]
    const type1 = inferColumnType('isWorking', mockData1)
    expect(type1).toBe('bool')

    const mockData2 = [{ name: 'bob', height: '161.72', isRetired: 'false' }]
    const type2 = inferColumnType('isRetired', mockData2)
    expect(type2).toBe('bool')
  })
  test('should infer boolean type for a supposed boolean column when empty cells convert to null, and text when preserved', () => {
    const mockData3 = [
      { name: 'bob', height: '161.72', isRetired: 'false' },
      { name: 'bob', height: '161.72', isRetired: 'true' },
      { name: 'bob', height: '161.72', isRetired: null },
      { name: 'bob', height: '161.72', isRetired: '' },
    ]
    expect(inferColumnType('isRetired', mockData3, true)).toBe('bool')
    expect(inferColumnType('isRetired', mockData3, false)).toBe('text')
  })
  test('should infer numeric columns as text when empty strings are preserved instead of converted to null', () => {
    const mockData = [
      { name: 'bob', age: '42' },
      { name: 'jane', age: '' },
    ]
    expect(inferColumnType('age', mockData, true)).toBe('int8')
    expect(inferColumnType('age', mockData, false)).toBe('text')
  })
  test('should default column type to text when the first cell is an empty string', () => {
    const mockData = [
      { name: 'bob', age: '' },
      { name: 'jane', age: '42' },
    ]
    expect(inferColumnType('age', mockData)).toBe('text')
  })
  test('should infer objects as jsonb types correctly', () => {
    const mockData = [{ name: 'bob', metadata: '{}' }]
    const type = inferColumnType('metadata', mockData)
    expect(type).toBe('jsonb')
  })
  test('should infer date type correctly', () => {
    const mockData4 = [
      { event: 'christmas', date: '2022-12-25 17:45:23 UTC' },
      { event: 'christmas', date: '2022-12-25' },
      { event: 'christmas', date: '2022-12-25T12:03:40Z' },
      { event: 'christmas', date: new Date() },
      { event: 'christmas', date: new Date().toISOString() },
      { event: 'christmas', date: 1410715640579 },
      { event: 'christmas', date: '25 Dec 2022' },
      { event: 'christmas', date: 'Dec 25 2022' },
    ]
    const type4 = inferColumnType('date', mockData4)
    expect(type4).toBe('timestamptz')
  })
})

interface SampleRow {
  name: string
  age: string | null
  city?: string | null
}

describe('SpreadsheetImport.utils: parseSpreadsheetText', () => {
  test('should keep empty cells as empty strings if no headers given', async () => {
    const csv = `name,age\nJohn,25\nJane,`
    const { rows, emptyStringAsNullHeaders } = await parseSpreadsheetText({
      text: csv,
      emptyStringAsNullHeaders: [],
    })
    expect((rows[1] as SampleRow).age).toBe('')
    expect(emptyStringAsNullHeaders).toEqual([])
  })

  test('should preserve empty strings in rows and resolve all headers when emptyStringAsNullHeaders is undefined', async () => {
    const csv = `name,age,city\nJohn,,\nJane,30,`
    const { rows, previewRows, emptyStringAsNullHeaders } = await parseSpreadsheetText({
      text: csv,
      emptyStringAsNullHeaders: undefined,
    })
    expect(emptyStringAsNullHeaders).toEqual(['name', 'age', 'city'])
    expect((rows[0] as SampleRow).age).toBe('')
    expect((rows[0] as SampleRow).city).toBe('')
    expect((rows[1] as SampleRow).age).toBe('30')
    expect((rows[1] as SampleRow).city).toBe('')
    expect((previewRows[0] as SampleRow).age).toBe('')
  })

  test('infers compatible column types from emptyStringAsNullHeaders while keeping rows raw', async () => {
    const csv = `id,active\n1,true\n2,`
    const asNull = await parseSpreadsheetText({ text: csv, emptyStringAsNullHeaders: undefined })
    expect(asNull.columnTypeMap).toEqual({ id: 'int8', active: 'bool' })
    expect(asNull.rows[1]).toEqual({ id: '2', active: '' })

    const preserved = await parseSpreadsheetText({ text: csv, emptyStringAsNullHeaders: [] })
    expect(preserved.columnTypeMap).toEqual({ id: 'int8', active: 'text' })
    expect(preserved.rows[1]).toEqual({ id: '2', active: '' })
  })

  test('should return correct headers regardless of emptyStringAsNullHeaders', async () => {
    const csv = `name,age\nJohn,25`
    const { headers } = await parseSpreadsheetText({
      text: csv,
      emptyStringAsNullHeaders: undefined,
    })
    expect(headers).toEqual(['name', 'age'])
  })
})
