import { useHotkey } from '@tanstack/react-hotkeys'
import { useSetCommandMenuOpen } from 'ui-patterns/CommandMenu'

import { useOpenConnectSheet } from './useOpenConnectSheet'
import { useSelectedProjectQuery } from '@/hooks/misc/useSelectedProject'
import { PROJECT_STATUS } from '@/lib/constants'
import { useAppStateSnapshot } from '@/state/app-state'
import { appHotkeys } from '@/state/shortcuts/appHotkeys'

export function useConnectSheetShortcut() {
  const setCommandMenuOpen = useSetCommandMenuOpen()
  const { data: selectedProject } = useSelectedProjectQuery()
  const { setConnectSheetSource } = useAppStateSnapshot()
  const openConnectSheet = useOpenConnectSheet()
  const enabled = selectedProject?.status === PROJECT_STATUS.ACTIVE_HEALTHY

  useHotkey(
    appHotkeys['connect.open-sheet'],
    () => {
      setConnectSheetSource('keyboard_shortcut')
      setCommandMenuOpen(false)
      openConnectSheet()
    },
    { enabled }
  )
}
