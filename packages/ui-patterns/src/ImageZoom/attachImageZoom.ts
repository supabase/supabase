import {
  collapseZoom,
  createZoom,
  expandZoom,
  getZoomDuration,
  removeZoom,
  sharpenZoom,
  type Zoom,
} from './zoomLayer'
import { getSharperUrl, getZoomScale } from './zoomSource'

const TAG_ATTRIBUTE = 'data-image-zoom'
// each image opts in, so an image that another component owns never becomes a zoom button
const ZOOMABLE_IMAGES = 'img[data-zoomable="true"]'

export const attachImageZoom = (): (() => void) => {
  let current: Zoom | null = null
  // keep each zoom until its clone is removed. an image that opens during close reverses its clone
  const zooms = new WeakMap<HTMLImageElement, Zoom>()

  // the observer gives each size after the layout, so a load or a resize does not force a layout
  const sizeObserver = new ResizeObserver((entries) => {
    // read all the images before the first write, so the browser computes the styles one time
    const changes = entries.flatMap(({ target, contentRect }) => {
      if (!(target instanceof HTMLImageElement)) return []
      const canZoom =
        target.naturalWidth > 0 && !target.closest('a') && getZoomScale(target, contentRect) > 1
      return canZoom === target.hasAttribute(TAG_ATTRIBUTE) ? [] : [{ image: target, canZoom }]
    })
    // an image that has no room to grow after a resize stops being a button
    for (const { image, canZoom } of changes) {
      if (canZoom) {
        image.setAttribute(TAG_ATTRIBUTE, '')
        image.setAttribute('role', 'button')
        image.setAttribute('aria-label', image.alt ? `Zoom image: ${image.alt}` : 'Zoom image')
        image.setAttribute('aria-expanded', 'false')
        image.tabIndex = 0
        image.style.cursor = 'zoom-in'
      } else {
        for (const name of [TAG_ATTRIBUTE, 'role', 'aria-label', 'aria-expanded', 'tabindex']) {
          image.removeAttribute(name)
        }
        image.style.cursor = ''
      }
    }
  })

  const open = (image: HTMLImageElement) => {
    const box = image.getBoundingClientRect()
    // the zoom moves only the picture. the frame border stays on the page
    const rect = new DOMRect(
      box.left + image.clientLeft,
      box.top + image.clientTop,
      image.clientWidth,
      image.clientHeight
    )
    const scale = getZoomScale(image, rect)
    // a resize after the tag can leave the image with no room to grow
    if (scale <= 1) return
    const zoom = zooms.get(image) ?? createZoom(image, rect)
    if (!zooms.has(image)) {
      zoom.overlay.addEventListener('click', closeAnimated)
      zooms.set(image, zoom)
    }
    window.clearTimeout(zoom.settleTimer)
    current = zoom
    const dx = window.innerWidth / 2 - (rect.left + rect.width / 2)
    const dy = window.innerHeight / 2 - (rect.top + rect.height / 2)
    expandZoom(zoom, `translate(${dx}px, ${dy}px) scale(${scale})`)
    // the page loads a file for the size in the article. the zoom gets the larger file on demand
    const sharperUrl = getSharperUrl(image, rect.width * scale * window.devicePixelRatio)
    if (sharperUrl) sharpenZoom(zoom, sharperUrl)
  }

  const close = (isInstant = false) => {
    const zoom = current
    if (!zoom) return
    current = null
    collapseZoom(zoom)
    const settle = () => {
      removeZoom(zoom)
      zooms.delete(zoom.image)
    }
    const duration = isInstant ? 0 : getZoomDuration()
    if (duration === 0) settle()
    else zoom.settleTimer = window.setTimeout(settle, duration)
  }

  const closeAnimated = () => close()
  const closeInstantly = () => close(true)

  const handleClick = (event: MouseEvent) => {
    const image = event.target
    if (!(image instanceof HTMLImageElement) || !image.hasAttribute(TAG_ATTRIBUTE)) return
    open(image)
  }

  // any key closes the zoom. this stops a shortcut such as search from opening below the overlay
  const handleKeyDown = (event: KeyboardEvent) => {
    const image = event.target
    const isToggleKey = event.key === 'Enter' || event.key === ' '
    if (current) {
      if (isToggleKey && image === current.image) event.preventDefault()
      close()
      return
    }
    if (!isToggleKey || !(image instanceof HTMLImageElement)) return
    if (!image.hasAttribute(TAG_ATTRIBUTE)) return
    event.preventDefault()
    open(image)
  }

  // a dialog that a shortcut opens takes the focus. the zoom closes, so the dialog does not open below it
  const handleFocusIn = ({ target }: FocusEvent) => {
    if (current && target !== current.image) close()
  }

  // the load event does not bubble. a capture listener gets lazy loads and replaced images
  const handleLoad = ({ target }: Event) => {
    if (!(target instanceof HTMLImageElement) || !target.matches(ZOOMABLE_IMAGES)) return
    if (target.hasAttribute(TAG_ATTRIBUTE)) return
    // observe again, because an image with a set size gets its file with no change of size
    sizeObserver.unobserve(target)
    sizeObserver.observe(target)
  }

  // a new observe reports the size again. a taller window gives room to grow with no change of size
  const handleResize = () => {
    closeInstantly()
    for (const image of document.querySelectorAll(ZOOMABLE_IMAGES)) {
      sizeObserver.unobserve(image)
      sizeObserver.observe(image)
    }
  }

  for (const image of document.querySelectorAll(ZOOMABLE_IMAGES)) sizeObserver.observe(image)
  const controller = new AbortController()
  const { signal } = controller
  document.addEventListener('click', handleClick, { signal })
  document.addEventListener('load', handleLoad, { capture: true, signal })
  document.addEventListener('keydown', handleKeyDown, { signal })
  document.addEventListener('focusin', handleFocusIn, { signal })
  // a scroll closes with the animation. other changes close immediately, because the layout moves
  window.addEventListener('scroll', closeAnimated, { passive: true, signal })
  window.addEventListener('resize', handleResize, { signal })
  window.addEventListener('popstate', closeInstantly, { signal })
  window.addEventListener('beforeprint', closeInstantly, { signal })

  return () => {
    closeInstantly()
    controller.abort()
    sizeObserver.disconnect()
  }
}
