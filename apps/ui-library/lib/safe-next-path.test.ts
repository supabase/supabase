import { describe, expect, it } from 'vitest'

import { safeNextPath } from '@/registry/default/blocks/safe-next-path/lib/safe-next-path'

const origin = 'https://app.example.com'

describe('safeNextPath', () => {
  it.each(['//evil.com', '/\\evil.com', 'https://evil.com', '/\\/evil.com', 'javascript:alert(1)'])(
    'falls back for %s',
    (next) => {
      expect(safeNextPath(next, '/', origin)).toBe('/')
    }
  )

  it('falls back for a missing value', () => {
    expect(safeNextPath(null, '/', origin)).toBe('/')
    expect(safeNextPath(undefined, '/fallback', origin)).toBe('/fallback')
  })

  it('keeps a same-origin path with its search and hash', () => {
    expect(safeNextPath('/protected?tab=1#top', '/', origin)).toBe('/protected?tab=1#top')
  })
})
