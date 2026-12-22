import { PlugIcon } from 'lucide-react'
import type { ICommand } from 'ui-patterns/CommandMenu'
import { useRegisterCommands, useSetCommandMenuOpen } from 'ui-patterns/CommandMenu'

import { COMMAND_MENU_SECTIONS } from '@/components/interfaces/App/CommandMenu/CommandMenu.utils'
import { orderCommandSectionsByPriority } from '@/components/interfaces/App/CommandMenu/ordering'
import { useOpenConnectSheet } from '@/components/interfaces/ConnectSheet/useOpenConnectSheet'
import { ShortcutBadge } from '@/components/ui/ShortcutBadge'
import { useSelectedProjectQuery } from '@/hooks/misc/useSelectedProject'
import { PROJECT_STATUS } from '@/lib/constants'
import { SHORTCUT_IDS } from '@/state/shortcuts/registry'

export function useConnectCommands() {
  const setIsOpen = useSetCommandMenuOpen()
  const { data: selectedProject } = useSelectedProjectQuery()
  const isActiveHealthy = selectedProject?.status === PROJECT_STATUS.ACTIVE_HEALTHY
  const enabled = !!selectedProject && isActiveHealthy

  const openConnectSheet = useOpenConnectSheet()

  useRegisterCommands(
    COMMAND_MENU_SECTIONS.ACTIONS,
    [
      {
        id: 'connect-to-project',
        name: 'Connect to your project',
        action: () => {
          openConnectSheet()
          setIsOpen(false)
        },
        icon: () => <PlugIcon className="rotate-90" />,
        badge: () => <ShortcutBadge shortcutId={SHORTCUT_IDS.CONNECT_OPEN_SHEET} />,
      },
      {
        id: 'connect-mcp',
        name: 'Connect via MCP',
        action: () => {
          openConnectSheet({ connectTab: 'mcp' })
          setIsOpen(false)
        },
        icon: () => <PlugIcon className="rotate-90" />,
      },
    ] as ICommand[],
    {
      enabled,
      orderSection: orderCommandSectionsByPriority,
      sectionMeta: { priority: 2 },
    }
  )
}
