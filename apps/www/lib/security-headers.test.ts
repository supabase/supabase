import { buildCustomRoute } from 'next/dist/lib/build-custom-route'
import { describe, expect, it } from 'vitest'

import rewrites from './rewrites'
import {
  buildCsp,
  getProxiedPathPatterns,
  getSecurityHeaderRules,
  getWwwOwnedSource,
} from './security-headers'

const PRODUCTION_ENV = {
  NODE_ENV: 'production',
  NEXT_PUBLIC_VERCEL_ENV: 'production',
  NEXT_PUBLIC_POSTHOG_HOST: 'https://ph.supabase.com',
}
const PREVIEW_ENV = {
  NODE_ENV: 'production',
  NEXT_PUBLIC_VERCEL_ENV: 'preview',
  NEXT_PUBLIC_POSTHOG_HOST: 'https://ph.supabase.green',
}

// The docs zone is only rewritten in production
const REWRITES = [
  ...rewrites,
  { source: '/docs/:path*', destination: 'https://docs.example.com/:path*' },
]

// Next.js's full custom-route matcher, including its optional trailing slash
const toRegExp = (regex: string) => new RegExp(regex, 'i')
const rewriteMatches = (source: string, path: string) =>
  toRegExp(
    buildCustomRoute('rewrite', { source, destination: 'https://other.example.com' }).regex
  ).test(path)
const headerMatches = (source: string, path: string) =>
  toRegExp(buildCustomRoute('header', { source, headers: [] }).regex).test(path)

const scriptSrc = (csp: string) =>
  csp
    .split('; ')
    .find((directive) => directive.startsWith('script-src '))!
    .split(' ')
    .slice(1)

describe('buildCsp', () => {
  it('builds the production policy', () => {
    const csp = buildCsp({ env: PRODUCTION_ENV })

    expect(csp).toContain("object-src 'none'")
    expect(csp).toContain("base-uri 'self'")
    expect(csp).toContain("form-action 'self'")
    expect(csp).toContain("frame-ancestors 'self'")

    const sources = scriptSrc(csp)
    expect(sources).toEqual(
      expect.arrayContaining([
        "'self'",
        "'unsafe-inline'",
        "'unsafe-eval'",
        'https://ss.supabase.com',
        'https://ph.supabase.com',
      ])
    )
    expect(sources).not.toContain('https://vercel.live')
    expect(sources).not.toContain('https://ph.supabase.green')
    expect(sources.some((source) => source.includes('unpkg.com'))).toBe(false)
    expect(sources.some((source) => source.includes('vercel.app'))).toBe(false)
    expect(sources.some((source) => source === 'https://cdn.jsdelivr.net')).toBe(false)
  })

  it.each([
    ['production', PRODUCTION_ENV],
    ['preview', PREVIEW_ENV],
    ['development', { NODE_ENV: 'development' }],
  ])('allows eval in %s, where MDX pages evaluate on the client', (_, env) => {
    expect(scriptSrc(buildCsp({ env }))).toContain("'unsafe-eval'")
  })

  it('allows the preview hosts on preview and staging', () => {
    for (const env of [
      PREVIEW_ENV,
      { NODE_ENV: 'production', NEXT_PUBLIC_ENVIRONMENT: 'staging' },
    ]) {
      const sources = scriptSrc(buildCsp({ env }))
      expect(sources).toContain('https://vercel.live')
      expect(sources).toContain('https://ph.supabase.green')
    }
  })

  it('uses the configured PostHog host', () => {
    const sources = scriptSrc(
      buildCsp({
        env: { ...PRODUCTION_ENV, NEXT_PUBLIC_POSTHOG_HOST: 'https://ph.example.com/path' },
      })
    )
    expect(sources).toContain('https://ph.example.com')
  })

  it('allows path-scoped reCAPTCHA Enterprise scripts without widening origins', () => {
    const sources = scriptSrc(buildCsp({ env: PRODUCTION_ENV }))
    const recaptchaSources = [
      'https://google.com/recaptcha/',
      'https://www.google.com/recaptcha/',
      'https://recaptcha.net/recaptcha/',
      'https://www.recaptcha.net/recaptcha/',
      'https://www.gstatic.com/recaptcha/',
    ]

    expect(sources).toEqual(expect.arrayContaining(recaptchaSources))
    expect(
      sources.filter((source) => /(?:google\.com|recaptcha\.net|gstatic\.com)/.test(source))
    ).toEqual(recaptchaSources)
  })
})

