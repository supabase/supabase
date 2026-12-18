import type { KeyboardEvent as ReactKeyboardEvent } from 'react'
import { describe, expect, it } from 'vitest'

import { isImeComposing } from './isImeComposing'

const keydown = (init: KeyboardEventInit & { keyCode?: number }) => {
  const event = new KeyboardEvent('keydown', init)
  if (init.keyCode !== undefined) {
    Object.defineProperty(event, 'keyCode', { value: init.keyCode })
  }
  return event
}

const asReactEvent = (nativeEvent: KeyboardEvent) =>
  ({ key: nativeEvent.key, nativeEvent }) as unknown as ReactKeyboardEvent

describe('isImeComposing', () => {
  it('is true for the Enter that confirms a composition (Chromium, Firefox)', () => {
    const event = keydown({ key: 'Enter', isComposing: true, keyCode: 229 })
    expect(isImeComposing(event)).toBe(true)
    expect(isImeComposing(asReactEvent(event))).toBe(true)
  })

  it('is true when only keyCode 229 marks the composition (Safari)', () => {
    const event = keydown({ key: 'Enter', isComposing: false, keyCode: 229 })
    expect(isImeComposing(event)).toBe(true)
    expect(isImeComposing(asReactEvent(event))).toBe(true)
  })

  it('is true for the Escape that cancels a composition', () => {
    expect(isImeComposing(keydown({ key: 'Escape', isComposing: true, keyCode: 229 }))).toBe(true)
  })

  it('is false for a plain Enter or Escape', () => {
    const enter = keydown({ key: 'Enter', keyCode: 13 })
    expect(isImeComposing(enter)).toBe(false)
    expect(isImeComposing(asReactEvent(enter))).toBe(false)
    expect(isImeComposing(keydown({ key: 'Escape', keyCode: 27 }))).toBe(false)
  })
})
