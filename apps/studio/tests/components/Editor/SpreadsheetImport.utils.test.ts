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
  test.each([
    { description: 'ZIP codes with leading zeros', values: ['90210', '02134'] },
    { description: 'phone numbers with a plus sign', values: ['+15551234567', '+442071234567'] },
    { description: 'integers past the int8 range', values: ['1', '4111111111111111111111'] },
    { description: 'hexadecimal codes', values: ['0x1F', '0x2A'] },
    { description: 'codes that look like an exponent', values: ['1205', '12E5'] },
    { description: 'large IDs next to decimals', values: ['1.5', '1866542978912034817'] },
    { description: 'integers past int8 next to decimals', values: ['1.5', '9223372036854775808'] },
    { description: 'large integers written as decimals', values: ['1.5', '9007199254740993.0'] },
    {
      description: 'integers float8 only prints as written',
      values: ['2.5', '1000000000000000100'],
    },
    {
      description: 'the same integers with a decimal point',
      values: ['2.5', '1000000000000000100.0'],
    },
    {
      description: 'the same integers with an exponent',
      values: ['2.5', '1.0000000000000001e+18'],
    },
    { description: 'integers past the float8 range', values: ['2.5', '9'.repeat(400)] },
    { description: 'fractions too long for float8', values: ['1.5', '0.12345678901234567890'] },
    { description: 'decimals past the float8 range', values: ['1.5', '1.5e400'] },
    { description: 'decimals too small for float8', values: ['1.5', '1.5e-400'] },
  ])('should infer $description as text', ({ values }) => {
    const rows = values.map((code) => ({ code }))
    expect(inferColumnType('code', rows)).toBe('text')
    expect(inferColumnType('code', rows.toReversed())).toBe('text')
  })
  test.each([
    { values: ['0', '-42', ' 7 '], expected: 'int8' },
    { values: ['9223372036854775807', '-9223372036854775808'], expected: 'int8' },
    { values: ['42', null, '7'], expected: 'int8' },
    { values: [null, '1', '2'], expected: 'int8' },
    { values: [null, '1', '2.5'], expected: 'float8' },
    { values: [null, '1', '02134'], expected: 'text' },
    { values: [null, 'true', 'false'], expected: 'bool' },
    { values: [null, null], expected: 'text' },
    { values: [null, '1', ' '], expected: 'text' },
    { values: ['1', ''], expected: 'text' },
    { values: ['42', '1.5'], expected: 'float8' },
    { values: ['2.5', '1e+20'], expected: 'float8' },
    { values: [null, '{"a":1}', null, '[]'], expected: 'jsonb' },
    { values: ['{"a":1}', ''], expected: 'text' },
    { values: [null, '2022-12-25', null, '2022-12-26T10:00:00Z'], expected: 'timestamptz' },
    { values: ['2022-12-25', ''], expected: 'text' },
    { values: ['12/25/2022', '1/2/22', '12-25-2022'], expected: 'timestamptz' },
    { values: ['25-Dec-2022', 'December 25, 2022'], expected: 'timestamptz' },
    { values: ['Sun, 25 Dec 2022 10:00:00 GMT', null], expected: 'timestamptz' },
    { values: ['Item 1', null, 'Item 2'], expected: 'text' },
    { values: ['SKU-12', null], expected: 'text' },
    { values: ['1.2.3', null, '1.2.4'], expected: 'text' },
    { values: ['10-12', '12-14'], expected: 'text' },
    { values: ['', ' '], expected: 'text' },
    { values: ['1.0', '2.0'], expected: 'float8' },
    { values: ['1', '-0.5', '.25'], expected: 'float8' },
    { values: ['1e-05', '1.5E10', '3'], expected: 'float8' },
    { values: ['1.10', '-0.0', '100', '0.30000000000000004'], expected: 'float8' },
    { values: ['2.5', '9007199254740992', '-1000000000000000128'], expected: 'float8' },
    { values: ['2.5', '1.5e+18', '1.2345678901234566e+25'], expected: 'float8' },
    { values: ['1.5e300', '2.50e-10', '9007199254740992.0'], expected: 'float8' },
  ])('should infer $values as $expected', ({ values, expected }) => {
    const rows = values.map((amount) => ({ amount }))
    expect(inferColumnType('amount', rows)).toBe(expected)
  })
  test('should infer a decimal with a long run of zeros quickly', () => {
    const amount = `1.${'0'.repeat(200_000)}1`
    const start = performance.now()
    expect(inferColumnType('amount', [{ amount }])).toBe('text')
    expect(performance.now() - start).toBeLessThan(2_000)
  })
  test('should infer boolean types correctly', () => {
    const mockData1 = [{ name: 'bob', height: '161.72', isWorking: 'true' }]
    const type1 = inferColumnType('isWorking', mockData1)
    expect(type1).toBe('bool')

    const mockData2 = [{ name: 'bob', height: '161.72', isRetired: 'false' }]
    const type2 = inferColumnType('isRetired', mockData2)
    expect(type2).toBe('bool')
  })
  test('should infer boolean type for a supposed boolean column if one of the rows has a null value', () => {
    const mockData3 = [
      { name: 'bob', height: '161.72', isRetired: 'false' },
      { name: 'bob', height: '161.72', isRetired: 'true' },
      { name: 'bob', height: '161.72', isRetired: null },
    ]
    const type3 = inferColumnType('isRetired', mockData3)
    expect(type3).toBe('bool')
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
    const { rows } = await parseSpreadsheetText({ text: csv, emptyStringAsNullHeaders: [] })
    expect((rows[1] as SampleRow).age).toBe('')
  })

  test('should convert empty cells to null when treatEmptyAsNull is true', async () => {
    const csv = `name,age\nJohn,25\nJane,`
    const { rows } = await parseSpreadsheetText({ text: csv, emptyStringAsNullHeaders: undefined })
    expect((rows[1] as SampleRow).age).toBeNull()
  })

  test('should handle multiple empty cells across columns when treatEmptyAsNull is true', async () => {
    const csv = `name,age,city\nJohn,,\nJane,30,`
    const { rows } = await parseSpreadsheetText({ text: csv, emptyStringAsNullHeaders: undefined })
    expect((rows[0] as SampleRow).age).toBeNull()
    expect((rows[0] as SampleRow).city).toBeNull()
    expect((rows[1] as SampleRow).age).toBe('30')
    expect((rows[1] as SampleRow).city).toBeNull()
  })

  test('should return correct headers regardless of treatEmptyAsNull', async () => {
    const csv = `name,age\nJohn,25`
    const { headers } = await parseSpreadsheetText({
      text: csv,
      emptyStringAsNullHeaders: undefined,
    })
    expect(headers).toEqual(['name', 'age'])
  })

  test.each([
    { description: 'an empty first cell', cells: ['', '1', '2'], expected: 'int8' },
    { description: 'a cell of spaces', cells: ['', '1', ' '], expected: 'text' },
    { description: 'JSON and empty cells', cells: ['{}', '', '[]'], expected: 'jsonb' },
    {
      description: 'dates and empty cells',
      cells: ['', '2022-12-25', '', '2022-12-26'],
      expected: 'timestamptz',
    },
    {
      description: 'empty cells that are kept as empty strings',
      cells: ['', '1.5'],
      emptyStringAsNullHeaders: [],
      expected: 'text',
    },
  ])(
    'should infer a column with $description as $expected',
    async ({ cells, emptyStringAsNullHeaders, expected }) => {
      const text = ['name,amount', ...cells.map((cell) => `row,${cell}`)].join('\n')
      const { columnTypeMap } = await parseSpreadsheetText({ text, emptyStringAsNullHeaders })
      expect(columnTypeMap.amount).toBe(expected)
    }
  )
})
