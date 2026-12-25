// @vitest-environment jsdom
import { describe, expect, test } from 'vitest'

import { parseSpreadsheet } from '@/components/interfaces/TableGridEditor/SidePanelEditor/SpreadsheetImport/SpreadsheetImport.utils'

describe('SpreadsheetImport.utils: parseSpreadsheet', () => {
  // More than one 0.25MB chunk of the same value
  const fillChunk = (value: string) =>
    Array.from({ length: Math.ceil(300_000 / `row,${value}\n`.length) }, () => value)

  test.each([
    { description: 'integers', values: [...fillChunk('1'), '2'], expected: 'int8' },
    {
      description: 'integers, then a decimal',
      values: [...fillChunk('1'), '2.0'],
      expected: 'float8',
    },
    {
      description: 'decimals, then integers',
      values: ['2.5', ...fillChunk('1')],
      expected: 'float8',
    },
    {
      description: 'a large ID, then a decimal in a later chunk',
      values: ['1866542978912034817', ...fillChunk('1'), '2.5'],
      expected: 'text',
    },
    {
      description: 'a decimal, then a large ID in a later chunk',
      values: ['2.5', ...fillChunk('1'), '1866542978912034817'],
      expected: 'text',
    },
    {
      description: 'an integer float8 only prints as written, then a decimal in a later chunk',
      values: ['1000000000000000100', ...fillChunk('1'), '2.5'],
      expected: 'text',
    },
    {
      description: 'a decimal, then an integer float8 only prints as written in a later chunk',
      values: ['2.5', ...fillChunk('1'), '1000000000000000100'],
      expected: 'text',
    },
    {
      description: 'a large integer float8 holds exactly, then a decimal in a later chunk',
      values: ['9007199254740992', ...fillChunk('1'), '2.5'],
      expected: 'float8',
    },
    {
      description: 'integers, then a chunk of empty cells',
      values: [...fillChunk('1'), ...fillChunk(''), '2'],
      expected: 'int8',
    },
    {
      description: 'a chunk of empty cells, then decimals',
      values: [...fillChunk(''), '2.5'],
      expected: 'float8',
    },
    { description: 'only empty cells', values: fillChunk(''), expected: 'text' },
    {
      description: 'dates, then a chunk of empty cells and a date',
      values: [...fillChunk('2022-12-25'), ...fillChunk(''), '2022-12-26'],
      expected: 'timestamptz',
    },
    {
      description: 'an integer past int8, then a decimal in a later chunk',
      values: ['9223372036854775808', ...fillChunk('1'), '1.5'],
      expected: 'text',
    },
    {
      description: 'integers, then a code in a later chunk',
      values: [...fillChunk('1'), '02134'],
      expected: 'text',
    },
  ])('should infer $description as $expected across chunks', async ({ values, expected }) => {
    const lines = ['name,amount', ...values.map((value) => `row,${value}`)]
    const file = new File([lines.join('\n')], 'amounts.csv', { type: 'text/csv' })
    let chunkCount = 0

    const { columnTypeMap, rowCount } = await parseSpreadsheet(
      file,
      () => {
        chunkCount += 1
      },
      undefined
    )

    expect(chunkCount).toBeGreaterThan(1)
    expect(rowCount).toBe(values.length)
    expect(columnTypeMap.amount).toBe(expected)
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
      const lines = ['name,amount', ...cells.map((cell) => `row,${cell}`)]
      const file = new File([lines.join('\n')], 'amounts.csv', { type: 'text/csv' })
      const { columnTypeMap } = await parseSpreadsheet(file, () => {}, emptyStringAsNullHeaders)
      expect(columnTypeMap.amount).toBe(expected)
    }
  )
})
