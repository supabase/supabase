import { ICommand } from 'ui-patterns/CommandMenu'

/**
 * Orderer for the Cmd+K "Shortcuts" section. Keeps the "Show all keyboard
 * shortcuts" entry pinned to the bottom; everything else is order-stable.
 */
export const orderShortcutCommands = (
  commands: ICommand[],
  commandsToInsert: ICommand[]
): ICommand[] => {
  const mergedCommands = [...commands, ...commandsToInsert]

  return mergedCommands.sort((a, b) => {
    if (a.id === 'shortcuts.open-reference') return 1
    if (b.id === 'shortcuts.open-reference') return -1
    return 0
  })
}