describe('getProxiedPathPatterns', () => {
  it('ignores internal rewrites', () => {
    expect(
      getProxiedPathPatterns([
        { source: '/feed.xml', destination: '/rss.xml' },
        { source: '/:path*', destination: '/:path*' },
      ])
    ).toEqual([])
  })

  it('includes rewrites to unset env vars', () => {
    expect(
      getProxiedPathPatterns([{ source: '/kb/:path*', destination: 'undefined/:path*' }])
    ).toHaveLength(1)
  })
})

describe('getWwwOwnedSource', () => {
  it.each(['/', '/pricing', '/blog/some-post'])(
    'matches every path when nothing is proxied: %s',
    (path) => {
      expect(headerMatches(getWwwOwnedSource([]), path)).toBe(true)
    }
  )

  // Paths that the www source must skip, because the rewrite proxies them
  const proxiedBy = (source: string, path: string) => {
    const wwwSource = getWwwOwnedSource(
      getProxiedPathPatterns([{ source, destination: 'https://other.example.com' }])
    )
    return !headerMatches(wwwSource, path)
  }

  it.each([
    ['/:path*', '/pricing'],
    ['/:path*', '/blog/some-post'],
    ['/:slug?', '/pricing'],
    ['/:slug?', '/'],
    ['/:path*', '/'],
    ['/:lang?{/guides/:page}', '/guides/intro'],
    ['/:lang?{/guides/:page}', '/en/guides/intro'],
    ['/kb/:path*', '/kb/'],
    ['/asset.:ext?', '/asset'],
    ['/asset.:ext?', '/asset.json'],
    ['/files/:slug(foo\\(bar\\))', '/files/foo(bar)'],
    ['/kb/:path*', '/kb'],
    ['/kb/:path*', '/kb/a/b'],
  ])('excludes what %s proxies: %s', (source, path) => {
    expect(rewriteMatches(source, path)).toBe(true)
    expect(proxiedBy(source, path)).toBe(true)
  })

  it.each([
    ['/:slug?', '/blog/some-post'],
    ['/asset.:ext?', '/assets'],
    ['/files/:slug(foo\\(bar\\))', '/files/foobar'],
    ['/kb/:path*', '/kbx'],
  ])('keeps what %s does not proxy: %s', (source, path) => {
    expect(rewriteMatches(source, path)).toBe(false)
    expect(proxiedBy(source, path)).toBe(false)
  })

  const SOURCES = [
    '/:path*',
    '/:slug?',
    '/:slug+',
    '/:lang?/guides/:page',
    '/:lang?{/guides/:page}',
    '/asset.:ext?',
    '/files/:slug(foo\\(bar\\))',
    '/kb/:path*',
    '/docs/:slug+',
    '/library\\.segments/:segment(.*)\\.segment\\.rsc',
  ]
  const PATHS = [
    '/',
    '/pricing',
    '/pricing/',
    '/blog/some-post',
    '/a/b/c',
    '/asset',
    '/asset.json',
    '/asset.json/',
    '/assets',
    '/files/foo(bar)',
    '/files/foobar',
    '/guides/intro',
    '/en/guides/intro',
    '/kb',
    '/kb/',
    '/kb/a/b',
    '/kbx',
    '/docs',
    '/docs/a',
    '/library.segments/a.segment.rsc',
    '/library.segments/example',
  ]

  it.each(SOURCES.flatMap((source) => PATHS.map((path) => [source, path])))(
    'agrees with the Next.js matcher for %s on %s',
    (source, path) => {
      expect(proxiedBy(source, path)).toBe(rewriteMatches(source, path))
    }
  )
})

