import { createMatchingImage } from './zoomSource'

export interface Zoom {
  image: HTMLImageElement
  clone: HTMLImageElement
  overlay: HTMLDivElement
  settleTimer?: number
}

const EASING = 'cubic-bezier(0.24, 0.25, 0.05, 1)'
// the page header must use z-40 or higher. an open zoom is above it, a closing zoom is below it
const Z_INDEX_OPEN = 61
const Z_INDEX_CLOSING = 39

export const getZoomDuration = (): number =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 300

export const createZoom = (image: HTMLImageElement, rect: DOMRect): Zoom => {
  const duration = getZoomDuration()
  const overlay = document.createElement('div')
  Object.assign(overlay.style, {
    position: 'fixed',
    inset: '0',
    background: 'var(--background)',
    opacity: '0',
    cursor: 'zoom-out',
    transition: `opacity ${duration}ms ${EASING}`,
  })

  const clone = createMatchingImage(image)
  clone.src = image.currentSrc || image.src
  clone.alt = ''
  clone.setAttribute('aria-hidden', 'true')
  const { borderRadius, objectFit } = window.getComputedStyle(image)
  Object.assign(clone.style, {
    // use page coordinates, so the clone moves with the page during close
    position: 'absolute',
    top: '0',
    left: '0',
    margin: '0',
    width: `${rect.width}px`,
    height: `${rect.height}px`,
    maxWidth: 'none',
    borderRadius: `max(0px, ${borderRadius} - ${image.clientLeft}px)`,
    objectFit,
    // the overlay gets the clicks and closes the zoom
    pointerEvents: 'none',
    transition: `transform ${duration}ms ${EASING}`,
  })

  document.body.append(overlay, clone)
  // measure the containing block origin, so a positioned or offset body does not move the clone
  const origin = clone.getBoundingClientRect()
  clone.style.top = `${rect.top - origin.top}px`
  clone.style.left = `${rect.left - origin.left}px`
  image.style.opacity = '0'
  // read the layout to apply the start state. then the first transform and opacity changes animate
  clone.getBoundingClientRect()
  return { image, clone, overlay }
}

export const expandZoom = ({ image, clone, overlay }: Zoom, transform: string): void => {
  clone.style.zIndex = `${Z_INDEX_OPEN}`
  clone.style.transform = transform
  overlay.style.zIndex = `${Z_INDEX_OPEN - 1}`
  overlay.style.opacity = '1'
  overlay.style.pointerEvents = 'auto'
  image.setAttribute('aria-expanded', 'true')
}

export const collapseZoom = ({ image, clone, overlay }: Zoom): void => {
  // move below the header immediately, so the stack order does not change during the transition
  clone.style.zIndex = `${Z_INDEX_CLOSING}`
  clone.style.transform = ''
  overlay.style.zIndex = `${Z_INDEX_CLOSING - 1}`
  overlay.style.opacity = '0'
  overlay.style.pointerEvents = 'none'
  image.setAttribute('aria-expanded', 'false')
}

export const removeZoom = ({ image, clone, overlay }: Zoom): void => {
  clone.remove()
  overlay.remove()
  image.style.opacity = ''
}

// the clone changes file only after the decode, so the picture does not go blank
export const sharpenZoom = ({ image, clone }: Zoom, url: string): void => {
  const file = createMatchingImage(image)
  file.src = url
  file.decode().then(
    () => {
      clone.src = url
    },
    // a file that does not load leaves the first file in the clone
    () => {}
  )
}
