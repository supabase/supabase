import { SearchIcon } from 'lucide-react'
import { KeyboardShortcut } from 'ui'
import { useCommandMenuOpen, useCommandMenuTriggerClick } from 'ui-patterns/CommandMenu'

import { HEADER_ICON_BUTTON_CLASS_NAME } from './LayoutHeader.constants'
import { ButtonTooltip } from '@/components/ui/ButtonTooltip'
import { SHORTCUT_IDS } from '@/state/shortcuts/registry'
import { useIsShortcutEnabled } from '@/state/shortcuts/useIsShortcutEnabled'

export const SearchButton = () => {
  const isOpen = useCommandMenuOpen()
  const handleClick = useCommandMenuTriggerClick()
  const isShortcutEnabled = useIsShortcutEnabled(SHORTCUT_IDS.COMMAND_MENU_OPEN)

  return (
    <ButtonTooltip
      variant="outline"
      size="tiny"
      aria-haspopup="dialog"
      aria-expanded={isOpen}
      aria-controls="command-menu-dialog-content"
      className={HEADER_ICON_BUTTON_CLASS_NAME}
      onClick={handleClick}
      tooltip={{
        content: {
          className: 'p-1 pl-2.5',
          text: (
            <div className="flex items-center gap-2.5">
              <span>Search</span>
              {isShortcutEnabled && <KeyboardShortcut keys={['Meta', 'k']} />}
            </div>
          ),
        },
      }}
    >
      <SearchIcon size={16} strokeWidth={1.5} className="text-foreground-light" />
      <span className="sr-only">Search</span>
    </ButtonTooltip>
  )
}
