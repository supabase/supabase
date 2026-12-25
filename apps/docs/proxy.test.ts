import { NextRequest } from 'next/server'
import { describe, expect, it, vi } from 'vitest'

import { proxy } from './proxy'

// The real manifests are generated at build time by content scripts; mocking
// them here decouples this test from those build steps.
vi.mock('~/public/markdown/manifest.json', () => ({
  default: ['auth'],
}))

vi.mock('~/public/reference-sections.json', () => ({
  default: {
    'javascript-v2': [
      'introduction',
      'select',
      'auth-getuser',
      'auth-passkey-list',
      'file-buckets-list',
      'file-buckets-listv2',
      'using-modifiers-order',
    ],
    'javascript-v1': ['introduction', 'select'],
    'dart-v2': ['introduction', 'using-modifiers-order'],
    'swift-v2': ['introduction', 'auth-getuser'],
    cli: ['introduction', 'supabase-init'],
    'self-hosting-auth': ['introduction'],
  },
}))

// BASE_PATH defaults to '/docs' when NEXT_PUBLIC_BASE_PATH is unset, so test
// paths include the /docs prefix to match the proxy's GUIDES_PATH check.
function makeRequest(
  path: string,
  { accept, userAgent }: { accept?: string; userAgent?: string } = {}
): NextRequest {
  const headers: Record<string, string> = {}
  if (accept) headers.accept = accept
  if (userAgent) headers['user-agent'] = userAgent
  return new NextRequest(new URL(path, 'https://supabase.com'), { headers })
}

const REWRITE_HEADER = 'x-middleware-rewrite'
const GUIDES_MD_REWRITE = (slug: string) => `https://supabase.com/docs/api/guides-md/${slug}`

