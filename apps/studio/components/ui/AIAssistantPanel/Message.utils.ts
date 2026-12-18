import { untrustedSql } from '@supabase/pg-meta'
import { z, type SafeParseReturnType } from 'zod'

// Splits markdown into alternating [plain, code, plain, code, ...] segments.
// Odd-indexed segments are already inside code spans/fences and should be left alone.
const CODE_SEGMENT_REGEX = /(```[\s\S]*?```|`[^`]*`)/g

// Matches bare placeholder URLs like https://xxx/<project-ref>/... outside markdown link
// syntax. Stops at whitespace, ), or ] to avoid consuming link delimiters. Trailing prose
// punctuation is stripped in the replacement callback below.
const PLACEHOLDER_URL_REGEX = /(?<!\()https?:\/\/[^\s)\]]*<[a-z][a-z0-9]*(?:-[a-z0-9]+)*>[^\s)\]]*/g

/**
 * Wraps bare URLs containing <placeholder> patterns in backticks so they render in
 * code font, regardless of whether the LLM remembered to wrap them.
 */
export function wrapPlaceholderUrls(markdown: string): string {
  if (!markdown.includes('<')) return markdown
  const segments = markdown.split(CODE_SEGMENT_REGEX)
  return segments
    .map((segment, i) => {
      if (i % 2 === 1) return segment
      return segment.replace(PLACEHOLDER_URL_REGEX, (url) => {
        const trailingPunct = url.match(/[.,;:!?'"]+$/)?.[0] ?? ''
        const cleanUrl = url.slice(0, url.length - trailingPunct.length)
        return `\`${cleanUrl}\`` + trailingPunct
      })
    })
    .join('')
}

// [Joshen] From https://github.com/remarkjs/react-markdown/blob/fda7fa560bec901a6103e195f9b1979dab543b17/lib/index.js#L425
export function defaultUrlTransform(value: string) {
  const safeProtocol = /^(https?|ircs?|mailto|xmpp)$/i
  const colon = value.indexOf(':')
  const questionMark = value.indexOf('?')
  const numberSign = value.indexOf('#')
  const slash = value.indexOf('/')

  if (
    // If there is no protocol, it’s relative.
    colon === -1 ||
    // If the first colon is after a `?`, `#`, or `/`, it’s not a protocol.
    (slash !== -1 && colon > slash) ||
    (questionMark !== -1 && colon > questionMark) ||
    (numberSign !== -1 && colon > numberSign) ||
    // It is a protocol, it should be allowed.
    safeProtocol.test(value.slice(0, colon))
  ) {
    return value
  }

  return ''
}

const SUPABASE_ORIGIN = 'https://supabase.com'

/** Where this Studio is served: `basePath` has no trailing slash and is empty when unset. */
export type StudioLocation = { origin: string; basePath: string }

/**
 * - `in-app`: a route of this Studio, navigated client-side in the same tab.
 * - `trusted`: a Supabase page outside this Studio, opened in a new tab.
 * - `external`: anything else, which needs confirmation before navigating.
 *
 * `href` is the normalized URL that was validated, so it is what gets rendered.
 */
export type AssistantLink =
  | { kind: 'in-app'; href: string }
  | { kind: 'trusted'; href: string }
  | { kind: 'external' }

const EXTERNAL_LINK: AssistantLink = { kind: 'external' }

function parseUrl(url: string, base?: string): URL | null {
  try {
    return new URL(url, base)
  } catch {
    return null
  }
}

function isHttpUrlWithoutCredentials(url: URL): boolean {
  return (
    (url.protocol === 'https:' || url.protocol === 'http:') &&
    url.username === '' &&
    url.password === ''
  )
}

// Returns null when `pathname` is outside `basePath`.
function stripBasePath(pathname: string, basePath: string): string | null {
  if (basePath === '') return pathname
  if (pathname === basePath) return '/'
  if (pathname.startsWith(`${basePath}/`)) return pathname.slice(basePath.length)
  return null
}

// In-app navigation removes the origin and base path, so a route path beginning with `//` would
// become a protocol-relative URL pointing at another host. Parsing has already turned
// backslashes into slashes and resolved dot segments, so `/.//host` and `/\host` arrive here as
// `//host`.
function isProtocolRelativePath(path: string): boolean {
  return path.startsWith('//')
}

/**
 * Classifies a model-authored link by where it leads relative to this Studio.
 * Every decision is made on the parsed URL, never on the raw string.
 */
