import type { KeyboardEvent as ReactKeyboardEvent } from 'react'

/**
 * Whether a keydown belongs to an IME composition (Japanese, Chinese or Korean input).
 *
 * The Enter that confirms a conversion and the Escape that cancels one are meant for the
 * IME, so handlers that submit, save or cancel on those keys should ignore them.
 * Safari fires the confirming keydown with `isComposing === false` but `keyCode === 229`,
 * so both are checked.
 */
export function isImeComposing(event: ReactKeyboardEvent | KeyboardEvent): boolean {
  const nativeEvent = 'nativeEvent' in event ? event.nativeEvent : event
  return nativeEvent.isComposing || nativeEvent.keyCode === 229
}
