import { describe, expect, test } from 'vitest'

import { getFirstPartyLink } from './Message.utils'

describe('getFirstPartyLink', () => {
  test.each([
    ['https://supabase.com/docs/guides/auth', 'supabase'],
    ['https://supabase.com/dashboard/project/_/sql/new', 'dashboard'],
    ['https://supabase.com/dashboard', 'dashboard'],
    ['https://supabase.com', 'supabase'],
    ['https://SUPABASE.com/docs', 'supabase'],
    ['https://supabase.com/dashboardx', 'supabase'],
  ])('treats %s as first-party (%s)', (url, kind) => {
    expect(getFirstPartyLink(url)?.kind).toBe(kind)
  })

  test('returns the normalized URL that was validated', () => {
    expect(getFirstPartyLink('https://SUPABASE.com/docs')?.href).toBe('https://supabase.com/docs')
  })

  test.each([
    'https://supabase.com.evil.example/x',
    'https://supabase.com@evil.example/x',
    'https://user:pass@supabase.com/docs',
    'https://evil.example/https://supabase.com/docs',
    'http://supabase.com/docs',
    'https://sub.supabase.com/x',
    'https://supabase.co/x',
    'https://supabase.com:8443/x',
    'https://supabase.com./x',
    '//supabase.com/docs',
    '/docs',
    'not a url',
    '',
    ' //supabase.com/docs',
    'https://supabase.com\t.evil.example/x',
    'https://supabase.com\n.evil.example/x',
    'https://supabase.com .evil.example/x',
    'https://evil.example\\@supabase.com/docs',
    'javascript:alert(1)',
  ])('treats %j as external', (url) => {
    expect(getFirstPartyLink(url)).toBeNull()
  })

  test('follows the host the URL parser resolves for backslash forms', () => {
    // WHATWG parsing reads the backslash as a path separator, so the host is supabase.com
    // and the normalized href is what gets rendered.
    expect(getFirstPartyLink('https://supabase.com\\@evil.example')).toEqual({
      kind: 'supabase',
      href: 'https://supabase.com/@evil.example',
    })
  })
})
