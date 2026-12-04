import type { KeyboardEvent } from 'react'

type ClearableInputElement = HTMLInputElement | HTMLTextAreaElement

/**
 * Staged-Escape handler for search/filter inputs:
 *   - Escape while the input has a value → clear the value (keeps focus)
 *   - Escape while the input is empty → blur the input, or, inside an open menu or popover,
 *     let the popup close
 *
 * Otherwise stops propagation on Escape so clearing the search doesn't also close a dialog or
 * popover the input sits in.
 *
 * @example
 * <Input
 *   value={query}
 *   onChange={(e) => setQuery(e.target.value)}
 *   onKeyDown={onSearchInputEscape(query, setQuery)}
 * />
 */
export const onSearchInputEscape =
  <T extends ClearableInputElement>(value: string, onClear: (next: string) => void) =>
  (event: KeyboardEvent<T>) => {
    if (event.key !== 'Escape') return
    if (value.length > 0) {
      event.stopPropagation()
      onClear('')
      return
    }
    // In an open menu or popover, Escape on an empty search closes it, which needs the key to reach
    // the popup's own handler.
    if (isInOpenPopup(event.currentTarget)) return
    event.stopPropagation()
    event.currentTarget.blur()
  }

const isInOpenPopup = (element: Element) => {
  try {
    return element.closest(':popover-open') !== null
  } catch {
    return false
  }
}