export function classifyAssistantLink(href: string, studio: StudioLocation): AssistantLink {
  const absolute = parseUrl(href)

  if (absolute === null) {
    // Of the relative forms, only a path-absolute reference names a Studio route. Forms that
    // resolve to another host (`//host`, `/\host`) fail the origin comparison.
    if (!href.startsWith('/')) return EXTERNAL_LINK

    const parsed = parseUrl(href, studio.origin)
    if (
      parsed === null ||
      !isHttpUrlWithoutCredentials(parsed) ||
      parsed.origin !== studio.origin
    ) {
      return EXTERNAL_LINK
    }

    // Studio code treats a path as router-relative but tolerates a leading base path, as
    // `splitInternalUrl` does, so `/project/x` and `${basePath}/project/x` are the same route.
    const studioPath = stripBasePath(parsed.pathname, studio.basePath) ?? parsed.pathname
    if (isProtocolRelativePath(studioPath)) return EXTERNAL_LINK
    return {
      kind: 'in-app',
      href: `${studio.origin}${studio.basePath}${studioPath}${parsed.search}${parsed.hash}`,
    }
  }

  if (!isHttpUrlWithoutCredentials(absolute)) return EXTERNAL_LINK

  const absolutePath = stripBasePath(absolute.pathname, studio.basePath)
  if (absolute.origin === studio.origin && absolutePath !== null) {
    if (isProtocolRelativePath(absolutePath)) return EXTERNAL_LINK
    return { kind: 'in-app', href: absolute.href }
  }

  // Includes the hosted dashboard when this Studio is another deployment. It opens in a new tab
  // so this Studio's tab never navigates away to it.
  if (absolute.origin === SUPABASE_ORIGIN) {
    return { kind: 'trusted', href: absolute.href }
  }

  return EXTERNAL_LINK
}

const chartArgsSchema = z
  .object({
    view: z.enum(['table', 'chart']).optional(),
    xKey: z.string().optional(),
    xAxis: z.string().optional(),
    yKey: z.string().optional(),
    yAxis: z.string().optional(),
  })
  .passthrough()

const chartArgsFieldSchema = z.preprocess((value) => {
  if (!value || typeof value !== 'object') return undefined
  if (Array.isArray(value)) return value[0]
  return value
}, chartArgsSchema.optional())

const executeSqlChartResultSchema = z
  .object({
    sql: z.string().optional(),
    label: z.string().optional(),
    isWriteQuery: z.boolean().optional(),
    chartConfig: chartArgsFieldSchema,
    config: chartArgsFieldSchema,
  })
  .passthrough()
  .transform(({ sql, label, isWriteQuery, chartConfig, config }) => {
    const chartArgs = chartConfig ?? config

    return {
      sql: untrustedSql(sql ?? ''),
      label,
      isWriteQuery,
      view: chartArgs?.view,
      xAxis: chartArgs?.xKey ?? chartArgs?.xAxis,
      yAxis: chartArgs?.yKey ?? chartArgs?.yAxis,
    }
  })

export function parseExecuteSqlChartResult(
  input: unknown
): SafeParseReturnType<unknown, z.infer<typeof executeSqlChartResultSchema>> {
  return executeSqlChartResultSchema.safeParse(input)
}

export const deployEdgeFunctionInputSchema = z
  .object({
    code: z.string().min(1),
    name: z.string().trim().optional(),
    slug: z.string().trim().optional(),
    functionName: z.string().trim().optional(),
    label: z.string().optional(),
  })
  .passthrough()
  .transform((data) => {
    const rawName = data.functionName ?? data.name ?? data.slug
    const trimmedName = rawName?.trim()
    const functionName = trimmedName && trimmedName.length > 0 ? trimmedName : 'my-function'

    const rawLabel = data.label ?? rawName
    const trimmedLabel = rawLabel?.trim()
    const label = trimmedLabel && trimmedLabel.length > 0 ? trimmedLabel : 'Edge Function'

    return {
      code: data.code,
      functionName,
      label,
    }
  })

export const rateMessageResponseSchema = z.object({
  category: z.enum([
    'sql_generation',
    'schema_design',
    'rls_policies',
    'edge_functions',
    'database_optimization',
    'debugging',
    'general_help',
    'other',
  ]),
})

export type RateMessageResponse = z.infer<typeof rateMessageResponseSchema>
