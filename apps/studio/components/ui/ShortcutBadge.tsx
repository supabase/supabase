import { resolvePlatformHotkey, useAppHotkeys, type AppHotkeyId } from '@tanstack/react-hotkeys'
import { Fragment } from 'react'
import { cn, KeyboardShortcut } from 'ui'

import { hotkeyToKeys } from '@/state/shortcuts/formatShortcut'

interface ShortcutBadgeProps {
  shortcutId: AppHotkeyId
  className?: string
  /** `'inline'` (default) is flat text; `'pill'` is a boxed badge. */
  variant?: 'inline' | 'pill'
  /** Show the declared keys instead of the user's, such as on the settings page. */
  showDefault?: boolean
}

/**
 * Inline display of the keybind for a registered shortcut. Useful inside
 * menu items, buttons, or rows where the label already exists elsewhere and
 * you just want to surface the keybind itself (no tooltip / hover).
 *
 * For multi-step sequences (e.g. `['G', 'T']`), each step is separated by the
 * word "then".
 *
 * @example
 * <DropdownMenuItem>
 *   <p>Copy as CSV</p>
 *   <ShortcutBadge shortcutId="results.copy-csv" className="ml-auto" />
 * </DropdownMenuItem>
 */
export const ShortcutBadge = ({
  shortcutId,
  className,
  variant = 'inline',
  showDefault = false,
}: ShortcutBadgeProps) => {
  // The effective hotkey, so a user's custom binding shows here.
  const appHotkey = useAppHotkeys()[shortcutId]
  const hotkey = resolvePlatformHotkey(showDefault ? appHotkey.defaultHotkey : appHotkey.hotkey)
  if (!hotkey) return null
  const sequence = typeof hotkey === 'string' ? [hotkey] : hotkey

  return (
    <span className={cn('flex items-center gap-1', className)}>
      {sequence.map((step, i) => (
        <Fragment key={i}>
          {i > 0 && <span className="text-foreground-lighter text-[11px]">then</span>}
          <KeyboardShortcut keys={hotkeyToKeys(step)} variant={variant} />
        </Fragment>
      ))}
    </span>
  )
}
