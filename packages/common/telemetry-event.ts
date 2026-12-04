import type { components } from 'api-types'

import { hasConsented } from './consent-state'
import { ensurePlatformSuffix } from './helpers'
import { posthogClient } from './posthog-client'
import type { TelemetryEvent, TelemetrySharedProperties } from './telemetry-constants'
import { getSharedTelemetryData, getTelemetryPlatform } from './telemetry-utils'

type EventBody = components['schemas']['TelemetryEventBodyV2']

const KEEPALIVE_ACTIONS = new Set<TelemetryEvent['action']>([
  'sign_in_submitted',
  'sign_in_button_clicked',
  'start_project_button_clicked',
  'www_pricing_plan_cta_clicked',
  'example_link_clicked',
  'kb_search_result_clicked',
  'kb_search_closed',
  'agent_setup_clicked',
  'view_as_markdown_clicked',
  'docs_layout_updated',
  'homepage_framework_quickstart_clicked',
  'see_documentation_button_clicked',
])

let featureFlagProperties: Record<string, unknown> = {}

export function setTelemetryFeatureFlags(flags: Record<string, unknown>) {
  featureFlagProperties = Object.fromEntries(
    Object.entries(flags).map(([key, value]) => [`$feature/${key}`, value])
  )
}

// no auth imports here: apps without a dashboard session (kb) send events through this
export function buildTelemetryEventRequest(
  API_URL: string,
  event: TelemetryEvent,
  pathname?: string,
  sharedProperties?: Partial<TelemetrySharedProperties>
) {
  if (!hasConsented()) return null

  const platform = getTelemetryPlatform()
  const liveSessionId = posthogClient.refreshSessionId()
  const eventProperties = 'properties' in event ? event.properties : undefined
  // Shared properties act as defaults so event-specific keys (such as legacy `source` values on
  // existing events) stay intact, while ignoring explicit `undefined` keys on the event so they
  // cannot erase a shared default.
  const mergedEventProperties =
    sharedProperties && eventProperties
      ? Object.fromEntries(
          Object.entries(eventProperties).filter(
            ([key, value]) => !(key in sharedProperties && value === undefined)
          )
        )
      : eventProperties

  const body: EventBody = {
    ...getSharedTelemetryData(pathname),
    ...(liveSessionId && { session_id: liveSessionId }),
    action: event.action,
    custom_properties: {
      ...featureFlagProperties,
      ...sharedProperties,
      ...mergedEventProperties,
      ...(platform && { platform }),
    },
    groups: 'groups' in event ? { ...event.groups } : {},
  }

  if (event.action.startsWith('explorer_')) body.page_title = 'Explorer'

  if (body.groups?.project === 'Unknown') {
    delete body.groups.project
    if (body.groups?.organization === 'Unknown') {
      delete body.groups
    }
  }

  return {
    url: `${ensurePlatformSuffix(API_URL)}/telemetry/event`,
    body,
    keepalive: KEEPALIVE_ACTIONS.has(event.action),
  }
}
