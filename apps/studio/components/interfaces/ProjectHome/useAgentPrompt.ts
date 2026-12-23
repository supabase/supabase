import { useQuery } from '@tanstack/react-query'
import { buildAgentSetupPrompt } from 'common/agent-setup-prompt'
import { buildSelfHostedAgentSetupPrompt } from 'common/agent-setup-prompt-self-hosted'
import { useMemo } from 'react'
import { getMcpUrl } from 'ui-patterns/McpUrlBuilder/utils/getMcpUrl'

import { getCopyableConnectionStrings } from '@/components/interfaces/ConnectSheet/ConnectionString.utils'
import {
  useConnectionStringDatabases,
  useIsLoadingConnectionStringDatabases,
} from '@/components/interfaces/ConnectSheet/useConnectionStringDatabases'
import { JWKS_DISCOVERY_PATH } from '@/components/interfaces/ConnectSheet/useConnectServerEnv'
import { apiKeysQueryOptions, getKeys } from '@/data/api-keys/api-keys-query'
import { useDeploymentModeQuery } from '@/data/config/deployment-mode-query'
import { useProjectApiUrl } from '@/data/config/project-endpoint-query'
import { useDeploymentMode } from '@/hooks/misc/useDeploymentMode'
import { useSelectedProjectQuery } from '@/hooks/misc/useSelectedProject'
import { BASE_PATH, IS_PLATFORM } from '@/lib/constants'
import { useGrant } from '@/lib/grants'

/** Absolute dashboard URL for a project page, so an agent can hand the link to the person. */
const getDashboardUrl = (path: string) =>
  typeof window === 'undefined' ? undefined : `${window.location.origin}${BASE_PATH}${path}`

/**
 * Gathers the non-secret connection details the Connect sheet shows (URL,
 * publishable key, JWKS URL, MCP URL and every Postgres connection string) and
 * builds the agent setup prompt from them. Secrets stay out: the prompt links
 * to where the person can find them instead.
 *
 * `isLoading` stays true until every value has loaded or failed, so the prompt
 * isn't copied with details missing. A value that can't load, like the key for
 * someone without permission to view API keys, is left out and doesn't block.
 */
export function useAgentPrompt() {
  const { data: project, isLoading: isLoadingProject } = useSelectedProjectQuery()
  const projectRef = project?.ref
  const deploymentMode = useDeploymentMode()
  // Off the platform an unresolved mode reads as the CLI stack, which gets a different prompt.
  // That covers a failed request too, so the prompt waits for a mode that was actually resolved.
  const { isSuccess: isDeploymentModeResolved } = useDeploymentModeQuery()
  const isDeploymentModeUnresolved = !IS_PLATFORM && !isDeploymentModeResolved

  const { data: apiUrl, isPending: isPendingApiUrl } = useProjectApiUrl({ projectRef })
  const apiKeysGrant = useGrant('GET /v1/projects/{ref}/api-keys', { projectRef })
  const { data: apiKeys, isLoading: isLoadingApiKeys } = useQuery(
    apiKeysQueryOptions({ projectRef, grant: apiKeysGrant.grant }, { select: getKeys })
  )
  const publishableKey = apiKeys?.publishableKey?.api_key ?? apiKeys?.anonKey?.api_key ?? null

  const connectionStringsByDatabase = useConnectionStringDatabases(deploymentMode)
  const primaryConnectionStrings = projectRef ? connectionStringsByDatabase[projectRef] : undefined
  const isLoadingConnectionStrings = useIsLoadingConnectionStringDatabases()

  const { mcpUrl } = getMcpUrl({ projectRef, isPlatform: IS_PLATFORM, apiUrl: apiUrl ?? undefined })

  const isLoading =
    isLoadingProject ||
    isDeploymentModeUnresolved ||
    // without a project ref the API URL queries are disabled, and a disabled query reports pending
    (!!projectRef && isPendingApiUrl) ||
    apiKeysGrant.status === 'loading' ||
    isLoadingApiKeys ||
    isLoadingConnectionStrings

  const prompt = buildAgentSetupPrompt({
    project: {
      name: project?.name,
      ref: projectRef,
      apiUrl,
      publishableKey,
      jwksUrl: apiUrl ? new URL(JWKS_DISCOVERY_PATH, apiUrl).href : undefined,
      mcpUrl,
      connectionStrings:
        primaryConnectionStrings && getCopyableConnectionStrings(primaryConnectionStrings),
      hasIpv4Addon: primaryConnectionStrings?.ipv4SupportedForDedicatedPooler,
      secretKeyUrl:
        IS_PLATFORM && projectRef
          ? getDashboardUrl(`/project/${projectRef}/settings/api-keys`)
          : undefined,
      databasePasswordUrl:
        IS_PLATFORM && projectRef
          ? getDashboardUrl(`/project/${projectRef}/database/settings`)
          : undefined,
    },
    isPlatform: IS_PLATFORM,
  })

  // a self-hosted project gets its own prompt, built from the same connection details
  const promptForMode = deploymentMode.isSelfHosted
    ? buildSelfHostedAgentSetupPrompt({
        project: {
          apiUrl,
          publishableKey,
          jwksUrl: apiUrl ? new URL(JWKS_DISCOVERY_PATH, apiUrl).href : undefined,
          // without the API URL, getMcpUrl falls back to the address of a local CLI stack
          mcpUrl: apiUrl ? mcpUrl : undefined,
          connectionStrings:
            primaryConnectionStrings && getCopyableConnectionStrings(primaryConnectionStrings),
        },
      })
    : prompt

  return useMemo(() => ({ prompt: promptForMode, isLoading }), [promptForMode, isLoading])
}
