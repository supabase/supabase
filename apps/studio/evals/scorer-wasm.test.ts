import type { Trace } from 'braintrust'
import { expect, it } from 'vitest'

import { sqlIdentifierQuotingScorer, sqlSyntaxScorer } from './scorer-wasm'
import { contract as updateNotebook } from '@/lib/ai/tools/update-notebook'

const database = (sql: string) => ({ _tag: 'database_cell', sql, row_limit: 20 })
const insert = (cell: unknown) => ({ _tag: 'insert_cell', after_cell_id: 'start', cell })
const replace = (cell: unknown) => ({ _tag: 'replace_cell', cell_id: 'signups', cell })
const update = (...operations: unknown[]) => ({
  name: 'update_notebook',
  input: updateNotebook.inputSchema.parse({
    id: 'health',
    expected_updated_at: '2026-01-01T00:00:00Z',
    operations,
  }),
})
const execute = (sql: string) => ({
  name: 'execute_sql',
  input: { sql, label: 'Check signups', chartConfig: { view: 'table' } },
})

function args(...calls: { name: string; input: unknown }[]) {
  const spans = calls.map(({ name, input }) => ({ span_attributes: { name }, input }))
  const trace = { getSpans: async () => spans } as unknown as Trace
  return { input: { prompt: 'Update the health notebook' }, expected: {}, output: null, trace }
}

it('counts invalid SQL inserted alongside a deletion and a valid execute_sql call', async () => {
  const edit = update({ _tag: 'delete_cell', cell_id: 'errors' }, insert(database('SELECT * FROM')))
  expect(await sqlSyntaxScorer(args(execute('SELECT 1'), edit))).toMatchObject({ score: 0.5 })
})

it('scores quoting in replacement database cells', async () => {
  const edit = update(replace(database('SELECT café FROM customers')))
  expect(await sqlIdentifierQuotingScorer(args(edit))).toMatchObject({ score: 0 })
})

it('ignores log SQL and non-query edits when scoring Postgres', async () => {
  const edit = update(
    insert({ _tag: 'markdown_cell', text: 'Daily report' }),
    { _tag: 'move_cell', cell_id: 'intro', after_cell_id: 'start' },
    replace({
      _tag: 'log_cell',
      sql: 'SELECT timestamp FROM logs FORMAT JSON',
      time_range: { _tag: 'relative_time_range', unit: 'hour', amount: 6 },
    })
  )
  expect(await sqlSyntaxScorer(args(edit))).toBeNull()
  expect(await sqlIdentifierQuotingScorer(args(edit))).toBeNull()
})
