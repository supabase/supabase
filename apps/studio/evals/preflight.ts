import assert from 'node:assert/strict'
import { asSchema } from 'ai'

import { createSearchDocsTool } from '@/lib/ai/tools/search-docs-tool'

async function runPreflight() {
  const tool = await createSearchDocsTool()
  assert(tool.execute)
  const schema = await asSchema(tool.inputSchema).jsonSchema
  const grouped = schema.properties && 'query' in schema.properties
  const input = grouped
    ? { query: 'row level security', limit: 1 }
    : {
        graphql_query:
          '{ searchDocs(query: "row level security", limit: 1) { nodes { title href } } }',
      }
  const output = await tool.execute(input, { toolCallId: 'preflight', messages: [], context: {} })
  assert(
    output && 'content' in output && !output.isError && Array.isArray(output.content),
    'search_docs failed'
  )
  const item = output.content[0]
  assert(item?.type === 'text', 'Expected MCP text content')
  const { result } = JSON.parse(item.text)
  if (grouped) {
    assert(
      result.docs.length === 1 && Array.isArray(result.kb),
      'Expected grouped Docs and KB results'
    )
  } else {
    assert(result.searchDocs.nodes.length === 1, 'Expected a GraphQL result')
  }
}

runPreflight().catch((error) => {
  console.error(error)
  process.exit(1)
})
