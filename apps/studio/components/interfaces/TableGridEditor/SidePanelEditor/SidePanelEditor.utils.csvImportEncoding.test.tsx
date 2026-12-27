import { HttpResponse } from 'msw'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { insertRowsViaSpreadsheet } from './SidePanelEditor.utils'
import type { RetrieveTableResult } from '@/data/tables/table-retrieve-query'
import { addAPIMock } from '@/tests/lib/msw'

const table = {
  id: 1,
  name: 'products',
  schema: 'public',
  columns: [{ id: '1.1', name: 'name', data_type: 'text', format: 'text', is_nullable: true }],
} as unknown as RetrieveTableResult

const importFile = (content: BlobPart) =>
  insertRowsViaSpreadsheet({
    projectRef: 'default',
    connectionString: undefined,
    file: new File([content], 'products.csv', { type: 'text/csv' }),
    table,
    selectedHeaders: ['name'],
    onProgressUpdate: vi.fn(),
  })

describe('insertRowsViaSpreadsheet: file encoding', () => {
  let queries: string[]

  beforeEach(() => {
    queries = []
    addAPIMock({
      method: 'post',
      path: '/platform/pg-meta/:ref/query',
      response: async ({ request }) => {
        const { query } = (await request.json()) as { query: string }
        queries.push(query)
        return HttpResponse.json([])
      },
    })
  })

  it('keeps characters that take several bytes intact in files larger than one chunk', async () => {
    const names = Array.from({ length: 10_000 }, (_, i) => `Łódź 東京 Київ 🚀 ${i}`)

    const { error } = await importFile(`name\n${names.join('\n')}\n`)

    expect(error).toBeUndefined()
    expect(queries.length).toBeGreaterThan(1)
    const insertedNames = queries.flatMap((query) =>
      [...query.matchAll(/"name":"([^"]*)"/g)].map((match) => match[1])
    )
    expect(insertedNames.filter((name, i) => name !== names[i])).toEqual([])
    expect(insertedNames).toHaveLength(names.length)
  })

  it('imports files where a chunk ends before its first row does', async () => {
    const names = ['a'.repeat(60_000), ...Array.from({ length: 30_000 }, () => '東京')]

    const { error } = await importFile(`name\n${names.join('\n')}\n`)

    expect(error).toBeUndefined()
    const insertedNames = queries.flatMap((query) =>
      [...query.matchAll(/"name":"([^"]*)"/g)].map((match) => match[1])
    )
    expect(insertedNames).toHaveLength(names.length)
    expect(insertedNames[0]).toBe(names[0])
  })

  it('reads UTF-16 files that start with a byte order mark', async () => {
    const { error } = await importFile(
      Uint8Array.from(Buffer.from('\uFEFFname\nŁódź\n', 'utf16le'))
    )

    expect(error).toBeUndefined()
    expect(queries.join('\n')).toContain('"name":"Łódź"')
  })
})
