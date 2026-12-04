import { PlugIcon } from 'lucide-react'
import { parseAsBoolean, useQueryState } from 'nuqs'
import { SidebarMenuButton } from 'ui'

import { ICON_STROKE_WIDTH } from '@/components/interfaces/Sidebar'
import { ShortcutTooltip } from '@/components/ui/ShortcutTooltip'
import { useSelectedProjectQuery } from '@/hooks/misc/useSelectedProject'
import { PROJECT_STATUS } from '@/lib/constants'
import { useTrack } from '@/lib/telemetry/track'
import { useAppStateSnapshot } from '@/state/app-state'
import { SHORTCUT_IDS } from '@/state/shortcuts/registry'

/**
 * Opens the Connect sheet from the project sidebar, next to the branch it connects to.
 */
export const ConnectNavButton = () => {
  const track = useTrack()
  const { data: project } = useSelectedProjectQuery()
  const { setConnectSheetSource } = useAppStateSnapshot()
  const [isConnectOpen, setIsConnectOpen] = useQueryState(
    'showConnect',
    parseAsBoolean.withDefault(false)
  )

  // A project that is paused or still coming up has nothing to connect to yet.
  const isConnectable = project?.status === PROJECT_STATUS.ACTIVE_HEALTHY

  return (
    <ShortcutTooltip
      shortcutId={SHORTCUT_IDS.CONNECT_OPEN_SHEET}
      side="bottom"
      open={isConnectOpen ? false : undefined}
    >
      <SidebarMenuButton
        // The default button's surface, matching the branch button beside it.
        className="control-surface-shadows raised-control-surface w-8 shrink-0"
        aria-label="Connect"
        disabled={!isConnectable}
        onClick={() => {
          // Prototype: reuses the header button's event until the sidebar has its own.
          track('header_connect_button_clicked')
          setConnectSheetSource('header_button')
          void setIsConnectOpen(true)
        }}
      >
        {/* A smaller glyph, matching the branch button beside it. */}
        <span className="flex size-5 shrink-0 items-center justify-center">
          <PlugIcon size={16} strokeWidth={ICON_STROKE_WIDTH} className="rotate-90" />
        </span>
      </SidebarMenuButton>
    </ShortcutTooltip>
  )
}
