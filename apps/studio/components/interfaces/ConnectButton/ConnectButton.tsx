import { PlugIcon } from 'lucide-react'
import { ComponentProps } from 'react'
import { Button, cn } from 'ui'

import { ButtonTooltip } from '@/components/ui/ButtonTooltip'
import { ShortcutTooltip } from '@/components/ui/ShortcutTooltip'
import { createQueryHooks } from '@/hooks/misc/createQueryHooks'
import { useSelectedProjectQuery } from '@/hooks/misc/useSelectedProject'
import { PROJECT_STATUS } from '@/lib/constants'
import { useTrack } from '@/lib/telemetry/track'
import { useAppStateSnapshot } from '@/state/app-state'
import { SHORTCUT_IDS } from '@/state/shortcuts/registry'

const { useQueryState } = createQueryHooks()

interface ConnectButtonProps {
  buttonVariant?: ComponentProps<typeof Button>['variant']
  className?: string
  iconOnly?: boolean
}

export const ConnectButton = ({
  buttonVariant = 'default',
  className,
  iconOnly = false,
}: ConnectButtonProps) => {
  const { data: selectedProject } = useSelectedProjectQuery()
  const { setConnectSheetSource } = useAppStateSnapshot()
  const isActiveHealthy = selectedProject?.status === PROJECT_STATUS.ACTIVE_HEALTHY
  const track = useTrack()

  const [showConnect, setShowConnect] = useQueryState('showConnect')

  const handleConnect = () => {
    track('header_connect_button_clicked')
    setConnectSheetSource('header_button')
    void setShowConnect(true)
  }

  if (isActiveHealthy) {
    return (
      <ShortcutTooltip
        shortcutId={SHORTCUT_IDS.CONNECT_OPEN_SHEET}
        side="bottom"
        open={showConnect === true ? false : undefined}
      >
        <Button
          variant={buttonVariant}
          aria-label="Connect"
          className={cn('rounded-full', className)}
          icon={<PlugIcon className="rotate-90" />}
          onClick={handleConnect}
        >
          {!iconOnly && <span>Connect</span>}
        </Button>
      </ShortcutTooltip>
    )
  }

  return (
    <ButtonTooltip
      variant={buttonVariant}
      disabled
      className={cn('rounded-full', className)}
      icon={<PlugIcon className="rotate-90" />}
      tooltip={{
        content: {
          side: 'bottom',
          text: 'Project is currently not active and cannot be connected',
        },
      }}
    >
      <span className={cn({ 'sr-only': iconOnly })}>Connect</span>
    </ButtonTooltip>
  )
}
