import { useMemo } from 'react'
import {
  createMcpCopyHandler,
  FEATURE_GROUPS_NON_PLATFORM,
  FEATURE_GROUPS_PLATFORM,
  getMcpUrl,
  MCP_CLIENTS,
  McpConfigurationDisplay,
} from 'ui-patterns/McpUrlBuilder'

import type { StepContentProps } from '@/components/interfaces/ConnectSheet/Connect.types'
import { useProjectRef } from '@/hooks/misc/routeParams'
import { IS_PLATFORM } from '@/lib/constants'
import { useTrack } from '@/lib/telemetry/track'

function McpCursorContent({ state, projectKeys }: StepContentProps) {
  const projectRef = useProjectRef()
  const track = useTrack()

  const selectedClient = useMemo(() => {
    const clientKey = String(state.mcpClient ?? '')
    return MCP_CLIENTS.find((c) => c.key === clientKey) ?? MCP_CLIENTS[0]
  }, [state.mcpClient])

  const readonly = Boolean(state.mcpReadonly)

  const selectedFeaturesSupported = useMemo(() => {
    const selectedFeatures = Array.isArray(state.mcpFeatures) ? state.mcpFeatures : []
    const supportedFeatures = IS_PLATFORM ? FEATURE_GROUPS_PLATFORM : FEATURE_GROUPS_NON_PLATFORM
    return selectedFeatures.filter((feature) =>
      supportedFeatures.some((group) => group.id === feature)
    )
  }, [state.mcpFeatures])

  const handleCopy = useMemo(
    () =>
      createMcpCopyHandler({
        selectedClient,
        source: 'studio',
        onTrack: (event) => track(event.action, event.properties, event.groups),
        projectRef,
      }),
    [selectedClient, track, projectRef]
  )

  const { clientConfig } = getMcpUrl({
    projectRef,
    isPlatform: IS_PLATFORM,
    apiUrl: projectKeys.apiUrl ?? undefined,
    readonly,
    features: selectedFeaturesSupported,
    selectedClient,
  })

  return (
    <McpConfigurationDisplay
      className="space-y-4"
      theme="dark"
      selectedClient={selectedClient}
      clientConfig={clientConfig}
      onCopyCallback={handleCopy}
    />
  )
}

export default McpCursorContent