describe('docs proxy — /guides/* content negotiation', () => {
  it('rewrites to /api/guides-md/<slug> when Accept includes text/markdown', () => {
    const req = makeRequest('/docs/guides/auth', { accept: 'text/markdown' })
    expect(proxy(req).headers.get(REWRITE_HEADER)).toBe(GUIDES_MD_REWRITE('auth'))
  })

  it('rewrites /<slug>.md to /api/guides-md/<slug> regardless of Accept', () => {
    for (const accept of [undefined, 'text/html']) {
      const req = makeRequest('/docs/guides/auth.md', accept ? { accept } : {})
      expect(proxy(req).headers.get(REWRITE_HEADER)).toBe(GUIDES_MD_REWRITE('auth'))
    }
  })

  it('serves the markdown 404 for an unknown /<slug>.md, but not for an Accept-only miss', async () => {
    const md = proxy(makeRequest('/docs/guides/doesnotexist.md'))
    expect(md.status).toBe(404)
    expect(md.headers.get('content-type')).toBe('text/markdown; charset=utf-8')
    expect(md.headers.get('cache-control')).toBe('no-store')
    const body = await md.text()
    expect(body).toContain('<https://supabase.com/docs/guides/doesnotexist>')
    expect(body).toContain('<https://supabase.com/docs/llms.txt>')
    const accept = makeRequest('/docs/guides/doesnotexist', { accept: 'text/markdown' })
    expect(proxy(accept).headers.get(REWRITE_HEADER)).toBeNull()
  })

  it('serves HTML for browser-style Accept', () => {
    const req = makeRequest('/docs/guides/auth', {
      accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
    })
    expect(proxy(req).headers.get(REWRITE_HEADER)).toBeNull()
  })

  it('serves markdown when md q-value beats html', () => {
    const req = makeRequest('/docs/guides/auth', {
      accept: 'text/html;q=0.5, text/markdown;q=1.0',
    })
    expect(proxy(req).headers.get(REWRITE_HEADER)).toBe(GUIDES_MD_REWRITE('auth'))
  })

  it('falls through to HTML when no Accept header is sent', () => {
    expect(proxy(makeRequest('/docs/guides/auth')).headers.get(REWRITE_HEADER)).toBeNull()
  })

  it('falls through to HTML for bare Accept: */* (no explicit md preference)', () => {
    const req = makeRequest('/docs/guides/auth', { accept: '*/*' })
    expect(proxy(req).headers.get(REWRITE_HEADER)).toBeNull()
  })

  it('does not serve markdown when client explicitly rejects it (q=0)', () => {
    const req = makeRequest('/docs/guides/auth', {
      accept: 'text/markdown;q=0, text/html;q=1.0',
    })
    expect(proxy(req).headers.get(REWRITE_HEADER)).toBeNull()
  })

  it('tolerates OWS in q-params and clamps out-of-range q-values', () => {
    // OWS around q: html wins.
    const ows = makeRequest('/docs/guides/auth', {
      accept: 'text/html ; q = 1.0, text/markdown ; q = 0.5',
    })
    expect(proxy(ows).headers.get(REWRITE_HEADER)).toBeNull()
    // q=2.0 is out-of-range, falls back to default 1.0; tie -> markdown.
    const oor = makeRequest('/docs/guides/auth', {
      accept: 'text/html;q=2.0, text/markdown;q=1.0',
    })
    expect(proxy(oor).headers.get(REWRITE_HEADER)).toBe(GUIDES_MD_REWRITE('auth'))
  })

  it('returns 406 with Cache-Control: no-store and Vary: Accept when Accept excludes every type', () => {
    const req = makeRequest('/docs/guides/auth', {
      accept: 'application/x-content-negotiation-probe',
    })
    const res = proxy(req)
    expect(res.status).toBe(406)
    expect(res.headers.get('Cache-Control')).toBe('no-store')
    expect(res.headers.get('Vary')).toBe('Accept')
  })

  it('does not 406 for .md suffix paths even with a probe Accept', () => {
    const md = makeRequest('/docs/guides/auth.md', {
      accept: 'application/x-content-negotiation-probe',
    })
    expect(proxy(md).status).not.toBe(406)
    expect(proxy(md).headers.get(REWRITE_HEADER)).toBe(GUIDES_MD_REWRITE('auth'))
  })

  it('returns 406 for a probe Accept header regardless of user agent', () => {
    const req = makeRequest('/docs/guides/auth', {
      accept: 'application/x-content-negotiation-probe',
      userAgent: 'Claude-User/1.0',
    })
    expect(proxy(req).status).toBe(406)
  })

  it('does not 406 on /reference/* (negotiation contract is /guides/* only)', () => {
    const req = makeRequest('/docs/reference/javascript/introduction', {
      accept: 'application/x-content-negotiation-probe',
    })
    expect(proxy(req).status).not.toBe(406)
  })

  it('does not rewrite for agent user agents without a markdown Accept preference', () => {
    for (const ua of [
      'Claude-User (claude-code/2.1.119; +https://support.anthropic.com/)',
      'Claude-Web/1.0',
      'PerplexityBot/1.0',
    ]) {
      const req = makeRequest('/docs/guides/auth', { userAgent: ua })
      expect(proxy(req).headers.get(REWRITE_HEADER)).toBeNull()
    }
  })

  it('still serves ChatGPT-User markdown when Accept asks for it', () => {
    const req = makeRequest('/docs/guides/auth', {
      accept: 'text/markdown',
      userAgent: 'Mozilla/5.0 (compatible; ChatGPT-User/1.0)',
    })
    expect(proxy(req).headers.get(REWRITE_HEADER)).toBe(GUIDES_MD_REWRITE('auth'))
  })

  it('serves HTML when Accept prefers HTML, regardless of user agent', () => {
    const req = makeRequest('/docs/guides/auth', {
      accept: 'text/html;q=1.0, text/markdown;q=0.1',
      userAgent: 'Claude-User/1.0',
    })
    expect(proxy(req).headers.get(REWRITE_HEADER)).toBeNull()
  })

  it('falls through for non-LLM UAs (browsers, training crawlers, excluded agents, substring embeds)', () => {
    for (const ua of [
      'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36',
      'GPTBot/1.0',
      'ClaudeBot/1.0',
      'CCBot/2.0',
      'Mozilla/5.0 (compatible; ChatGPT-User/1.0)',
      'chatgpt-userscript/2.0',
      'NotPerplexityBot',
    ]) {
      const req = makeRequest('/docs/guides/auth', { userAgent: ua })
      expect(proxy(req).headers.get(REWRITE_HEADER)).toBeNull()
    }
  })

  it('does not apply LLM UA rewrite to /reference/* (guides-only)', () => {
    const req = makeRequest('/docs/reference/javascript/introduction', {
      userAgent: 'Claude-User/1.0',
    })
    const rewrite = proxy(req).headers.get(REWRITE_HEADER) ?? ''
    expect(rewrite).not.toContain('/api/guides-md/')
  })
})

