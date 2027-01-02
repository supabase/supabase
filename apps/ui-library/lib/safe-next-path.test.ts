import { describe, expect, it } from 'vitest'

import { safeNextPath } from '@/registry/default/blocks/safe-next-path/lib/safe-next-path'

const origin = 'https://app.example.com'

describe('safeNextPath', () => {
  it('keeps same-origin paths with query and hash', () => {
    expect(safeNextPath('/protected?tab=1#top', '/', origin)).toBe('/protected?tab=1#top')
  })

  it('rejects protocol-relative and backslash redirects', () => {
    expect(safeNextPath('//evil.example.com', '/', origin)).toBe('/')
    expect(safeNextPath('/\\evil.example.com', '/', origin)).toBe('/')
  })

  it('rejects dot-segment paths that normalize to protocol-relative', () => {
    expect(safeNextPath('/.//evil.example.com', '/', origin)).toBe('/')
    expect(safeNextPath('/..//evil.example.com', '/', origin)).toBe('/')
    expect(safeNextPath('/./\\evil.example.com', '/', origin)).toBe('/')
  })

  it('rejects absolute and missing values', () => {
    expect(safeNextPath('https://evil.example.com', '/', origin)).toBe('/')
    expect(safeNextPath(null, '/', origin)).toBe('/')
    expect(safeNextPath('', '/', origin)).toBe('/')
  })
})
