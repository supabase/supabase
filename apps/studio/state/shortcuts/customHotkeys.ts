import { validateHotkey, type CustomHotkeys, type Hotkey } from '@tanstack/react-hotkeys'
import { z } from 'zod'

import { appHotkeys } from './appHotkeys'

const hotkeySchema = z.custom<Hotkey>(
  (value) =>
    (typeof value === 'string' ||
      (Array.isArray(value) && value.every((step) => typeof step === 'string'))) &&
    validateHotkey(value).valid
)

const storedHotkeySchema = z.union([hotkeySchema, z.null(), z.literal(true)])

const storedCustomHotkeysSchema = z.record(z.string(), z.unknown())

/**
 * Reads the custom hotkeys saved in localStorage. Older Studio versions saved
 * `{ [id]: true }` for a shortcut the user turned off; that becomes `null`,
 * which unbinds it. Unknown ids, malformed entries, and hotkeys that aren't
 * valid are dropped.
 */
export function parseStoredCustomHotkeys(value: unknown): CustomHotkeys {
  const parsed = storedCustomHotkeysSchema.safeParse(value)
  if (!parsed.success) return {}

  const custom: CustomHotkeys = {}
  for (const [id, stored] of Object.entries(parsed.data)) {
    const hotkey = storedHotkeySchema.safeParse(stored)
    if (!isAppHotkeyId(id) || !hotkey.success) continue
    custom[id] = hotkey.data === true ? null : hotkey.data
  }
  return custom
}

function isAppHotkeyId(id: string): id is keyof typeof appHotkeys {
  return id in appHotkeys
}
