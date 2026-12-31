import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { attachImageZoom } from './attachImageZoom'

const createImage = ({
  width = 200,
  height = 100,
  naturalWidth = 1000,
}: { width?: number; height?: number; naturalWidth?: number } = {}) => {
  const image = document.createElement('img')
  image.alt = 'Diagram'
  image.setAttribute('data-zoomable', 'true')
  Object.defineProperty(image, 'naturalWidth', { value: naturalWidth })
  Object.defineProperty(image, 'clientWidth', { value: width })
  Object.defineProperty(image, 'clientHeight', { value: height })
  image.getBoundingClientRect = () => new DOMRect(100, 100, width, height)
  return image
}

const getClone = () => document.body.querySelector('img[aria-hidden="true"]')

let detach: () => void
let reportSize: (entries: Array<{ target: Element; contentRect: DOMRect }>) => void

const setup = (image: HTMLImageElement, { container = 'article', wrapper = '' } = {}) => {
  const root = document.createElement(container)
  if (wrapper) {
    const element = document.createElement(wrapper)
    element.append(image)
    root.append(element)
  } else {
    root.append(image)
  }
  document.body.append(root)
  detach = attachImageZoom()
  image.dispatchEvent(new Event('load'))
}

beforeEach(() => {
  vi.useFakeTimers()
  // jsdom has no layout. the stub reports the box of an image when the zoom observes it
  vi.stubGlobal(
    'ResizeObserver',
    class {
      constructor(
        private callback: (entries: Array<{ target: Element; contentRect: DOMRect }>) => void
      ) {
        reportSize = callback
      }
      observe(target: Element) {
        const contentRect = target.getBoundingClientRect()
        if (contentRect.width > 0 && contentRect.height > 0)
          this.callback([{ target, contentRect }])
      }
      unobserve() {}
      disconnect() {}
    }
  )
})

afterEach(() => {
  detach()
  document.body.innerHTML = ''
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe('attachImageZoom', () => {
  it('opens on click and closes on Escape', () => {
    const image = createImage()
    setup(image)
    expect(image).toHaveAttribute('role', 'button')
    expect(image).toHaveAttribute('aria-label', 'Zoom image: Diagram')

    image.click()
    expect(image).toHaveAttribute('aria-expanded', 'true')
    expect(image.style.opacity).toBe('0')
    expect(getClone()).not.toBeNull()

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    expect(image).toHaveAttribute('aria-expanded', 'false')
    vi.advanceTimersByTime(300)
    expect(getClone()).toBeNull()
    expect(image.style.opacity).toBe('')
  })

  it('opens with Enter and closes on overlay click', () => {
    const image = createImage()
    setup(image)

    image.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }))
    expect(image).toHaveAttribute('aria-expanded', 'true')

    const overlay = getClone()?.previousElementSibling
    expect(overlay).toBeInstanceOf(HTMLDivElement)
    if (overlay instanceof HTMLDivElement) overlay.click()
    expect(image).toHaveAttribute('aria-expanded', 'false')
  })

  it('closes when the focus moves to another element', () => {
    const image = createImage()
    setup(image)
    const searchInput = document.createElement('input')
    document.body.append(searchInput)

    image.click()
    searchInput.focus()
    expect(image).toHaveAttribute('aria-expanded', 'false')
  })

  it('shrinks back on scroll', () => {
    const image = createImage()
    setup(image)

    image.click()
    window.dispatchEvent(new Event('scroll'))
    expect(image).toHaveAttribute('aria-expanded', 'false')
    expect(getClone()).not.toBeNull()
    vi.advanceTimersByTime(300)
    expect(getClone()).toBeNull()
  })

  it('does nothing for an image with no size yet', () => {
    const image = createImage({ width: 0, height: 0 })
    setup(image)

    image.click()
    expect(getClone()).toBeNull()
  })

  it('skips images inside links', () => {
    const image = createImage()
    setup(image, { wrapper: 'a' })

    expect(image).not.toHaveAttribute('role')
    image.click()
    expect(getClone()).toBeNull()
  })

  it('skips an image without data-zoomable', () => {
    const image = createImage()
    image.removeAttribute('data-zoomable')
    setup(image)

    expect(image).not.toHaveAttribute('role')
    image.click()
    expect(getClone()).toBeNull()
  })

  it('zooms a data-zoomable image outside an article', () => {
    const image = createImage()
    image.setAttribute('data-zoomable', 'true')
    setup(image, { container: 'div' })

    image.click()
    expect(image).toHaveAttribute('aria-expanded', 'true')
  })

  it('skips an image with data-zoomable false', () => {
    const image = createImage()
    image.setAttribute('data-zoomable', 'false')
    setup(image)

    expect(image).not.toHaveAttribute('role')
    image.click()
    expect(getClone()).toBeNull()
  })

  it('stops being a button when a resize leaves no room to grow', () => {
    const image = createImage()
    setup(image)
    expect(image).toHaveAttribute('role', 'button')

    reportSize([{ target: image, contentRect: new DOMRect(0, 0, 1000, 500) }])
    expect(image).not.toHaveAttribute('role')
    expect(image).not.toHaveAttribute('tabindex')
  })

  it('becomes a button when a taller window gives room to grow', () => {
    vi.stubGlobal('innerHeight', 100)
    const image = createImage()
    setup(image)
    expect(image).not.toHaveAttribute('role')

    vi.stubGlobal('innerHeight', 768)
    window.dispatchEvent(new Event('resize'))
    expect(image).toHaveAttribute('role', 'button')
  })

  it('loads the zoomed copy with the cors setting of the image', () => {
    const image = createImage()
    image.crossOrigin = 'anonymous'
    setup(image)

    image.click()
    expect(getClone()).toHaveAttribute('crossorigin', 'anonymous')
  })

  it('skips images already shown at full resolution', () => {
    const image = createImage({ naturalWidth: 150 })
    setup(image)

    expect(image).not.toHaveAttribute('role')
    image.click()
    expect(getClone()).toBeNull()
  })

  it('stops zooming after detach', () => {
    const image = createImage()
    setup(image)

    detach()
    image.click()
    expect(getClone()).toBeNull()
  })
})
