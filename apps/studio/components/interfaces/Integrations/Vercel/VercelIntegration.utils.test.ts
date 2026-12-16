import { describe, expect, test } from 'vitest'

import { isVercelUrl } from '@/components/interfaces/Integrations/Vercel/VercelIntegration.utils'

describe('isVercelUrl', () => {
  test('accepts https vercel.com urls', () => {
    expect(isVercelUrl('https://vercel.com/callback')).toBe(true)
  })

  test('rejects non-vercel and invalid urls', () => {
    expect(isVercelUrl('https://example.com')).toBe(false)
    expect(isVercelUrl('http://vercel.com')).toBe(false)
    expect(isVercelUrl('not-a-url')).toBe(false)
  })
})
