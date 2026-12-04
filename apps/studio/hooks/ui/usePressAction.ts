import { useMemo, useRef, type MouseEvent, type PointerEvent } from 'react'

/**
 * Runs a button's action as the mouse button goes down rather than when it's released, so motion
 * it starts, like a panel opening, begins on the press. Keyboard, touch and pen presses still run
 * it on click, and the click that follows a mouse press doesn't run it twice.
 */
export function usePressAction(action: () => void) {
  const actionRef = useRef(action)
  actionRef.current = action
  const hasRunOnPressRef = useRef(false)

  return useMemo(
    () => ({
      onPointerDown: (event: PointerEvent<HTMLElement>) => {
        if (event.pointerType !== 'mouse' || event.button !== 0) return
        hasRunOnPressRef.current = true
        actionRef.current()
      },
      onClick: (_event: MouseEvent<HTMLElement>) => {
        if (hasRunOnPressRef.current) {
          hasRunOnPressRef.current = false
          return
        }
        actionRef.current()
      },
    }),
    []
  )
}
