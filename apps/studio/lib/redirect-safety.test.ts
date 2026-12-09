import { describe, expect, test } from 'vitest'

import { isSafeRedirectUri } from './redirect-safety'

describe('isSafeRedirectUri', () => {
  test.each([
    'javascript:alert(1)',
    'JaVaScRiPt:alert(1)',
    '  javascript:alert(1)',
    'java\tscript:alert(1)',
    'data:text/html,<script>alert(1)</script>',
    'vbscript:msgbox(1)',
  ])('rejects %j', (uri) => {
    expect(isSafeRedirectUri(uri)).toBe(false)
  })

  // A client can register a benign-looking `https://` redirect_uri, then re-send the same
  // host/path at authorize time with the scheme swapped to `javascript:` — the registration
  // check never runs again, so only this check on the final URI catches it.
  test('rejects a javascript scheme swapped onto an otherwise-registered host and path', () => {
    expect(isSafeRedirectUri('javascript://evil.example.com/%0Aalert(document.domain)')).toBe(false)
  })

  test('rejects missing and unparseable URIs', () => {
    expect(isSafeRedirectUri(null)).toBe(false)
    expect(isSafeRedirectUri('not-a-url')).toBe(false)
  })

  test.each([
    'https://claude.ai/api/mcp/auth_callback',
    'http://localhost:3000/callback',
    'cursor://anysphere.cursor-mcp/oauth/callback',
  ])('allows %s', (uri) => {
    expect(isSafeRedirectUri(uri)).toBe(true)
  })
})
