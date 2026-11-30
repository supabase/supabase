import { useHotkeyRegistrations, type HotkeyRegistrationView } from '@tanstack/react-hotkeys'
import { useRegisterCommands, useSetCommandMenuOpen } from 'ui-patterns/CommandMenu'

import { COMMAND_MENU_SECTIONS } from '@/components/interfaces/App/CommandMenu/CommandMenu.utils'
import { ShortcutPills } from '@/components/ui/ShortcutTooltip'
import { orderShortcutCommands } from '@/state/shortcuts/utils'

/**
 * One registration per shortcut that opts into the command menu with
 * `meta.commandMenu`: in its app hotkey declaration, or in `meta` on a plain
 * hotkey. An app hotkey registered by several components appears once.
 */
const getCommandId = (registration: HotkeyRegistrationView) =>
  registration.options.appHotkeyId ?? registration.id

export function getCommandMenuRegistrations(
  registrations: ReadonlyArray<HotkeyRegistrationView>
): HotkeyRegistrationView[] {
  const seen = new Set<string>()
  return registrations.filter((registration) => {
    const id = getCommandId(registration)
    const { meta } = registration.options
    if (!meta?.commandMenu || !meta.name || registration.status === 'disabled') return false
    if (seen.has(id)) return false
    seen.add(id)
    return true
  })
}

/** The command's badge: the shortcut's keys. */
const shortcutBadge = (hotkey: HotkeyRegistrationView['hotkey']) =>
  function ShortcutBadge() {
    return <ShortcutPills hotkey={hotkey} />
  }

/**
 * Lists the mounted shortcuts that opt into the command menu
 * (`meta.commandMenu`) in its "Shortcuts" section. Picking one runs the
 * callback the mounted component registered.
 */
export function ShortcutCommands() {
  const setCommandMenuOpen = useSetCommandMenuOpen()
  const registrations = getCommandMenuRegistrations(useHotkeyRegistrations())

  useRegisterCommands(
    COMMAND_MENU_SECTIONS.SHORTCUTS,
    registrations.map((registration) => ({
      id: getCommandId(registration),
      name: registration.options.meta!.name!,
      action: () => {
        setCommandMenuOpen(false)
        // The open menu traps focus, so a shortcut that focuses a field, such
        // as a list search, runs on the next task, once the menu has closed.
        setTimeout(() => registration.trigger(), 0)
      },
      badge: shortcutBadge(registration.hotkey),
    })),
    {
      deps: registrations.map(
        (registration) =>
          `${registration.id}:${registration.options.meta?.name}:${String(registration.hotkey)}`
      ),
      orderCommands: orderShortcutCommands,
      sectionMeta: { priority: 1 },
    }
  )

  return null
}
