import { describe, expect, it } from 'vitest'

import { safeNextPath as nuxtSafeNextPath } from '../../../blocks/vue/registry/default/password-based-auth/nuxtjs/server/utils/safe-next-path'
import { safeNextPath as reactSafeNextPath } from '@/registry/default/blocks/safe-next-path/lib/safe-next-path'

const origin = 'https://app.example.com'

// The Vue registry can't install the React registry's helper, so the Nuxt confirm route ships its
// own copy. Both must accept and reject the same paths.
describe.each([
  { name: 'safe-next-path', safeNextPath: reactSafeNextPath },
  { name: 'password-based-auth-nuxtjs', safeNextPath: nuxtSafeNextPath },
])('safeNextPath ($name)', ({ safeNextPath }) => {
  it.each([
    '//evil.com',
    '/\\evil.com',
    'https://evil.com',
    '/\\/evil.com',
    'javascript:alert(1)',
    'https://app.example.com.evil.com/x',
    '/x/..//evil.com',
    '/./\\evil.com',
    '/%2e%2e//evil.com',
  ])('falls back for %s', (next) => {
    expect(safeNextPath(next, '/fallback', origin)).toBe('/fallback')
  })

  it('falls back for a missing value', () => {
    expect(safeNextPath(null, '/fallback', origin)).toBe('/fallback')
    expect(safeNextPath(undefined, '/fallback', origin)).toBe('/fallback')
  })

  it('keeps a same-origin path with its search and hash', () => {
    expect(safeNextPath('/protected?tab=1#top', '/fallback', origin)).toBe('/protected?tab=1#top')
  })

  it('keeps a full URL on the same origin as a path', () => {
    expect(safeNextPath('https://app.example.com/protected?tab=1', '/fallback', origin)).toBe(
      '/protected?tab=1'
    )
  })

  it('normalizes dot segments that stay on the same origin', () => {
    expect(safeNextPath('/a/../protected', '/fallback', origin)).toBe('/protected')
  })
})
