import { describe, expect, it } from 'vitest'

import { parseStoredCustomHotkeys } from './customHotkeys'

describe('parseStoredCustomHotkeys', () => {
  it('turns the old disabled map into unbound hotkeys', () => {
    expect(parseStoredCustomHotkeys({ 'ai-assistant.toggle': true })).toEqual({
      'ai-assistant.toggle': null,
    })
  })

  it('keeps rebound hotkeys', () => {
    expect(
      parseStoredCustomHotkeys({ 'ai-assistant.toggle': 'Mod+J', 'nav.home': ['G', 'O'] })
    ).toEqual({ 'ai-assistant.toggle': 'Mod+J', 'nav.home': ['G', 'O'] })
  })

  it('drops unknown ids and malformed data', () => {
    expect(parseStoredCustomHotkeys({ 'removed.shortcut': true })).toEqual({})
    expect(parseStoredCustomHotkeys('not an object')).toEqual({})
    expect(parseStoredCustomHotkeys({ 'nav.home': 42 })).toEqual({})
  })

  it('drops saved hotkeys that are not valid', () => {
    expect(
      parseStoredCustomHotkeys({
        'ai-assistant.toggle': 'Mod+',
        'nav.home': ['G', ''],
        'nav.sql-editor': ['G', 'Q'],
      })
    ).toEqual({ 'nav.sql-editor': ['G', 'Q'] })
  })
})
