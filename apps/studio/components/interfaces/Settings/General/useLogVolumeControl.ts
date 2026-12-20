import { useQuery } from '@tanstack/react-query'
import { z } from 'zod'

import { logSettingsQueryOptions } from '@/data/log-settings/log-settings-query'
import { useLogSettingsUpdateMutation } from '@/data/log-settings/log-settings-update-mutation'
import { useTrack } from '@/lib/telemetry/track'

export const LOG_VOLUME_CONTROL_VALUES = ['all', 'errors_only'] as const
export type LogVolumeControl = (typeof LOG_VOLUME_CONTROL_VALUES)[number]

const logVolumeControlSchema = z.enum(LOG_VOLUME_CONTROL_VALUES)

export const useLogVolumeControl = (projectRef?: string) => {
  const track = useTrack()
  const { data, isLoading, isError, error } = useQuery(logSettingsQueryOptions({ projectRef }))
  const { mutate, isPending: isSaving } = useLogSettingsUpdateMutation({
    onSuccess: (_data, variables) => {
      if (variables.payload.debug_mode) {
        track('log_volume_control_updated', { mode: variables.payload.debug_mode })
      }
    },
  })

  const parsed = logVolumeControlSchema.safeParse(data?.debug_mode)
  const logVolumeControl: LogVolumeControl = parsed.success ? parsed.data : 'all'

  const setLogVolumeControl = (value: LogVolumeControl, onSuccess?: () => void) => {
    if (!projectRef) return
    mutate({ projectRef, payload: { debug_mode: value } }, { onSuccess })
  }

  return { logVolumeControl, setLogVolumeControl, isLoading, isSaving, isError, error }
}
