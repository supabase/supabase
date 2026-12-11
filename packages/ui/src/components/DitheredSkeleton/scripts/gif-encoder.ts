// Shared helpers for the skeleton GIF generators: GIF89a LZW image data, data sub-blocks, and
// little-endian 16-bit fields.

// Minimal GIF89a LZW encoder, following the reference variable-width code scheme.
export function lzw(indices: Uint8Array, minCodeSize: number) {
  const clearCode = 1 << minCodeSize
  const endCode = clearCode + 1
  const bytes: number[] = []
  let codeSize = minCodeSize + 1
  let nextCode = endCode + 1
  let table = new Map<number, number>()
  let buffer = 0
  let bufferBits = 0

  const emit = (code: number) => {
    buffer |= code << bufferBits
    bufferBits += codeSize
    while (bufferBits >= 8) {
      bytes.push(buffer & 0xff)
      buffer >>>= 8
      bufferBits -= 8
    }
  }

  emit(clearCode)
  let prefix = indices[0]
  for (let i = 1; i < indices.length; i++) {
    const symbol = indices[i]
    const key = (prefix << 8) | symbol
    const existing = table.get(key)
    if (existing !== undefined) {
      prefix = existing
      continue
    }
    emit(prefix)
    if (nextCode === 4096) {
      emit(clearCode)
      table = new Map()
      codeSize = minCodeSize + 1
      nextCode = endCode + 1
    } else {
      if (nextCode >= 1 << codeSize) codeSize++
      table.set(key, nextCode++)
    }
    prefix = symbol
  }
  emit(prefix)
  emit(endCode)
  if (bufferBits > 0) bytes.push(buffer & 0xff)
  return bytes
}

export function subBlocks(data: number[]) {
  const out: number[] = []
  for (let i = 0; i < data.length; i += 255) {
    const chunk = data.slice(i, i + 255)
    out.push(chunk.length, ...chunk)
  }
  out.push(0)
  return out
}

export const u16 = (value: number) => [value & 0xff, value >> 8]
