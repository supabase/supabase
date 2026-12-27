import Papa from 'papaparse'
import { describe, expect, it } from 'vitest'

import { formatLogsAsCSV } from './DownloadLogsButton.utils'

describe('formatLogsAsCSV', () => {
  const postgres = { log_type: 'postgres', status: '00000' }
  const pipeline = {
    log_type: 'pipelines',
    status: null,
    pipeline_id: 'demo-42',
    metadata: { tables: ['orders', 'items'] },
  }
  const postgresCells = ['postgres', '00000', '', '']
  const pipelineCells = ['pipelines', 'null', 'demo-42', '{"tables":["orders","items"]}']

  it.each([
    { first: 'Postgres', rows: [postgres, pipeline], cells: [postgresCells, pipelineCells] },
    { first: 'Pipelines', rows: [pipeline, postgres], cells: [pipelineCells, postgresCells] },
  ])('keeps pipeline columns when $first logs come first', ({ rows, cells }) => {
    const { data, errors } = Papa.parse(formatLogsAsCSV(rows))

    expect(errors).toEqual([])
    expect(data).toEqual([['log_type', 'status', 'pipeline_id', 'metadata'], ...cells])
  })
})
