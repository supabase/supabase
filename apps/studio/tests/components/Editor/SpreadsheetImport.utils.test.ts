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

  test.each([
    ['2022-12-25', '2022-12-26', '2022-12-27'],
    ['25 Dec 2022', '26 Dec 2022'],
    ['2022/12/25', '2022/12/26'],
    ['2022-1-5', '2022-1-6'],
    ['2022-12-25 17:45:23.123456 UTC', '2022-12-26 08:00:00.5 UTC'],
    ['Dec 25, 2022', 'Dec 26, 2022'],
    ['2022-12-25 17:45:23', '2022-12-26 08:00:00'],
    ['2022-12-25T12:03:40Z', '2022-12-26T08:00:00Z'],
    ['2022-12-25T12:03:40+02:00', '2022-12-26T08:00:00+05:30'],
    ['1969-12-31T19:00:00-05:00', '1969-12-31T20:00:00-05:00'],
    ['2022-03-13T02:30:00Z', '2022-11-06T01:30:00Z'],
    ['2022-12-25 17:45:23.123456', '2022-12-26 08:00:00.5'],
    ['2022-12-25T17:45:23.123', '2022-12-26T08:00:00.12'],
    ['2022-12-25t17:45:23z', '2022-12-26T08:00:00Z'],
    ['2022-12-25T17:45:23+02', '2022-12-26T08:00:00+02'],
    ['Dec 25 2022', 'Dec 26,2022'],
    ['25-Dec-2022', 'Dec-26-2022'],
    ['0001-12-25', '25 Dec 0001'],
    ['1970-01-01T00:00:00.000Z', '1969-12-31T19:00:00-05:00'],
    ['2022-12-25T24:00:00.000Z', '2022-12-26T24:00:00.0000005Z'],
    ['2022-12-25T00:00:00+15:59', '2022-12-26T00:00:00-15:59'],
    ['2022-12-25T00:00:00.1234567890Z', '2022-12-26T00:00:00.12345678901Z'],
  ])('should infer timestamptz for a column of dates: %s', (...values) => {
    const rows = values.map((date) => ({ date }))
    expect(inferColumnType('date', rows)).toBe('timestamptz')
  })

  test.each([
    ['Room 1', 'Room 2'],
    ['Apt 4', 'Apt 12'],
    ['Marketing 2', 'Marketing 3'],
  ])('should infer text for a column of labels: %s', (...values) => {
    const rows = values.map((label) => ({ label }))
    expect(inferColumnType('label', rows)).toBe('text')
  })

  test.each([
    '2022-02-31T00:00:00Z',
    '2022-12-25T25:00:00Z',
    '2022-12-25T24:00:01Z',
    '2022-12-25T24:00:00.0000006Z',
    '2022-12-25T00:00:00+16:00',
    '2022-12-25T00:00:00-16:00',
    '0000-12-25',
    '25 Dec 0000',
    'Dec 25 0000',
    'Dec 252022',
    '25 Dec-2022',
    'Dec-25 2022',
    '2022-12-25 17:45:23\u00a0UTC',
    '\u00a02022-12-25',
  ])('should infer text for invalid timestamps: %s', (date) => {
    expect(inferColumnType('date', [{ date }])).toBe('text')
  })

  test('should infer text when a fractional timestamp exceeds the PostgreSQL parsing buffer', () => {
    const date = `2022-12-25T00:00:00.${'1'.repeat(200)}Z`
    expect(inferColumnType('date', [{ date }])).toBe('text')
  })
})

interface SampleRow {
  name: string
  age: string | null
  city?: string | null
}

describe('SpreadsheetImport.utils: parseSpreadsheetText', () => {
  test('should preserve year-last slash dates as text when the date order is unknown', async () => {
    const { columnTypeMap } = await parseSpreadsheetText({
      text: [
        'month_first,day_first,ambiguous,short_year,year_first',
        '12/25/2022,25/12/2022,01/02/2022,01/02/22,2022/12/25',
      ].join('\n'),
      emptyStringAsNullHeaders: undefined,
    })
    expect(columnTypeMap).toEqual({
      month_first: 'text',
      day_first: 'text',
      ambiguous: 'text',
      short_year: 'text',
      year_first: 'timestamptz',
    })
  })

  test('should infer timestamps with a space before a numeric offset', async () => {
    const { columnTypeMap } = await parseSpreadsheetText({
      text: 'date,room\n2022-12-25 07:05:03 +00:00,Room 1\n2022-12-26 07:05:03 -0500,Room 2',
      emptyStringAsNullHeaders: undefined,
    })
    expect(columnTypeMap).toEqual({ date: 'timestamptz', room: 'text' })
  })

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

describe('SpreadsheetImport.utils: inferColumnType under a non-English dayjs locale', () => {
  test('should infer the same month-name dates when dayjs is set to French', async () => {
    const dayjs = (await import('dayjs')).default
    await import('dayjs/locale/fr')
    const previousLocale = dayjs.locale()
    dayjs.locale('fr')
    try {
      expect(inferColumnType('date', [{ date: '25 Dec 2022' }, { date: '26 Dec 2022' }])).toBe(
        'timestamptz'
      )
      expect(inferColumnType('date', [{ date: 'Dec 25, 2022' }, { date: 'Dec 26, 2022' }])).toBe(
        'timestamptz'
      )
      expect(
        inferColumnType('date', [{ date: '25 December 2022' }, { date: '26 December 2022' }])
      ).toBe('timestamptz')
    } finally {
      dayjs.locale(previousLocale)
    }
  })
})
