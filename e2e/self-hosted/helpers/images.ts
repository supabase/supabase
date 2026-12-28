export type ImageFormat = 'png' | 'jpeg' | 'webp' | 'avif' | 'gif' | 'svg'

/** The media type a response has to carry for each format. */
export const IMAGE_TYPES: Record<ImageFormat, string> = {
  png: 'image/png',
  jpeg: 'image/jpeg',
  webp: 'image/webp',
  avif: 'image/avif',
  gif: 'image/gif',
  svg: 'image/svg+xml',
}

export interface ImageInfo {
  format: ImageFormat
  /** In pixels. `null` for an SVG, which has no pixels, and when the file doesn't say. */
  width: number | null
  height: number | null
  /** The color model and the bits per channel, such as `RGB/8` or `Gray/16`. `null` when unknown. */
  color: string | null
}

const ascii = (bytes: Buffer, start: number, end: number) => bytes.toString('latin1', start, end)

function png(bytes: Buffer): ImageInfo | null {
  // A PNG has to open with its IHDR chunk, whose data starts at byte 16:
  // width, height, bit depth, color type.
  if (bytes.length < 26 || ascii(bytes, 12, 16) !== 'IHDR') return null
  const models: Record<number, string> = {
    0: 'Gray',
    2: 'RGB',
    3: 'Indexed',
    4: 'GrayA',
    6: 'RGBA',
  }
  const model = models[bytes[25]]
  return {
    format: 'png',
    width: bytes.readUInt32BE(16),
    height: bytes.readUInt32BE(20),
    color: model === undefined ? null : `${model}/${bytes[24]}`,
  }
}

function jpeg(bytes: Buffer): ImageInfo {
  // Walks the segments up to the first start-of-frame, which holds the bits
  // per sample, the height, the width and the number of components. The
  // markers 0xC4, 0xC8 and 0xCC are in the same range and are no frames.
  const models: Record<number, string> = { 1: 'Gray', 3: 'RGB', 4: 'CMYK' }
  let at = 2
  while (at + 9 < bytes.length) {
    // A segment may be preceded by any number of 0xFF fill bytes.
    if (bytes[at] !== 0xff || bytes[at + 1] === 0xff) {
      at += 1
      continue
    }
    const marker = bytes[at + 1]
    const isFrameHeader =
      marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc
    if (isFrameHeader) {
      const model = models[bytes[at + 9]]
      return {
        format: 'jpeg',
        width: bytes.readUInt16BE(at + 7),
        height: bytes.readUInt16BE(at + 5),
        color: model === undefined ? null : `${model}/${bytes[at + 4]}`,
      }
    }
    at += 2 + bytes.readUInt16BE(at + 2)
  }
  return { format: 'jpeg', width: null, height: null, color: null }
}

function webp(bytes: Buffer): ImageInfo {
  const unknown: ImageInfo = { format: 'webp', width: null, height: null, color: null }
  if (bytes.length < 30) return unknown
  // Lossy, lossless and extended files each keep the size in another place.
  switch (ascii(bytes, 12, 16)) {
    case 'VP8 ': // lossy
      return {
        format: 'webp',
        width: bytes.readUInt16LE(26) & 0x3fff,
        height: bytes.readUInt16LE(28) & 0x3fff,
        color: 'RGB/8',
      }
    case 'VP8L': {
      // lossless: width and height minus one in 14 bits each, then the alpha flag
      const packed = bytes.readUInt32LE(21)
      return {
        format: 'webp',
        width: (packed & 0x3fff) + 1,
        height: ((packed >>> 14) & 0x3fff) + 1,
        color: (packed >>> 28) & 1 ? 'RGBA/8' : 'RGB/8',
      }
    }
    case 'VP8X': // extended
      return {
        format: 'webp',
        width: bytes.readUIntLE(24, 3) + 1,
        height: bytes.readUIntLE(27, 3) + 1,
        color: bytes[20] & 0x10 ? 'RGBA/8' : 'RGB/8',
      }
    default:
      return unknown
  }
}

function avif(bytes: Buffer): ImageInfo {
  const info: ImageInfo = { format: 'avif', width: null, height: null, color: null }
  // `ispe` is the property with the width and the height.
  const extents = bytes.indexOf('ispe', 0, 'latin1')
  if (extents > 0 && extents + 16 <= bytes.length) {
    info.width = bytes.readUInt32BE(extents + 8)
    info.height = bytes.readUInt32BE(extents + 12)
  }
  // The color model and the bit depth are read from the `av1C` flags, not
  // from the `pixi` property next to it, which an encoder may fill in wrongly.
  const codec = bytes.indexOf('av1C', 0, 'latin1')
  if (codec > 0 && codec + 6 < bytes.length) {
    const flags = bytes[codec + 6]
    const depth = flags & 0x40 ? (flags & 0x20 ? 12 : 10) : 8
    info.color = `${flags & 0x10 ? 'Gray' : 'RGB'}/${depth}`
  }
  return info
}

/**
 * The format, the size and the color model that an image states in its
 * header. That is enough to tell whether a transformation gave what was asked
 * for, and it needs no image library. `null` for bytes that are none of the
 * formats a transformation can answer with.
 */
export function imageInfo(content: Uint8Array): ImageInfo | null {
  const bytes = Buffer.from(content.buffer, content.byteOffset, content.byteLength)
  if (bytes.length < 12) return null
  if (bytes.readUInt32BE(0) === 0x89504e47) return png(bytes)
  if (bytes[0] === 0xff && bytes[1] === 0xd8) return jpeg(bytes)
  if (ascii(bytes, 0, 4) === 'RIFF' && ascii(bytes, 8, 12) === 'WEBP') return webp(bytes)
  if (ascii(bytes, 4, 8) === 'ftyp' && ['avif', 'avis'].includes(ascii(bytes, 8, 12))) {
    return avif(bytes)
  }
  if (ascii(bytes, 0, 4) === 'GIF8') {
    return {
      format: 'gif',
      width: bytes.readUInt16LE(6),
      height: bytes.readUInt16LE(8),
      color: 'Indexed/8',
    }
  }
  if (ascii(bytes, 0, 512).includes('<svg')) {
    return { format: 'svg', width: null, height: null, color: null }
  }
  return null
}

/** The size of an image as text, such as `200x150`, or `-` when it has none. */
export function dimensions(info: ImageInfo | null): string {
  return info === null || info.width === null || info.height === null
    ? '-'
    : `${info.width}x${info.height}`
}
