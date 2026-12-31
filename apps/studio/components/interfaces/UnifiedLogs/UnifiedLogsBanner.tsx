import { useNavigate } from '@tanstack/react-router'
import { LOCAL_STORAGE_KEYS } from 'common'
import { CircleHelpIcon, Undo2Icon, XIcon } from 'lucide-react'
import { Badge, Button, cn } from 'ui'

import {
  useFeaturePreviewModal,
  useUnifiedLogsPreview,
} from '../App/FeaturePreview/FeaturePreviewContext'
import { ButtonTooltip } from '@/components/ui/ButtonTooltip'
import { useProjectRef } from '@/hooks/misc/routeParams'
import { useLocalStorageQuery } from '@/hooks/misc/useLocalStorage'
import { IS_PLATFORM } from '@/lib/constants'
import { navigateToUrl } from '@/lib/navigation'

interface UnifiedLogsBannerProps {
  className?: string
}

export function UnifiedLogsBanner({ className = 'mx-4 mt-4' }: UnifiedLogsBannerProps) {
  const navigate = useNavigate()
  const ref = useProjectRef()

  const { selectFeaturePreview } = useFeaturePreviewModal()
  const { enable, disable, isDefaultOptIn, isEnabled } = useUnifiedLogsPreview()
  const [isDismissed, setIsDismissed] = useLocalStorageQuery(
    LOCAL_STORAGE_KEYS.UNIFIED_LOGS_SIDEBAR_BANNER_DISMISSED,
    false
  )

  if (!IS_PLATFORM) return null

  // Keep the "Go back" banner visible even after dismissal so manually opted-in users can switch back
  if (isDismissed && !(isEnabled && !isDefaultOptIn)) return null

  const cardClassName = cn('rounded-lg border p-4 space-y-3 text-left', className)

  const onSwitchBack = () => {
    disable()
    navigateToUrl(navigate, `/project/${ref}/logs/explorer`)
  }

  const onEnable = () => {
    enable()
    navigateToUrl(navigate, `/project/${ref}/logs`)
  }

  if (isEnabled && !isDefaultOptIn) {
    return (
      <div className={cn('rounded-lg border px-4 py-3', className)}>
        <div className="flex items-center justify-between gap-3">
          <p className="min-w-0 flex-1 truncate text-sm font-medium text-foreground">
            Go back to old logs
          </p>
          <ButtonTooltip
            className="shrink-0 px-1.5"
            icon={<Undo2Icon />}
            onClick={onSwitchBack}
            tooltip={{ content: { side: 'bottom', text: 'Switch back' } }}
          />
        </div>
      </div>
    )
  }

  return (
    <div className={cardClassName}>
      <div className="flex items-start justify-between">
        <Badge variant="success">New</Badge>
        <Button
          variant="text"
          size="tiny"
          icon={<XIcon size={14} strokeWidth={1.5} />}
          onClick={() => setIsDismissed(true)}
          className="opacity-75 hover:opacity-100 -mt-1 -mr-1 px-1"
          aria-label="Dismiss banner"
        />
      </div>
      <h3 className="font-medium text-sm text-foreground">Introducing unified logs</h3>
      <div className="flex justify-start items-start gap-x-2">
        {isDefaultOptIn ? (
          <Button
            icon={<CircleHelpIcon />}
            onClick={() => selectFeaturePreview('supabase-ui-preview-unified-logs')}
          >
            More information
          </Button>
        ) : (
          <>
            <Button onClick={onEnable}>Enable preview</Button>
            <ButtonTooltip
              className="px-1.5"
              icon={<CircleHelpIcon />}
              onClick={() => selectFeaturePreview('supabase-ui-preview-unified-logs')}
              tooltip={{ content: { side: 'bottom', text: 'More information' } }}
            />
          </>
        )}
      </div>
    </div>
  )
}
