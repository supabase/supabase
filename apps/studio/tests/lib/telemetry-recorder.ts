import { consentState } from 'common'
import { HttpResponse } from 'msw'
import { onTestFinished } from 'vitest'

import { addAPIMock } from '@/tests/lib/msw'

export type RecordedTelemetryEvent = { action: string; custom_properties: Record<string, unknown> }

/**
 * Records the telemetry events Studio sends. Studio only sends them once the user has consented,
 * so this switches consent on until the current test finishes. Call it inside a test or
 * `beforeEach`, because MSW handlers reset after every test.
 */
export function recordTelemetry() {
  const previousConsent = consentState.hasConsented
  consentState.hasConsented = true
  onTestFinished(() => {
    consentState.hasConsented = previousConsent
  })

  const events: RecordedTelemetryEvent[] = []
  addAPIMock({
    method: 'post',
    path: '/platform/telemetry/event',
    response: async ({ request }) => {
      events.push((await request.json()) as RecordedTelemetryEvent)
      return HttpResponse.json<Record<string, never>>({}, { status: 201 })
    },
  })
  return events
}
