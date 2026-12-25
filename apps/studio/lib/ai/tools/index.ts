import { ToolSet } from 'ai'
import { IS_PLATFORM } from 'common'

import { filterToolsByOptInLevel } from '../tool-filter'
import { getMcpTools } from './mcp-tools'
import { buildLocalTools } from './registry.server'
import type { ToolRequirement, ToolScope } from './types'
import { AiOptInLevel } from '@/hooks/misc/useOrgOptedIntoAi'

export const getTools = async ({
  orgSlug,
  projectRef,
  connectionString,
  authorization,
  aiOptInLevel,
  accessToken,
  baseUrl,
  supportMode,
  isExplorerEnabled,
  signal,
}: {
  /** The organization the request was verified against. Org-scoped tools read it. */
  orgSlug?: string
  /** Omit for an org-scoped chat, which only gets tools that need no project. */
  projectRef?: string
  connectionString?: string
  authorization?: string
  aiOptInLevel: AiOptInLevel
  accessToken?: string
  baseUrl?: string
  supportMode?: boolean
  // Notebooks haven't shipped yet — they live behind the Explorer feature flag, so the
  // assistant must not advertise list_notebooks/get_notebook until the caller confirms the
  // flag is on for this user.
  isExplorerEnabled?: boolean
  // Required: tools fetched from the remote MCP server hold an HTTP connection
  // that is closed when this signal aborts (i.e. when the request ends).
  signal: AbortSignal
}) => {
  // No project means an org-scoped chat. Deriving the scope here, rather than trusting the
  // caller to pass it, means a request that lost its project can't get project tools.
  const scope: ToolScope = projectRef ? 'project' : 'org'

  const satisfied = new Set<ToolRequirement>()
  if (isExplorerEnabled) satisfied.add('explorer')
  if (supportMode) satisfied.add('supportMode')
  if (baseUrl) satisfied.add('baseUrl')

  const localTools = buildLocalTools(
    { orgSlug, projectRef, connectionString, authorization, aiOptInLevel, baseUrl },
    { environment: IS_PLATFORM ? 'platform' : 'self-hosted', scope, satisfied }
  )

  let tools: ToolSet = {}

  if (IS_PLATFORM && accessToken) {
    try {
      tools = await getMcpTools({
        accessToken,
        projectRef,
        scope,
        aiOptInLevel,
        signal,
      })
    } catch (error) {
      console.error('Failed to fetch MCP tools:', error)
    }
  }

  return filterToolsByOptInLevel({ ...tools, ...localTools }, aiOptInLevel)
}
