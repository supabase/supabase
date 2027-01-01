interface ZoomSource {
  maxWidth: number
  shownOrWider: Array<{ url: string; width: number }>
}

const ZOOM_MARGIN = 32

// a zoom request uses the cors and referrer settings of the image, so it sends no other credentials
export const createMatchingImage = (image: HTMLImageElement): HTMLImageElement => {
  const copy = new Image()
  copy.crossOrigin = image.crossOrigin
  copy.referrerPolicy = image.referrerPolicy
  return copy
}

const getZoomSource = (image: HTMLImageElement): ZoomSource => {
  // a vector image is sharp at all sizes
  if (/\.svg(\?|#|$)/i.test(image.currentSrc || image.src)) {
    return { maxWidth: Infinity, shownOrWider: [] }
  }
  // a split at spaces stays linear. a pattern with \S+ before \s+ is slow on a long srcset
  const tokens = image.srcset.trim().split(/\s+/)
  const files = tokens
    .flatMap((token, index) => {
      const width = /^(\d+)w,?$/.exec(tokens[index + 1] ?? '')
      return width ? [{ url: new URL(token, image.baseURI).href, width: Number(width[1]) }] : []
    })
    .sort((a, b) => a.width - b.width)
  const shownFile = files.find(({ url }) => url === image.currentSrc)
  if (!shownFile) return { maxWidth: image.naturalWidth, shownOrWider: [] }
  // a srcset divides naturalWidth by the density. a second element with only the url gives the file pixels
  const copy = createMatchingImage(image)
  copy.src = image.currentSrc
  // the image server does not make a file wider than the original, so a narrower file is the original.
  // the width is 0 when the browser does not have the file in memory, and then the original is not known
  if (copy.naturalWidth > 0 && copy.naturalWidth < shownFile.width) {
    return { maxWidth: copy.naturalWidth, shownOrWider: [] }
  }
  return {
    maxWidth: files[files.length - 1].width,
    shownOrWider: files.slice(files.indexOf(shownFile)),
  }
}

export const getZoomScale = (
  image: HTMLImageElement,
  { width, height }: Pick<DOMRectReadOnly, 'width' | 'height'>
): number => {
  const fitScale =
    0.9 *
    Math.min(
      (window.innerWidth - ZOOM_MARGIN * 2) / width,
      (window.innerHeight - ZOOM_MARGIN * 2) / height
    )
  // read the files only when the screen has room, because most images on a phone have none
  return fitScale > 1 ? Math.min(fitScale, getZoomSource(image).maxWidth / width) : fitScale
}

export const getSharperUrl = (image: HTMLImageElement, pixels: number): string | undefined => {
  const { shownOrWider } = getZoomSource(image)
  const file =
    shownOrWider.find(({ width }) => width >= pixels) ?? shownOrWider[shownOrWider.length - 1]
  return file && file !== shownOrWider[0] ? file.url : undefined
}
