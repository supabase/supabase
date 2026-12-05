import { useHotkey, type AppHotkeyId, type UseHotkeyOptions } from '@tanstack/react-hotkeys'
import type { ReactNode } from 'react'
import { TooltipContentProps } from 'ui'

import { ShortcutTooltip } from './ShortcutTooltip'
import { appHotkeys } from '@/state/shortcuts/appHotkeys'

interface ShortcutProps<T extends AppHotkeyId> {
  /** App hotkey id — drives both the hotkey binding and the tooltip. */
  id: T
  /** Fires on the hotkey. Usually the same handler wired to the child's `onClick`. */
  onTrigger: () => void
  /** Element to bind the shortcut to and wrap in the tooltip. */
  children: ReactNode
  /**
   * `useHotkey` options for this registration, such as `enabled`. Only the
   * options every hotkey kind shares, since the id is generic here.
   */
  options?: UseHotkeyOptions
  side?: TooltipContentProps['side']
  align?: TooltipContentProps['align']
  sideOffset?: number
  delayDuration?: number
  /**
   * A name for this page, such as "Search tables" for a shared search
   * shortcut. Shown in the tooltip, and as the registration's `meta.name` in
   * the command menu and the reference sheet.
   */
  label?: string
  /**
   * Controlled open state for the tooltip. Pass `false` to force the tooltip
   * closed (e.g. while a popover or dialog opened by the wrapped element is
   * visible). Leave `undefined` for default uncontrolled behavior.
   */
  tooltipOpen?: boolean
}

/**
 * Register an app hotkey with `useHotkey` and show its keybind on hover,
 * Linear-style. Single source of truth: one `id` drives both the hotkey
 * listener and the tooltip, so they can't drift.
 *
 * The wrapped child stays fully interactive — Radix `asChild` passes clicks,
 * focus, and refs through untouched.
 *
 * @example
 * <Shortcut id="results.copy-markdown" onTrigger={handleCopy}>
 *   <Button onClick={handleCopy}>Copy</Button>
 * </Shortcut>
 *
 * @example
 * // Gate the hotkey on local state; tooltip still renders:
 * <Shortcut
 *   id="action-bar.save"
 *   onTrigger={handleSave}
 *   options={{ enabled: hasUnsavedChanges }}
 * >
 *   <Button onClick={handleSave} disabled={!hasUnsavedChanges}>Save</Button>
 * </Shortcut>
 */
export const Shortcut = <T extends AppHotkeyId>({
  id,
  onTrigger,
  children,
  options,
  side,
  align,
  sideOffset,
  delayDuration,
  label,
  tooltipOpen,
}: ShortcutProps<T>) => {
  useHotkey(
    appHotkeys[id],
    onTrigger,
    label === undefined ? options : { ...options, meta: { ...options?.meta, name: label } }
  )

  return (
    <ShortcutTooltip
      shortcutId={id}
      side={side}
      align={align}
      sideOffset={sideOffset}
      delayDuration={delayDuration}
      label={label}
      open={tooltipOpen}
    >
      {children}
    </ShortcutTooltip>
  )
}
