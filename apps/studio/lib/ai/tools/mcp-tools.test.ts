import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { createSupabaseMCPClient } from '../supabase-mcp'
import { getMcpTools } from './mcp-tools'
import { REMOTE_TOOL_CONTRACTS } from './registry'

vi.mock('../supabase-mcp', () => ({
  createSupabaseMCPClient: vi.fn(),
}))

const BASE_PARAMS = {
  accessToken: 'token',
  projectRef: 'abcdefghijklmnopqrst',
  scope: 'project' as const,
  aiOptInLevel: 'schema_and_log_and_data' as const,
  // A fresh, non-aborted signal by default; lifecycle tests override it
  signal: new AbortController().signal,
}

// A realistic remote tool set: all expected read tools plus write tools Studio must not expose
const FULL_REMOTE_TOOLS = {
  search_docs: { description: 'docs' },
  list_tables: { description: 'list tables' },
  list_extensions: { description: 'extensions' },
  list_edge_functions: { description: 'edge functions' },
  list_branches: { description: 'branches' },
  get_advisors: { description: 'advisors' },
  query_logs: { description: 'query logs' },
  execute_sql: { description: 'execute sql' },
  deploy_edge_function: { description: 'deploy' },
  apply_migration: { description: 'migrate' },
  create_branch: { description: 'branch' },
}

describe('ai/tools/mcp-tools getMcpTools', () => {
  let close: ReturnType<typeof vi.fn>
  let tools: ReturnType<typeof vi.fn>
  let consoleErrorSpy: ReturnType<typeof vi.spyOn>

  beforeEach(() => {
    vi.mocked(createSupabaseMCPClient).mockClear()
    consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    close = vi.fn().mockResolvedValue(undefined)
    tools = vi.fn().mockResolvedValue({ ...FULL_REMOTE_TOOLS })
    vi.mocked(createSupabaseMCPClient).mockResolvedValue({ tools, close } as any)
  })

  afterEach(() => {
    consoleErrorSpy.mockRestore()
  })

  it('returns only tools with a remote contract', async () => {
    const result = await getMcpTools(BASE_PARAMS)

    expect(result).toHaveProperty('list_tables')
    expect(result).toHaveProperty('query_logs')
    // MCP's versions lose to Studio's own, and write tools never get through
    for (const name of [
      'execute_sql',
      'deploy_edge_function',
      'apply_migration',
      'create_branch',
    ]) {
      expect(result).not.toHaveProperty(name)
    }
    expect(Object.keys(result).sort()).toEqual(Object.keys(REMOTE_TOOL_CONTRACTS).sort())
  })

  it('takes needsApproval from the contract', async () => {
    const result = await getMcpTools(BASE_PARAMS)

    for (const contract of Object.values(REMOTE_TOOL_CONTRACTS)) {
      expect(result[contract.name]?.needsApproval).toBe(contract.needsApproval)
    }
  })

  it('warns when the remote server is missing an expected tool (contract drift)', async () => {
    const { list_branches, ...withoutBranches } = FULL_REMOTE_TOOLS
    tools.mockResolvedValueOnce(withoutBranches)

    await getMcpTools(BASE_PARAMS)

    expect(consoleErrorSpy).toHaveBeenCalledWith(expect.stringContaining('list_branches'))
  })

  it('does not warn about drift when all expected tools are present', async () => {
    await getMcpTools(BASE_PARAMS)

    const driftWarnings = consoleErrorSpy.mock.calls.filter(
      ([msg]: unknown[]) => typeof msg === 'string' && msg.includes('missing expected tools')
    )
    expect(driftWarnings).toHaveLength(0)
  })

  it('keeps the connection open until the request signal aborts', async () => {
    const controller = new AbortController()

    await getMcpTools({ ...BASE_PARAMS, signal: controller.signal })
    // Tools execute later during streaming, so the client must stay open
    expect(close).not.toHaveBeenCalled()

    controller.abort()
    await Promise.resolve()
    expect(close).toHaveBeenCalledTimes(1)
  })

  it('closes the client and skips fetching tools when the signal is already aborted', async () => {
    const controller = new AbortController()
    controller.abort()

    const result = await getMcpTools({ ...BASE_PARAMS, signal: controller.signal })

    expect(close).toHaveBeenCalledTimes(1)
    expect(tools).not.toHaveBeenCalled()
    expect(result).toEqual({})
  })

  it('closes the client and rethrows when fetching tools fails, without double-closing on later abort', async () => {
    tools.mockRejectedValueOnce(new Error('network unreachable'))
    const controller = new AbortController()

    await expect(getMcpTools({ ...BASE_PARAMS, signal: controller.signal })).rejects.toThrow(
      'network unreachable'
    )
    expect(close).toHaveBeenCalledTimes(1)

    // A subsequent abort must not close the (already closed) client again
    controller.abort()
    await Promise.resolve()
    expect(close).toHaveBeenCalledTimes(1)
  })

  it('closes the client and rethrows when tool validation fails', async () => {
    // A known tool name with a non-object value passes the opt-in filter but
    // fails schema validation
    tools.mockResolvedValueOnce({ ...FULL_REMOTE_TOOLS, list_tables: 'not-an-object' })

    await expect(getMcpTools(BASE_PARAMS)).rejects.toThrow('MCP tools validation failed')
    expect(close).toHaveBeenCalledTimes(1)
  })

  it('rejects a malformed contract tool even when the opt-in level would stub it', async () => {
    tools.mockResolvedValueOnce({ ...FULL_REMOTE_TOOLS, list_tables: 'not-an-object' })

    await expect(getMcpTools({ ...BASE_PARAMS, aiOptInLevel: 'disabled' })).rejects.toThrow(
      'MCP tools validation failed'
    )
    expect(close).toHaveBeenCalledTimes(1)
  })

  describe('org scope', () => {
    const ORG_PARAMS = { ...BASE_PARAMS, projectRef: undefined, scope: 'org' as const }

    it('connects without a project ref', async () => {
      await getMcpTools(ORG_PARAMS)

      expect(createSupabaseMCPClient).toHaveBeenCalledWith({
        accessToken: 'token',
        projectRef: undefined,
      })
    })

    it('exposes only documentation search, even if the server returns more', async () => {
      const result = await getMcpTools(ORG_PARAMS)

      expect(Object.keys(result)).toEqual(['search_docs'])
    })

    it('does not warn about project tools it was never going to expose', async () => {
      tools.mockResolvedValue({ search_docs: { description: 'docs' } })

      await getMcpTools(ORG_PARAMS)

      expect(consoleErrorSpy).not.toHaveBeenCalled()
    })

    it('warns when documentation search is missing', async () => {
      tools.mockResolvedValue({ list_tables: { description: 'list tables' } })

      await getMcpTools(ORG_PARAMS)

      expect(consoleErrorSpy).toHaveBeenCalledWith(expect.stringContaining('search_docs'))
    })
  })

  it('refuses a project chat with no project ref', async () => {
    await expect(getMcpTools({ ...BASE_PARAMS, projectRef: undefined })).rejects.toThrow(
      'A project ref is required'
    )
    expect(createSupabaseMCPClient).not.toHaveBeenCalled()
  })
})