describe('getSecurityHeaderRules', () => {
  const rules = getSecurityHeaderRules(REWRITES, PRODUCTION_ENV)
  const [wwwRule] = rules

  it.each([
    '/',
    '/pricing',
    '/blog/some-post',
    '/customers',
    '/customers/maergo',
    '/changelog',
    '/openapi',
    '/openapi-guide',
    '/library.json',
    '/libraryx',
    '/library.segments/example',
    '/migrate',
    '/migrate/other',
    '/humans',
    '/.well-known/ard.json',
    '/dashboarding-guide',
    '/docsearch',
    '/launch-week/7',
    '/launch-week/15',
    '/launch-week/x',
    '/launch-week/ticket',
    '/launch-week/tickets/someone',
    '/go/aws-activate-offer',
  ])('applies to the www path %s', (path) => {
    expect(headerMatches(wwwRule.source, path)).toBe(true)
  })

  it.each([
    '/.well-known/security.txt',
    '/openapi.json',
    '/humans.txt',
    '/dashboard',
    '/dashboard/project/abc',
    '/docs',
    '/docs/guides/auth',
    '/library',
    '/library.rsc',
    '/library.segments/a.segment.rsc',
    '/library/example/x.segments/y.segment.rsc',
    '/library/example/password-based-auth',
    '/design-system/docs',
    '/migrate/instantdb',
    '/migrate/instantdb/step',
    '/new-docs/',
    '/kb/some-article',
    '/launch-week',
    '/launch-week/sign-in',
    '/launch-week/t/someone',
    '/launch-week/ticket/create/select-material',
    '/launch-week/16',
    '/launch-week/ticket/create/decorate',
  ])('does not apply to the proxied path %s', (path) => {
    expect(headerMatches(wwwRule.source, path)).toBe(false)
  })

  // Every path must get the www headers exactly when no external rewrite proxies it
  const externalSources = REWRITES.filter((rewrite) => !rewrite.destination.startsWith('/')).map(
    (rewrite) => rewrite.source
  )
  const SAMPLE_PATHS = [
    '/',
    '/pricing',
    '/customers/maergo',
    '/dashboard',
    '/dashboard/project/abc',
    '/dashboarding-guide',
    '/docs',
    '/docs/guides/auth',
    '/docs.segments/a.segment.rsc',
    '/docsearch',
    '/library',
    '/library.rsc',
    '/library.json',
    '/library.segments/a.segment.rsc',
    '/library.segments/example',
    '/library/example/x.segments/y.segment.rsc',
    '/library/example/password-based-auth',
    '/libraryx',
    '/design-system.segments/a.segment.rsc',
    '/design-system.segments/example',
    '/kb',
    '/kb/a/b',
    '/evals/run',
    '/launch-week',
    '/launch-week/',
    '/launch-week/7',
    '/launch-week/15',
    '/launch-week/16',
    '/launch-week/ticket',
    '/launch-week/ticket/create/decorate',
    '/launch-week/tickets/someone',
    '/launch-week/tickets',
    '/launch-week/sign-in',
    '/launch-week/assets/index.js',
    '/migrate',
    '/migrate/instantdb',
    '/migrate/instantdb/step',
    '/migrate/other',
    '/new-docs',
    '/new-docs/',
    '/new-docs/guides',
    '/humans.txt',
    '/humans',
    '/lawyers.txt',
    '/.well-known/security.txt',
    '/.well-known/ard.json',
    '/openapi.json',
    '/openapi',
    '/feed.xml',
  ]

  it.each(SAMPLE_PATHS)('agrees with the rewrite sources for %s', (path) => {
    const isProxied = externalSources.some((source) => rewriteMatches(source, path))
    expect(headerMatches(wwwRule.source, path)).toBe(!isProxied)
  })

  it('sets the framing, sniffing and referrer headers', () => {
    expect(wwwRule.headers).toEqual(
      expect.arrayContaining([
        { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
      ])
    )
  })

  it('uses one CSP for every www page, so client-side navigation keeps a working policy', () => {
    const cspRules = rules.filter((rule) =>
      rule.headers.some((header) => header.key === 'Content-Security-Policy')
    )
    expect(cspRules).toHaveLength(1)
  })
})
