import { useLocation } from '@tanstack/react-router'
import { useFlag } from 'common'

import { useSelectedOrganizationQuery } from '@/hooks/misc/useSelectedOrganization'
import { useSelectedProjectQuery } from '@/hooks/misc/useSelectedProject'
import { resolveAssistantScope, type AssistantScope } from '@/lib/ai/assistant-scope'
import { IS_PLATFORM } from '@/lib/constants'

/**
 * What the Assistant is scoped to on the current page: the selected project, the organization on
 * an org page that has the Assistant, or nothing.
 */
export function useAssistantScope(): AssistantScope {
  const pathname = useLocation({ select: (location) => location.pathname })
  const { data: project } = useSelectedProjectQuery()
  const { data: organization } = useSelectedOrganizationQuery()
  const isOrgAssistantEnabled = useFlag('orgScopedAssistant')

  return resolveAssistantScope({
    projectRef: project?.ref,
    orgSlug: organization?.slug,
    pathname,
    isOrgAssistantEnabled: !!isOrgAssistantEnabled,
    isPlatform: IS_PLATFORM,
  })
}
