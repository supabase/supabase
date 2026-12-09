import { useFlag } from 'common'

import { useStatusPageMock } from '@/lib/status-page/status-page-mock'

export function useEmergencyIncidentOverride(): boolean {
  const isFlagEnabled = useFlag('ongoingIncident')
  const statusPageMock = useStatusPageMock()
  return (
    isFlagEnabled ||
    process.env.NEXT_PUBLIC_ONGOING_INCIDENT === 'true' ||
    statusPageMock === 'emergency-override'
  )
}
