import { HotkeyManager } from '@tanstack/react-hotkeys'
import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { GlobalShortcuts } from './GlobalShortcuts'
import { getAppHotkeyRegistration } from '@/tests/lib/hotkeys'

const { mockSetCommandMenuOpen } = vi.hoisted(() => ({
  mockSetCommandMenuOpen: vi.fn(),
}))

vi.mock('ui-patterns/CommandMenu', () => ({
  useSetCommandMenuOpen: () => mockSetCommandMenuOpen,
}))

vi.mock('./ShortcutsReferenceSheet', () => ({
  ShortcutsReferenceSheet: ({ open }: { open: boolean }) => (
    <div data-testid="shortcuts-reference-sheet" data-open={open} />
  ),
}))

afterEach(() => {
  HotkeyManager.resetInstance()
})

describe('GlobalShortcuts', () => {
  it('registers the shortcuts reference hotkey for the command palette', () => {
    render(<GlobalShortcuts />)

    const registration = getAppHotkeyRegistration('shortcuts.open-reference')
    expect(registration?.status).toBe('active')
    expect(registration?.options.meta?.commandMenu).toBe(true)
  })

  it('closes the command palette and opens the shortcuts reference sheet', () => {
    render(<GlobalShortcuts />)

    act(() => {
      getAppHotkeyRegistration('shortcuts.open-reference')?.trigger()
    })

    expect(mockSetCommandMenuOpen).toHaveBeenCalledWith(false)
    expect(screen.getByTestId('shortcuts-reference-sheet')).toHaveAttribute('data-open', 'true')
  })

  // The hotkey is `?`, the symbol Shift types, so the press reports Shift too.
  it('opens the shortcuts reference sheet when Shift+/ types ?', () => {
    render(<GlobalShortcuts />)

    fireEvent.keyDown(document, { key: '?', code: 'Slash', shiftKey: true })

    expect(screen.getByTestId('shortcuts-reference-sheet')).toHaveAttribute('data-open', 'true')
  })
})
