import { describe, expect, it } from 'vitest'

import { FEATURES_PAGE_META } from './features-meta'

describe('FEATURES_PAGE_META', () => {
  it('points Open Graph at the features page', () => {
    expect(FEATURES_PAGE_META.openGraph.url).toBe('https://supabase.com/features')
  })

  it('keeps the Open Graph URL absolute', () => {
    expect(() => new URL(FEATURES_PAGE_META.openGraph.url)).not.toThrow()
  })
})
