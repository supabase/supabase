import { HotkeyManager, useHotkey } from '@tanstack/react-hotkeys'
import { act } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { ShortcutCommands } from './ShortcutCommands'
import { appHotkeys } from '@/state/shortcuts/appHotkeys'
import { customRender } from '@/tests/lib/custom-render'

type RegisteredCommand = { id: string; name: string; action: () => void }

const { registeredCommands, setCommandMenuOpen } = vi.hoisted(() => ({
  registeredCommands: { current: [] as RegisteredCommand[] },
  setCommandMenuOpen: vi.fn(),
}))

vi.mock('ui-patterns/CommandMenu', async (importOriginal) => ({
  ...(await importOriginal<typeof import('ui-patterns/CommandMenu')>()),
  useRegisterCommands: (_section: unknown, commands: RegisteredCommand[]) => {
    registeredCommands.current = commands
  },
  useSetCommandMenuOpen: () => setCommandMenuOpen,
}))

function FocusSearch({ onFocus }: { onFocus: () => void }) {
  useHotkey(appHotkeys['list-page.focus-search'], onFocus, { meta: { name: 'Search tables' } })
  return null
}

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
  HotkeyManager.resetInstance()
  registeredCommands.current = []
  setCommandMenuOpen.mockClear()
})

describe('ShortcutCommands', () => {
  it('lists a registered shortcut under its page name', () => {
    customRender(
      <>
        <FocusSearch onFocus={vi.fn()} />
        <ShortcutCommands />
      </>
    )
    expect(registeredCommands.current.map((command) => command.name)).toContain('Search tables')
  })

  // The command menu traps focus while it is open, so a shortcut that focuses
  // a field, such as a list search, must run once the menu has closed.
  it('closes the menu before running the picked shortcut', () => {
    const onFocus = vi.fn()
    customRender(
      <>
        <FocusSearch onFocus={onFocus} />
        <ShortcutCommands />
      </>
    )
    const command = registeredCommands.current.find(({ name }) => name === 'Search tables')

    act(() => command!.action())
    expect(setCommandMenuOpen).toHaveBeenCalledWith(false)
    expect(onFocus).not.toHaveBeenCalled()

    act(() => vi.runAllTimers())
    expect(onFocus).toHaveBeenCalledTimes(1)
  })
})
