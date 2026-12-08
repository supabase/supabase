import type { ConnectState } from './Connect.types'
import { getConnectCopyProperties, type ConnectCopyType } from './ConnectStepsSection.utils'
import { useTrack } from '@/lib/telemetry/track'

export function useTrackConnectCopy(state: ConnectState) {
  const track = useTrack()

  return (copyType?: ConnectCopyType) => {
    const properties = getConnectCopyProperties(state, copyType)
    if (properties) track('connection_string_copied', properties)
  }
}
