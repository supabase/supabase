// @vitest-environment jsdom
import {
  defineAppHotkeys,
  getHotkeyManager,
  HotkeyManager,
  HotkeysProvider,
  useHotkey,
  type CustomHotkeys,
} from '@tanstack/react-hotkeys'
import { renderHook } from '@testing-library/react'
import type { ReactNode } from 'react'
import { afterEach, describe, expect, it } from 'vitest'

import { eventMatchesAnyShortcut } from './matchEvent'

const hotkeys = defineAppHotkeys({
  'table.shift-x': { hotkey: 'Shift+X', meta: { name: 'Toggle row' } },
  'table.arrow-down': { hotkey: 'ArrowDown', meta: { name: 'Start navigation' } },
  'table.chord': { hotkey: ['G', 'T'], meta: { name: 'Chord' } },
  'other.shift-k': { hotkey: 'Shift+K', meta: { name: 'Elsewhere' } },
})
const tableHotkeys = {
  'table.shift-x': {},
  'table.arrow-down': {},
  'table.chord': {},
}

const key = (init: KeyboardEventInit) => new KeyboardEvent('keydown', init)
const shiftX = key({ key: 'X', code: 'KeyX', shiftKey: true })
const shiftK = key({ key: 'K', code: 'KeyK', shiftKey: true })
const arrowDown = key({ key: 'ArrowDown', code: 'ArrowDown' })
const g = key({ key: 'g', code: 'KeyG' })

const wrapper = (customHotkeys: CustomHotkeys<typeof hotkeys> = {}) =>
  function Wrapper({ children }: { children: ReactNode }) {
    return (
      <HotkeysProvider appHotkeys={hotkeys} customHotkeys={customHotkeys}>
        {children}
      </HotkeysProvider>
    )
  }

afterEach(() => {
  HotkeyManager.resetInstance()
})

describe('eventMatchesAnyShortcut', () => {
  it('returns false when nothing is registered', () => {
    expect(eventMatchesAnyShortcut(shiftX, tableHotkeys)).toBe(false)
  })

  it('matches a registered, enabled shortcut in the set', () => {
    renderHook(() => useHotkey(hotkeys['table.shift-x'], () => {}), { wrapper: wrapper() })
    expect(eventMatchesAnyShortcut(shiftX, tableHotkeys)).toBe(true)
    expect(eventMatchesAnyShortcut(arrowDown, tableHotkeys)).toBe(false)
  })

  it('ignores a disabled shortcut', () => {
    renderHook(() => useHotkey(hotkeys['table.arrow-down'], () => {}, { enabled: false }), {
      wrapper: wrapper(),
    })
    expect(eventMatchesAnyShortcut(arrowDown, tableHotkeys)).toBe(false)
  })

  it('ignores a shortcut outside the set', () => {
    renderHook(() => useHotkey(hotkeys['other.shift-k'], () => {}), { wrapper: wrapper() })
    expect(eventMatchesAnyShortcut(shiftK, tableHotkeys)).toBe(false)
  })

  it('matches any step of a sequence', () => {
    renderHook(() => useHotkey(hotkeys['table.chord'], () => {}), { wrapper: wrapper() })
    expect(eventMatchesAnyShortcut(g, tableHotkeys)).toBe(true)
  })

  it("follows the user's custom binding", () => {
    renderHook(() => useHotkey(hotkeys['table.shift-x'], () => {}), {
      wrapper: wrapper({ 'table.shift-x': 'Shift+K' }),
    })
    expect(eventMatchesAnyShortcut(shiftX, tableHotkeys)).toBe(false)
    expect(eventMatchesAnyShortcut(shiftK, tableHotkeys)).toBe(true)
    expect(getHotkeyManager().getRegistrationCount()).toBe(1)
  })
})
