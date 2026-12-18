import { clientSdkIds, REFERENCES } from '~/content/navigation.references'
import { IA_NAV_FLAG, iaNavRoutePrefix, isIaNavVariant } from '~/features/IaNav/constants'
import { BASE_PATH, PROD_URL } from '~/lib/constants'
import { MARKDOWN_CONTENT_TYPE } from '~/lib/md-alternates'
import MARKDOWN_SLUGS from '~/public/markdown/manifest.json'
import REFERENCE_SECTIONS from '~/public/reference-sections.json'
import { LLMS_TXT_URL } from 'common/markdown-affordance'
import { negotiateMarkdown } from 'common/markdown-negotiation'
import { isbot } from 'isbot'
import { NextResponse, type NextRequest } from 'next/server'

const REFERENCE_PATH = `${BASE_PATH ?? ''}/reference`
const GUIDES_PATH = `${BASE_PATH ?? ''}/guides`
const GUIDES_MARKDOWN_SLUGS = new Set(MARKDOWN_SLUGS)
const REFERENCE_MARKDOWN_LIBS = new Set([...clientSdkIds, 'cli', 'api'])
const LLMS_FILE_NAMES: Record<string, string> = { javascript: 'js' }
const REFERENCE_SECTIONS_BY_KEY = new Map(
  Object.entries(REFERENCE_SECTIONS).map(([key, slugs]) => [key, new Set(slugs)])
)

function isValidReferenceSection(key: string, section: string | undefined) {
  const slugs = REFERENCE_SECTIONS_BY_KEY.get(key)
  if (!slugs) return false
  return !section || slugs.has(section)
}

function markdownUrl(section: string, lib: string | undefined) {
  if (section !== 'reference' || !lib || !REFERENCE_MARKDOWN_LIBS.has(lib)) {
    return LLMS_TXT_URL
  }
  return `https://supabase.com/llms/${LLMS_FILE_NAMES[lib] ?? lib}.txt`
}

function markdownNotFound(pathname: string) {
  const relativePath = pathname.replace(`${BASE_PATH}/`, '').replace(/\.md$/, '')
  const [section, lib] = relativePath.split('/')

  const markdown = `# 404 Not Found

There is no markdown version of \`${BASE_PATH}/${relativePath}\`.

- HTML page: <${PROD_URL}/${relativePath}>
- Markdown: <${markdownUrl(section, lib)}>
`

  return new NextResponse(markdown, {
    status: 404,
    headers: {
      'Content-Type': MARKDOWN_CONTENT_TYPE,
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
    },
  })
}

function forcedVariantRewrite(url: URL, path: string) {
  const variant = url.searchParams.get(IA_NAV_FLAG)
  if (!isIaNavVariant(variant) || variant === 'control') return null

  const rewriteUrl = new URL(url)
  rewriteUrl.pathname = `${BASE_PATH ?? ''}${iaNavRoutePrefix(variant)}${path}`
  return NextResponse.rewrite(rewriteUrl)
}

export function proxy(request: NextRequest) {
  const url = new URL(request.url)
  const { pathname } = url

  if (pathname === (BASE_PATH || '/')) {
    return forcedVariantRewrite(url, '') ?? NextResponse.next()
  }

  if (pathname.startsWith(GUIDES_PATH + '/')) {
    const isMdSuffix = pathname.endsWith('.md')
    const slug = pathname.replace(`${GUIDES_PATH}/`, '').replace(/\.md$/, '')
    const decision = negotiateMarkdown(
      { acceptHeader: request.headers.get('accept') ?? '' },
      { hasMarkdownVariant: GUIDES_MARKDOWN_SLUGS.has(slug), isMarkdownSuffix: isMdSuffix }
    )

    if (decision === 'not-acceptable') {
      return new NextResponse('Not Acceptable', {
        status: 406,
        headers: { 'Cache-Control': 'no-store', Vary: 'Accept' },
      })
    }

    if (decision === 'markdown') {
      const rewriteUrl = new URL(url)
      rewriteUrl.pathname = `${BASE_PATH ?? ''}/api/guides-md/${slug}`
      return NextResponse.rewrite(rewriteUrl)
    }

    const variantRewrite =
      !isMdSuffix && GUIDES_MARKDOWN_SLUGS.has(slug)
        ? forcedVariantRewrite(url, `/guides/${slug}`)
        : null
    if (variantRewrite) return variantRewrite
  }

  // Reference pages have no per-page markdown yet, so every reference .md is a guess.
  // Narrow this when per-page reference markdown ships, or it will 404 those files.
  if (pathname.endsWith('.md')) {
    return markdownNotFound(pathname)
  }

  if (!pathname.startsWith(REFERENCE_PATH)) {
    return NextResponse.next()
  }

  if (isbot(request.headers.get('user-agent'))) {
    let [, lib, maybeVersion, ...slug] = pathname.replace(REFERENCE_PATH, '').split('/')

    if (clientSdkIds.includes(lib)) {
      const version = /^v\d+$/.test(maybeVersion) ? maybeVersion : undefined
      if (!version) {
        slug = [maybeVersion, ...slug]
      }

      if (slug.length > 0) {
        const rewriteUrl = new URL(url)
        rewriteUrl.pathname = (BASE_PATH ?? '') + '/api/crawlers'
        return NextResponse.rewrite(rewriteUrl)
      }
    }
  }

  const [, lib, maybeVersion, ...slug] = pathname.replace(REFERENCE_PATH, '').split('/')

  if (lib === 'cli') {
    // Unknown sections fall through to the catch-all route, which 404s because
    // `dynamicParams = false` only pre-renders known reference roots.
    if (!isValidReferenceSection('cli', maybeVersion)) {
      return NextResponse.next()
    }
    const rewritePath = [REFERENCE_PATH, 'cli'].join('/')
    return NextResponse.rewrite(new URL(rewritePath, request.url))
  }

  // Spike (DOCS-1268): only the bare /reference/api needs normalizing now.
  // /reference/api/<slug> has its own statically generated page — don't
  // collapse it back to the monolith.
  if (lib === 'api' && !maybeVersion) {
    const rewritePath = [REFERENCE_PATH, 'api'].join('/')
    return NextResponse.rewrite(new URL(rewritePath, request.url))
  }

  if (lib?.startsWith('self-hosting-')) {
    if (!isValidReferenceSection(lib, maybeVersion)) {
      return NextResponse.next()
    }
    const rewritePath = [REFERENCE_PATH, lib].join('/')
    return NextResponse.rewrite(new URL(rewritePath, request.url))
  }

  if (clientSdkIds.includes(lib)) {
    const hasVersion = /^v\d+$/.test(maybeVersion)
    const version = hasVersion ? maybeVersion : REFERENCES[lib].versions[0]
    const section = hasVersion
      ? slug[0] === 'crawlers'
        ? slug[1]
        : slug[0]
      : maybeVersion === 'crawlers'
        ? slug[0]
        : maybeVersion

    if (!isValidReferenceSection(`${lib}-${version}`, section)) {
      return NextResponse.next()
    }

    const rewritePath = [REFERENCE_PATH, lib, hasVersion ? maybeVersion : null]
      .filter(Boolean)
      .join('/')
    return NextResponse.rewrite(new URL(rewritePath, request.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/', '/reference/:path*', '/guides/:path*'],
}
