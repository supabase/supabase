'use client'

import { createContext, useCallback, useContext } from 'react'

/**
 * Where dialogs, sheets and side panels render, when the app lives in only part of the window,
 * like beside a chat panel. Without a provider they render into the whole page, as before.
 */
const ModalContainerContext = createContext<HTMLElement | null>(null)

export const ModalContainerProvider = ModalContainerContext.Provider

export const useModalContainer = () => useContext(ModalContainerContext)

/*
 * ui-sdk popups (menus, popovers, selects) sit on the browser's top layer, outside Radix's own
 * stack of layers. So a press outside an open popup, or Escape, would close both the popup and
 * the dialog or panel under it. Whether a popup was open is noted as the press or key starts,
 * before the popup closes itself, so the dialog can leave that press or key to the popup.
 */
let wasPopupOpenAtPress = false
let wasPopupOpenAtEscape = false

const isPopupOpen = () => {
  try {
    return document.querySelector(':popover-open') !== null
  } catch {
    return false
  }
}

if (typeof window !== 'undefined') {
  window.addEventListener(
    'pointerdown',
    () => {
      wasPopupOpenAtPress = isPopupOpen()
    },
    true
  )
  window.addEventListener(
    'keydown',
    (event) => {
      if (event.key === 'Escape') wasPopupOpenAtEscape = isPopupOpen()
    },
    true
  )
}

type DismissEvent = { target: EventTarget | null; type?: string; preventDefault: () => void }

/**
 * Pass to `onInteractOutside`, after the caller's own handler. It keeps the modal open for a press
 * or focus outside it that only closes an open popup, and, with a container, for one outside the
 * container, like in the chat beside the app.
 */
export function useIgnoreOutsideContainer() {
  const container = useModalContainer()
  return useCallback(
    (event: DismissEvent) => {
      const isPress = event.type !== 'dismissableLayer.focusOutside'
      if (isPress && wasPopupOpenAtPress) {
        event.preventDefault()
        return
      }
      if (container && event.target instanceof Node && !container.contains(event.target)) {
        event.preventDefault()
      }
    },
    [container]
  )
}

/** Pass to `onEscapeKeyDown`, after the caller's own handler: Escape closes an open popup first. */
export function ignoreEscapeForOpenPopup(event: { preventDefault: () => void }) {
  if (wasPopupOpenAtEscape) event.preventDefault()
}
