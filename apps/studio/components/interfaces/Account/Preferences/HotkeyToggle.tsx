import { useCustomHotkeys, type RegisteredAppHotkeyListItem } from '@tanstack/react-hotkeys'
import { CardContent, Switch } from 'ui'

import { ShortcutBadge } from '@/components/ui/ShortcutBadge'

interface HotkeyToggleProps {
  item: RegisteredAppHotkeyListItem
  isLast?: boolean
}

/** Turns one shortcut on or off. Off saves it as unbound in the user's custom hotkeys. */
export function HotkeyToggle({ item, isLast }: HotkeyToggleProps) {
  const { appHotkey } = item
  const { setCustomHotkey, resetCustomHotkey } = useCustomHotkeys()
  const isEnabled = appHotkey.hotkey !== null

  return (
    <CardContent className={isLast ? undefined : 'border-b'}>
      <div className="flex items-center justify-between gap-x-3">
        <label htmlFor={`id-${appHotkey.id}`} className="text-sm text-foreground">
          {appHotkey.meta?.name}
        </label>
        <div className="flex items-center gap-x-3">
          {/* The declared keys, so a turned-off shortcut still shows what it was. */}
          <ShortcutBadge shortcutId={appHotkey.id} variant="pill" showDefault />
          <Switch
            id={`id-${appHotkey.id}`}
            checked={isEnabled}
            onCheckedChange={(checked) =>
              checked ? resetCustomHotkey(appHotkey.id) : setCustomHotkey(appHotkey.id, null)
            }
          />
        </div>
      </div>
    </CardContent>
  )
}
