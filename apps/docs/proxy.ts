import { clientSdkIds, REFERENCES } from '~/content/navigation.references'
import { legacyReferenceSlug } from '~/features/docs/Reference.legacySlug'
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

function normalizeReferenceSection(lib: string, version: string, section: string | undefined) {
  if (!section) return undefined
  return legacyReferenceSlug(lib, version, section) ?? section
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

export function proxy(request: NextRequest) {
  const url = new URL(request.url)
  const { pathname } = url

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
    const section = normalizeReferenceSection('cli', 'latest', maybeVersion)
    if (!isValidReferenceSection('cli', section)) {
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
    const section = normalizeReferenceSection(lib, 'latest', maybeVersion)
    if (!isValidReferenceSection(lib, section)) {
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

    const normalizedSection = normalizeReferenceSection(lib, version, section)
    if (!isValidReferenceSection(`${lib}-${version}`, normalizedSection)) {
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
  matcher: ['/reference/:path*', '/guides/:path*'],
}
