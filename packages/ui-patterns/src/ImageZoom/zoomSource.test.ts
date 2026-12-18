import { afterEach, describe, expect, it, vi } from 'vitest'

import { getSharperUrl, getZoomScale } from './zoomSource'

const createImage = (shownWidth: number) => {
  const image = document.createElement('img')
  image.srcset = [640, 1080, 1920, 3840]
    .map((width) => `https://example.com/image?w=${width} ${width}w`)
    .join(', ')
  Object.defineProperty(image, 'currentSrc', { value: `https://example.com/image?w=${shownWidth}` })
  return image
}

// the zoom reads the pixels of the file on screen from a second image element
const stubFileWidth = (naturalWidth: number) =>
  vi.stubGlobal(
    'Image',
    class {
      src = ''
      naturalWidth = naturalWidth
    }
  )

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('getSharperUrl', () => {
  it('returns the smallest file with enough pixels', () => {
    stubFileWidth(1080)

    expect(getSharperUrl(createImage(1080), 1500)).toBe('https://example.com/image?w=1920')
  })

  it('returns no file when the file on screen has enough pixels', () => {
    stubFileWidth(1080)

    expect(getSharperUrl(createImage(1080), 900)).toBeUndefined()
  })

  it('returns no file when the file on screen is the original', () => {
    stubFileWidth(475)

    expect(getSharperUrl(createImage(1080), 1500)).toBeUndefined()
  })
})

describe('getZoomScale', () => {
  it('stops at the pixels of the original', () => {
    stubFileWidth(475)

    expect(getZoomScale(createImage(1080), { width: 200, height: 100 })).toBe(475 / 200)
  })
})
