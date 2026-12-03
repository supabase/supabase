import { createFileRoute } from '@tanstack/react-router'
import { IS_PLATFORM } from 'common'

import { UnsupportedCapabilityEmptyState } from '@/components/ui/ProjectCapability/UnsupportedCapabilityEmptyState'
import { DisplayApiSettings } from '@/components/ui/ProjectSettings/DisplayApiSettings'
import { ToggleLegacyApiKeysPanel } from '@/components/ui/ProjectSettings/ToggleLegacyApiKeys'
import { useProjectCapability } from '@/hooks/misc/useProjectType'

export const Route = createFileRoute('/project/$ref/settings/api-keys/legacy')({
  component: ApiKeysLegacyPage,
  staticData: { settingsLayoutTitle: 'API Keys (Legacy)' },
})

function ApiKeysLegacyPage() {
  const { isSupported: hasLegacyApiKeys } = useProjectCapability('legacyApiKeys')

  if (!hasLegacyApiKeys) {
    return (
      <UnsupportedCapabilityEmptyState
        capability="legacyApiKeys"
        feature="Legacy API keys"
        className="max-w-full"
      />
    )
  }

  return (
    <>
      <DisplayApiSettings showTitle={false} showNotice={false} />
      {IS_PLATFORM && <ToggleLegacyApiKeysPanel />}
    </>
  )
}
