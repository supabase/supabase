import { useEffect, useState, type CSSProperties, type ReactNode } from 'react'
import { createPortal } from 'react-dom'

import { DESIGN_OVERRIDES_STYLE_ID } from './DesignTab.constants'

const FRAME_SRC_DOC =
  '<!DOCTYPE html><html><head></head><body style="margin:0;height:100vh;overflow:hidden"></body></html>'
const MIRRORED_ROOT_ATTRIBUTES = ['class', 'data-theme', 'style']
const COPIED_STYLE_ATTRIBUTE = 'data-isolated-frame-style'

function isAppStylesheet(node: Element) {
  if (node.id === DESIGN_OVERRIDES_STYLE_ID) return false
  return (
    node instanceof HTMLStyleElement ||
    (node instanceof HTMLLinkElement && node.rel === 'stylesheet')
  )
}

function syncStyles(frameDocument: Document) {
  frameDocument.head
    .querySelectorAll(`[${COPIED_STYLE_ATTRIBUTE}]`)
    .forEach((node) => node.remove())
  document.head.querySelectorAll('style, link[rel="stylesheet"]').forEach((node) => {
    if (!isAppStylesheet(node)) return
    const copy = node.cloneNode(true)
    if (!(copy instanceof Element)) return
    copy.setAttribute(COPIED_STYLE_ATTRIBUTE, '')
    frameDocument.head.appendChild(copy)
  })
}

function syncRootAttributes(frameDocument: Document) {
  for (const name of MIRRORED_ROOT_ATTRIBUTES) {
    const value = document.documentElement.getAttribute(name)
    if (value === null) frameDocument.documentElement.removeAttribute(name)
    else frameDocument.documentElement.setAttribute(name, value)
  }
}

/**
 * Renders children into a same-origin iframe that carries the app's stylesheets and
 * theme but not the design overrides. That keeps the design panel readable whatever the
 * overrides do (zero contrast, a 10px root font), and keeps its pointer and focus
 * events out of the app, so using it doesn't dismiss open Studio dialogs.
 */
export const IsolatedFrame = ({
  title,
  style,
  children,
}: {
  title: string
  style: CSSProperties
  children: ReactNode
}) => {
  const [frame, setFrame] = useState<HTMLIFrameElement | null>(null)
  const [frameBody, setFrameBody] = useState<HTMLElement | null>(null)

  useEffect(() => {
    const frameDocument = frame?.contentDocument
    if (!frameDocument || !frameBody) return

    syncStyles(frameDocument)
    syncRootAttributes(frameDocument)

    // Vite injects and rewrites <style> tags during development; mirror those too,
    // but skip the override stylesheet, which changes on every slider tick.
    const headObserver = new MutationObserver((records) => {
      const isOverrideOnly = records.every((record) => {
        const target =
          record.target instanceof Element ? record.target : record.target.parentElement
        if (target?.id === DESIGN_OVERRIDES_STYLE_ID) return true
        const changed = [...record.addedNodes, ...record.removedNodes]
        return (
          changed.length > 0 &&
          changed.every((node) => node instanceof Element && node.id === DESIGN_OVERRIDES_STYLE_ID)
        )
      })
      if (!isOverrideOnly) syncStyles(frameDocument)
    })
    headObserver.observe(document.head, { childList: true, subtree: true, characterData: true })

    const rootObserver = new MutationObserver(() => syncRootAttributes(frameDocument))
    rootObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: MIRRORED_ROOT_ATTRIBUTES,
    })

    return () => {
      headObserver.disconnect()
      rootObserver.disconnect()
    }
  }, [frame, frameBody])

  return (
    <>
      <iframe
        ref={setFrame}
        title={title}
        srcDoc={FRAME_SRC_DOC}
        style={{ border: 0, display: 'block', ...style }}
        onLoad={(event) => setFrameBody(event.currentTarget.contentDocument?.body ?? null)}
      />
      {frameBody && createPortal(children, frameBody)}
    </>
  )
}
