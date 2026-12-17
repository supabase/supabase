import { Link } from '@tanstack/react-router'
import { LOCAL_STORAGE_KEYS } from 'common'
import { useParams } from 'common/hooks'
import { FunnelIcon } from 'lucide-react'
import { Button } from 'ui'

import { BannerCard } from '../BannerCard'
import { BANNER_ID, useBannerStack } from '../BannerStackProvider'
import { useLocalStorageQuery } from '@/hooks/misc/useLocalStorage'
import { useTrack } from '@/lib/telemetry/track'

export const BannerLogVolumeControl = () => {
  const { ref } = useParams()
  const track = useTrack()
  const { dismissBanner } = useBannerStack()
  const [, setIsDismissed] = useLocalStorageQuery(
    LOCAL_STORAGE_KEYS.LOG_VOLUME_CONTROL_BANNER_DISMISSED(ref ?? ''),
    false
  )

  const handleDismiss = () => {
    setIsDismissed(true)
    dismissBanner(BANNER_ID.LOG_VOLUME_CONTROL)
  }

  return (
    <BannerCard
      onDismiss={() => {
        handleDismiss()
        track('log_volume_control_banner_dismiss_button_clicked')
      }}
    >
      <div className="flex flex-col gap-y-4">
        <div className="flex flex-col gap-y-2 items-start">
          <div className="p-2 rounded-lg bg-brand-300 text-brand-600">
            <FunnelIcon size={16} strokeWidth={1.5} />
          </div>
        </div>
        <div className="flex flex-col gap-y-1 mb-2">
          <p className="text-sm font-medium">Too much log noise?</p>
          <p className="text-xs text-foreground-lighter text-balance">
            Keep only errors in your logs to cut down ingest and costs.
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            size="tiny"
            asChild
            onClick={() => {
              handleDismiss()
              track('log_volume_control_banner_cta_button_clicked')
            }}
          >
            <Link
              to="/project/$ref/settings/general"
              params={{ ref: ref ?? '_' }}
              hash="logs"
              aria-label="Open log volume control in project settings"
            >
              Control log volume
            </Link>
          </Button>
        </div>
      </div>
    </BannerCard>
  )
}
