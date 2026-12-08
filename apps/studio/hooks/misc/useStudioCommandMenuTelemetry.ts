import { useParams } from '@tanstack/react-router'
import { sendTelemetryEvent, useFramework } from 'common'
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
  const projectRef = useParams({ strict: false, shouldThrow: false, select: (p) => p?.ref })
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
