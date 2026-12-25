import { createMCPClient } from '@ai-sdk/mcp'

/**
 * Default MCP server URL used when `NEXT_PUBLIC_MCP_URL` is not configured (local
 * development). Mirrors `DEFAULT_MCP_URL_PLATFORM` in
 * `ui-patterns/McpUrlBuilder/clients.data` so the assistant resolves the same
 * endpoint as the Connect sheet. It's duplicated here (rather than imported) to
 * keep `ui-patterns/McpUrlBuilder` (UI components and image assets) out of this
 * server-side bundle.
 */
const DEFAULT_MCP_URL = 'http://localhost:8080/mcp'

/**
 * Identifies assistant traffic to the remote MCP server. Sent both as the MCP
 * client name (logged as `client_name`) and via the `x-source-name` header
 * (logged as `source_name`) by the mgmt-api McpLogger, so assistant requests are
 * attributable in the MCP server's logs.
 */
const SOURCE_NAME = 'supabase-studio'

/**
 * The MCP feature groups an org-scoped (project-less) connection may use. Only documentation
 * search: every other group reads or acts on projects.
 */
const ORG_SCOPE_MCP_FEATURES = 'docs'

/**
 * Builds the remote MCP endpoint URL for the dashboard assistant.
 *
 * Points at the remote MCP server configured via `NEXT_PUBLIC_MCP_URL` (e.g.
 * https://mcp.supabase.com/mcp), falling back to a local default for development.
 * The query parameters (`project_ref`, `read_only`) mirror `getMcpUrl` in
 * `ui-patterns/McpUrlBuilder/utils/getMcpUrl` so the assistant and the Connect sheet stay in
 * sync. The assistant only performs read operations, so `read_only` is always
 * set.
 *
 * Without a project ref the remote server scopes the connection to every project in the
 * user's account, which is far wider than an organization page should reach. So a missing
 * ref never produces an unscoped URL: it limits the connection to the `docs` feature group
 * (documentation search) instead. This is what the org-scoped assistant connects with.
 *
 * Note: the assistant only talks to the remote MCP server on the hosted platform
 * (see `getTools` / `getMcpTools`), so no self-hosted branch is needed here.
 */
function getRemoteMcpUrl(projectRef: string | undefined) {
  // `||` (not `??`) so an empty-string env var falls back instead of producing
  // an invalid `new URL('')`.
  const url = new URL(process.env.NEXT_PUBLIC_MCP_URL || DEFAULT_MCP_URL)
  if (projectRef) {
    url.searchParams.set('project_ref', projectRef)
  } else {
    url.searchParams.set('features', ORG_SCOPE_MCP_FEATURES)
  }
  url.searchParams.set('read_only', 'true')

  return url.toString()
}

/**
 * Creates an MCP client connected to the remote Supabase MCP server over HTTP.
 *
 * Previously the assistant instantiated the MCP server in-process and connected
 * to it via an in-memory transport. It now connects to the remote MCP server so
 * the dashboard assistant shares the same MCP surface as external clients.
 *
 * The dashboard session `accessToken` is forwarded as a bearer token. The remote
 * MCP server is responsible for validating it and scoping access to the project.
 */
export async function createSupabaseMCPClient({
  accessToken,
  projectRef,
}: {
  accessToken: string
  /** Omit for an org-scoped chat; the connection is then limited to documentation search. */
  projectRef: string | undefined
}) {
  // Identifies the deployed build in the MCP server's `source_version` log field.
  const sourceVersion = process.env.VERCEL_GIT_COMMIT_SHA

  const client = await createMCPClient({
    name: SOURCE_NAME,
    transport: {
      type: 'http',
      url: getRemoteMcpUrl(projectRef),
      headers: {
        Authorization: `Bearer ${accessToken}`,
        // Identify assistant traffic in the remote MCP server's logs
        'x-source-name': SOURCE_NAME,
        ...(sourceVersion ? { 'x-source-version': sourceVersion } : {}),
      },
    },
  })

  return client
}
