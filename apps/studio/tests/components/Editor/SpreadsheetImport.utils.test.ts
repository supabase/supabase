import Papa from 'papaparse'
import { describe, expect, test, vi } from 'vitest'

import {
  inferColumnType,
  parseSpreadsheet,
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
  test.each(['1970-01-01T00:00:00.000Z', '1969-12-31T19:00:00-05:00'])(
    'should infer the Unix epoch timestamp as timestamptz: %s',
    (date) => {
      expect(inferColumnType('date', [{ date }])).toBe('timestamptz')
    }
  )
  test.each([
    '2022-99-99 99:99:99',
    '2023-02-29T12:00:00Z',
    '2022-04-31',
    '2022-12-25T24:01:00Z',
    '2022-12-25T00:00:00+16:00',
  ])('should keep an epoch-first column as text when a later date is invalid: %s', (date) => {
    expect(inferColumnType('date', [{ date: '1970-01-01T00:00:00.000Z' }, { date }])).toBe('text')
  })
  test('should infer valid mixed ISO-style dates in an epoch-first column', () => {
    expect(
      inferColumnType('date', [
        { date: '1970-01-01T00:00:00.000Z' },
        { date: '2024-02-29' },
        { date: '2022-12-25 17:45:23 UTC' },
        { date: '1969-12-31T19:00:00-05:00' },
      ])
    ).toBe('timestamptz')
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

describe('SpreadsheetImport.utils: parseSpreadsheet', () => {
  const epoch = '1970-01-01T00:00:00.000Z'
  const valid = '2024-02-29T00:00:00.000Z'
  const invalid = '2022-99-99 99:99:99'

  test.each([
    {
      chunks: [
        [epoch, epoch],
        [valid, invalid],
      ],
      expected: 'text',
    },
    {
      chunks: [
        [valid, invalid],
        [epoch, epoch],
      ],
      expected: 'text',
    },
    {
      chunks: [
        [epoch, epoch],
        [valid, valid],
      ],
      expected: 'timestamptz',
    },
  ])('infers date columns across chunk boundaries: $expected', async ({ chunks, expected }) => {
    // Deliver the same row batches as the file worker without relying on browser APIs.
    const mockParse = (_file: File, config: Papa.ParseLocalConfig<unknown, File>) => {
      for (const dates of chunks) {
        config.chunk?.(
          {
            data: dates.map((date) => ({ date })),
            errors: [],
            meta: {
              delimiter: ',',
              linebreak: '\n',
              aborted: false,
              truncated: false,
              cursor: 0,
              fields: ['date'],
            },
          },
          {} as Papa.Parser
        )
      }
      config.complete?.(
        {
          data: [],
          errors: [],
          meta: { delimiter: ',', linebreak: '\n', aborted: false, truncated: false, cursor: 0 },
        },
        _file
      )
    }
    const parse = vi.spyOn(Papa, 'parse').mockImplementationOnce(mockParse as typeof Papa.parse)

    try {
      const file = new File(['date'], 'dates.csv', { type: 'text/csv' })
      const result = await parseSpreadsheet(file, () => {}, undefined)
      expect(result.columnTypeMap.date).toBe(expected)
      expect(result.rowCount).toBe(4)
    } finally {
      parse.mockRestore()
    }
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
})
