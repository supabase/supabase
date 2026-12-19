import { createFileRoute } from '@tanstack/react-router'

import { PlatformWebhooksPage } from '@/components/interfaces/Platform/Webhooks'
import { platformWebhooksSearchSchema } from '@/components/interfaces/Platform/Webhooks/PlatformWebhooksPage'

export const Route = createFileRoute('/project/$ref/settings/webhooks/')({
  validateSearch: platformWebhooksSearchSchema,
  component: ProjectWebhooksSettings,
  staticData: { settingsLayoutTitle: 'Webhooks' },
})

function ProjectWebhooksSettings() {
  return <PlatformWebhooksPage scope="project" />
}
