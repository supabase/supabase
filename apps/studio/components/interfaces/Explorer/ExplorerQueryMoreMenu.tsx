import { type Hotkey } from '@tanstack/react-hotkeys'
import { LOCAL_STORAGE_KEYS } from 'common'
import { AlignLeftIcon, KeyboardIcon, MoreVerticalIcon } from 'lucide-react'
import { type ReactNode } from 'react'
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  KeyboardShortcut,
} from 'ui'

import { ExplorerToolbarAction } from './ExplorerToolbar'
import { CHECKBOX_ITEM_CHECK_ON_RIGHT } from '@/components/interfaces/SQLEditor/UtilityPanel/UtilityActions'
import { useLocalStorageQuery } from '@/hooks/misc/useLocalStorage'
import { hotkeyToKeys } from '@/state/shortcuts/formatShortcut'
import { SHORTCUT_DEFINITIONS, SHORTCUT_IDS } from '@/state/shortcuts/registry'

const formatHotkey: Hotkey | undefined =
  SHORTCUT_DEFINITIONS[SHORTCUT_IDS.SQL_EDITOR_FORMAT].sequence[0]
const formatKeys = formatHotkey ? hotkeyToKeys(formatHotkey) : undefined

/**
 * Editor preferences and formatting for a query that owns an Explorer tab, in the SQL
 * Editor's order. `preferences` follow Intellisense, `actions` precede Prettify SQL, and
 * `children` come last, for actions the SQL Editor doesn't have.
 */
export const ExplorerQueryMoreMenu = ({
  preferences,
  actions,
  children,
  onPrettify,
}: {
  preferences?: ReactNode
  actions?: ReactNode
  children?: ReactNode
  onPrettify: () => void
}) => {
  const [isIntellisenseEnabled, setIsIntellisenseEnabled] = useLocalStorageQuery(
    LOCAL_STORAGE_KEYS.SQL_EDITOR_INTELLISENSE,
    true
  )

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <ExplorerToolbarAction
          aria-label="More query actions"
          icon={<MoreVerticalIcon size={16} strokeWidth={2} />}
        />
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-56" align="end">
        <DropdownMenuCheckboxItem
          className={CHECKBOX_ITEM_CHECK_ON_RIGHT}
          checked={isIntellisenseEnabled}
          onCheckedChange={setIsIntellisenseEnabled}
        >
          <KeyboardIcon size={14} className="text-foreground-light" />
          Intellisense enabled
        </DropdownMenuCheckboxItem>
        {preferences}
        <DropdownMenuSeparator />
        {actions}
        <DropdownMenuItem className="justify-between" onClick={onPrettify}>
          <span className="flex items-center gap-x-2">
            <AlignLeftIcon size={14} strokeWidth={2} className="text-foreground-light" />
            Prettify SQL
          </span>
          {formatKeys && <KeyboardShortcut keys={formatKeys} />}
        </DropdownMenuItem>
        {children && (
          <>
            <DropdownMenuSeparator />
            {children}
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
