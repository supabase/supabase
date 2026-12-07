import { useHotkey } from '@tanstack/react-hotkeys'
import { parseAsBoolean, useQueryState } from 'nuqs'
import { useSetCommandMenuOpen } from 'ui-patterns/CommandMenu'

import { useSelectedProjectQuery } from '@/hooks/misc/useSelectedProject'
import { PROJECT_STATUS } from '@/lib/constants'
import { useAppStateSnapshot } from '@/state/app-state'
import { appHotkeys } from '@/state/shortcuts/appHotkeys'

export function useConnectSheetShortcut() {
  const setCommandMenuOpen = useSetCommandMenuOpen()
  const { data: selectedProject } = useSelectedProjectQuery()
  const { setConnectSheetSource } = useAppStateSnapshot()
  const [, setShowConnect] = useQueryState('showConnect', parseAsBoolean.withDefault(false))
  const enabled = selectedProject?.status === PROJECT_STATUS.ACTIVE_HEALTHY

  useHotkey(
    appHotkeys['connect.open-sheet'],
    () => {
      setConnectSheetSource('keyboard_shortcut')
      setCommandMenuOpen(false)
      setShowConnect(true)
    },
    { enabled }
  )
}