describe('docs proxy — reference paths', () => {
  it('does not mistake listv2 for a version segment', () => {
    const path = '/docs/reference/javascript/file-buckets-listv2'
    expect(proxy(makeRequest(path, { userAgent: 'Googlebot' })).headers.get(REWRITE_HEADER)).toBe(
      'https://supabase.com/docs/api/crawlers'
    )
    expect(proxy(makeRequest(path)).headers.get(REWRITE_HEADER)).toBe(
      'https://supabase.com/docs/reference/javascript'
    )
  })

  it('serves the markdown 404 for .md guesses for every user agent, before the crawler rewrite', async () => {
    for (const userAgent of [
      'curl/8.7.1',
      'Googlebot',
      'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36',
    ]) {
      const res = proxy(makeRequest('/docs/reference/javascript/select.md', { userAgent }))
      expect(res.status).toBe(404)
      expect(res.headers.get(REWRITE_HEADER)).toBeNull()
      const body = await res.text()
      expect(body).toContain('<https://supabase.com/docs/reference/javascript/select>')
      expect(body).toContain('<https://supabase.com/llms/js.txt>')
    }
  })

  it('links the full markdown reference for cli and api .md guesses', async () => {
    const cli = await proxy(makeRequest('/docs/reference/cli/supabase-init.md')).text()
    expect(cli).toContain('<https://supabase.com/llms/cli.txt>')
    const api = await proxy(makeRequest('/docs/reference/api/v1-list-all-projects.md')).text()
    expect(api).toContain('<https://supabase.com/llms/api.txt>')
  })

  it('rewrites a known CLI section to the CLI root', () => {
    const response = proxy(makeRequest('/docs/reference/cli/supabase-init'))
    expect(response.headers.get(REWRITE_HEADER)).toBe('https://supabase.com/docs/reference/cli')
    expect(response.headers.get('x-middleware-request-x-reference-original-path')).toBeNull()
  })

  it('falls through for an unknown CLI section', () => {
    expect(
      proxy(makeRequest('/docs/reference/cli/does-not-exist-xyz')).headers.get(REWRITE_HEADER)
    ).toBeNull()
  })

  it('sends the Kotlin root to the crawler renderer for bots', () => {
    expect(
      proxy(makeRequest('/docs/reference/kotlin', { userAgent: 'Googlebot' })).headers.get(
        REWRITE_HEADER
      )
    ).toBe('https://supabase.com/docs/api/crawlers')
  })

  it('rewrites known versioned and versionless SDK sections to the generated root', () => {
    for (const [path, expected] of [
      ['/docs/reference/javascript/v2/select', 'https://supabase.com/docs/reference/javascript/v2'],
      ['/docs/reference/javascript/v1/select', 'https://supabase.com/docs/reference/javascript/v1'],
      ['/docs/reference/javascript/select', 'https://supabase.com/docs/reference/javascript'],
    ] as const) {
      const response = proxy(makeRequest(path))

      expect(response.headers.get(REWRITE_HEADER)).toBe(expected)
      expect(response.headers.get('x-middleware-request-x-reference-original-path')).toBeNull()
    }
  })

  it('falls through for unknown SDK sections and unsupported versions', () => {
    for (const path of [
      '/docs/reference/javascript/v2/does-not-exist-xyz',
      '/docs/reference/javascript/does-not-exist-xyz',
      '/docs/reference/javascript/v99/select',
      '/docs/reference/javascript/v99',
    ]) {
      expect(proxy(makeRequest(path)).headers.get(REWRITE_HEADER)).toBeNull()
    }
  })

  it('rewrites known self-hosting sections and falls through for unknown ones', () => {
    expect(
      proxy(makeRequest('/docs/reference/self-hosting-auth/introduction')).headers.get(
        REWRITE_HEADER
      )
    ).toBe('https://supabase.com/docs/reference/self-hosting-auth')
    expect(
      proxy(makeRequest('/docs/reference/self-hosting-auth/does-not-exist-xyz')).headers.get(
        REWRITE_HEADER
      )
    ).toBeNull()
  })

  it('normalizes legacy section aliases before checking the allowlist', () => {
    for (const [path, expected] of [
      ['/docs/reference/cli/start', 'https://supabase.com/docs/reference/cli'],
      [
        '/docs/reference/self-hosting-auth/start',
        'https://supabase.com/docs/reference/self-hosting-auth',
      ],
      ['/docs/reference/javascript/start', 'https://supabase.com/docs/reference/javascript'],
      ['/docs/reference/javascript/get-user', 'https://supabase.com/docs/reference/javascript'],
      [
        '/docs/reference/javascript/storage-from-list',
        'https://supabase.com/docs/reference/javascript',
      ],
      ['/docs/reference/swift/get-user', 'https://supabase.com/docs/reference/swift'],
    ] as const) {
      expect(proxy(makeRequest(path)).headers.get(REWRITE_HEADER)).toBe(expected)
    }
  })

  it('still falls through for unmatched or version-gated aliases', () => {
    for (const path of [
      '/docs/reference/cli/start-unknown',
      '/docs/reference/javascript/v1/get-user',
      '/docs/reference/javascript/storage-from-unknown',
    ]) {
      expect(proxy(makeRequest(path)).headers.get(REWRITE_HEADER)).toBeNull()
    }
  })

  it('resolves a unique suffix alias for bare JavaScript and Dart v2 slugs', () => {
    for (const [path, expected] of [
      ['/docs/reference/javascript/order', 'https://supabase.com/docs/reference/javascript'],
      ['/docs/reference/javascript/v2/order', 'https://supabase.com/docs/reference/javascript/v2'],
      ['/docs/reference/dart/order', 'https://supabase.com/docs/reference/dart'],
    ] as const) {
      expect(proxy(makeRequest(path)).headers.get(REWRITE_HEADER)).toBe(expected)
    }
  })

  it('keeps exact canonical slugs ahead of suffix aliases', () => {
    for (const [path, expected] of [
      ['/docs/reference/javascript/select', 'https://supabase.com/docs/reference/javascript'],
      [
        '/docs/reference/javascript/using-modifiers-order',
        'https://supabase.com/docs/reference/javascript',
      ],
    ] as const) {
      expect(proxy(makeRequest(path)).headers.get(REWRITE_HEADER)).toBe(expected)
    }
  })

  it('falls through for ambiguous or unknown bare suffix aliases', () => {
    for (const path of [
      '/docs/reference/javascript/list',
      '/docs/reference/javascript/v1/order',
      '/docs/reference/javascript/does-not-exist-xyz',
    ]) {
      expect(proxy(makeRequest(path)).headers.get(REWRITE_HEADER)).toBeNull()
    }
  })

  it('keeps rewriting reference roots', () => {
    for (const [path, expected] of [
      ['/docs/reference/cli', 'https://supabase.com/docs/reference/cli'],
      ['/docs/reference/javascript', 'https://supabase.com/docs/reference/javascript'],
      ['/docs/reference/javascript/v2', 'https://supabase.com/docs/reference/javascript/v2'],
      [
        '/docs/reference/self-hosting-auth',
        'https://supabase.com/docs/reference/self-hosting-auth',
      ],
    ] as const) {
      expect(proxy(makeRequest(path)).headers.get(REWRITE_HEADER)).toBe(expected)
    }
  })
})
