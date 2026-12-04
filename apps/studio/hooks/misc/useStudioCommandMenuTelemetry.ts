import { sendTelemetryEvent, useFramework, useParams } from 'common'
import type {
  CommandMenuClosedEvent,
  CommandMenuCommandClickedEvent,
  CommandMenuOpenedEvent,
  CommandMenuSearchSubmittedEvent,
} from 'common/telemetry-constants'
import { useCallback } from 'react'

import { useSelectedOrganizationQuery } from '@/hooks/misc/useSelectedOrganization'
import { API_URL } from '@/lib/constants'
import { getStudioSharedTelemetryProperties } from '@/lib/telemetry/shared-properties'

export function useStudioCommandMenuTelemetry() {
  const { ref: projectRef } = useParams()
  const { data: organization } = useSelectedOrganizationQuery()
  const { pathname } = useFramework()

  const onTelemetry = useCallback(
    (
      event:
        | CommandMenuOpenedEvent
        | CommandMenuClosedEvent
        | CommandMenuCommandClickedEvent
        | CommandMenuSearchSubmittedEvent
    ) => {
      const sharedProperties = getStudioSharedTelemetryProperties({
        pathname,
        action: event.action,
        properties: 'properties' in event ? event.properties : undefined,
        overrides: { source: 'cmd_k' },
      })

      sendTelemetryEvent(
        API_URL,
        {
          ...event,
          groups: {
            ...event.groups,
            ...(projectRef && { project: projectRef }),
            ...(organization?.slug && { organization: organization.slug }),
          },
        },
        pathname,
        sharedProperties
      )
    },
    [projectRef, organization?.slug, pathname]
  )

  return { onTelemetry }
}
