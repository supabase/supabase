import assert from 'node:assert/strict'
import { createMCPClient } from '@ai-sdk/mcp'
import { InMemoryTransport } from '@modelcontextprotocol/server'
import { createSupabaseMcpServer } from '@supabase/mcp-server-supabase'

import { toolSetValidationSchema } from '../tool-filter'

// Use the installed MCP package for evals. Docs is the only feature that needs no platform access.
export async function createSearchDocsTool() {
  const [transport, serverTransport] = InMemoryTransport.createLinkedPair()
  const server = createSupabaseMcpServer({ platform: {}, features: ['docs'] })
  await server.connect(serverTransport)
  const client = await createMCPClient({ name: 'supabase-studio', transport })
  const tools = await client.tools()
  const { search_docs } = toolSetValidationSchema.parse(tools)
  assert(search_docs?.execute, 'MCP did not expose search_docs')
  return { ...search_docs, strict: false }
}

export type SearchDocsTool = Awaited<ReturnType<typeof createSearchDocsTool>>
