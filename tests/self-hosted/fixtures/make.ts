import { execFileSync } from 'node:child_process'
import { rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { crc32, deflateSync } from 'node:zlib'

const here = import.meta.dirname
const file = (name: string) => join(here, name)

function chunk(type: string, data: Buffer): Buffer {
  const body = Buffer.concat([Buffer.from(type, 'latin1'), data])
  const length = Buffer.alloc(4)
  length.writeUInt32BE(data.length)
  const checksum = Buffer.alloc(4)
  checksum.writeUInt32BE(crc32(body))
  return Buffer.concat([length, body, checksum])
}

interface Picture {
  width: number
  height: number
  /** Bits per channel. */
  depth?: 8 | 16
  gray?: boolean
  /** One shade everywhere, which compresses to almost nothing. */
  flat?: boolean
}

// A PNG without an alpha channel. Every pixel of a picture that is not flat
// has its own color (red by column, green by row, blue by both), so two
// crops of it are never the same picture.
function png({ width, height, depth = 8, gray = false, flat = false }: Picture): Buffer {
  const channels = gray ? 1 : 3
  const sampleBytes = depth / 8
  const rowLength = 1 + width * channels * sampleBytes
  const pixels = Buffer.alloc(rowLength * height)
  for (let y = 0; y < height; y++) {
    // Each row starts with its filter type, 0.
    let at = y * rowLength + 1
    for (let x = 0; x < width; x++) {
      const shades = flat
        ? [128, 128, 128]
        : [
            Math.floor((x * 255) / (width - 1)),
            Math.floor((y * 255) / (height - 1)),
            Math.floor(((x + y) * 127) / (width + height)),
          ]
      for (const shade of shades.slice(0, channels)) {
        if (sampleBytes === 2) pixels.writeUInt16BE(shade * 257, at)
        else pixels[at] = shade
        at += sampleBytes
      }
    }
  }
  const header = Buffer.alloc(13)
  header.writeUInt32BE(width, 0)
  header.writeUInt32BE(height, 4)
  header[8] = depth
  header[9] = gray ? 0 : 2 // the color type
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', header),
    chunk('IDAT', deflateSync(pixels, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ])
}

function convert(format: string, from: string, to: string): void {
  execFileSync('sips', ['-s', 'format', format, file(from), '--out', file(to)], {
    stdio: ['ignore', 'ignore', 'inherit'],
  })
}

// The files are committed. To change them, edit this script and run it from
// the root of the repository: `node tests/self-hosted/fixtures/make.ts`. It
// writes the PNG and SVG files itself and needs a converter for the others.
// Both converters are checked before a file is touched, so a machine without
// them leaves the directory as it is.
for (const [tool, hint] of [
  ['sips', 'it is part of macOS'],
  ['cwebp', 'it comes with the WebP tools, for example from `brew install webp`'],
]) {
  try {
    execFileSync('which', [tool], { stdio: 'ignore' })
  } catch {
    console.error(`${tool} was not found: ${hint}`)
    process.exit(1)
  }
}

writeFileSync(file('rgb.png'), png({ width: 160, height: 120 }))
writeFileSync(file('gray.png'), png({ width: 160, height: 120, gray: true }))
writeFileSync(file('rgb16.png'), png({ width: 160, height: 120, depth: 16 }))
// 5000x4000 is above the 16.8 megapixels the compose file sets as imgproxy's limit for a source.
writeFileSync(file('20mp.png'), png({ width: 5000, height: 4000, flat: true }))

// Opens with the marker of a JPEG and its first segment, and holds no picture after them.
writeFileSync(
  file('broken.jpg'),
  Buffer.concat([
    Buffer.from([0xff, 0xd8, 0xff, 0xe0]),
    Buffer.from(Array.from({ length: 4096 }, (_, index) => index % 256)),
  ])
)

// Two SVGs, because a renderer has to pick a pixel size for the second one:
// 72pt is one inch, and how many pixels that is is up to the renderer.
writeFileSync(
  file('px.svg'),
  '<svg xmlns="http://www.w3.org/2000/svg" width="100" height="50">' +
    '<rect width="100" height="50" fill="blue"/></svg>'
)
writeFileSync(
  file('pt.svg'),
  '<svg xmlns="http://www.w3.org/2000/svg" width="72pt" height="72pt" viewBox="0 0 10 10">' +
    '<rect width="10" height="10" fill="red"/></svg>'
)

// The JPEG is 640x480, four times the side of the other files, so a request
// can ask for a size between the two.
writeFileSync(file('source-640.png'), png({ width: 640, height: 480 }))
try {
  convert('jpeg', 'source-640.png', 'rgb.jpg')
} finally {
  rmSync(file('source-640.png'))
}

for (const format of ['gif', 'tiff', 'heic', 'bmp']) {
  convert(format, 'rgb.png', `rgb.${format}`)
}
execFileSync('cwebp', ['-quiet', file('rgb.png'), '-o', file('rgb.webp')])
