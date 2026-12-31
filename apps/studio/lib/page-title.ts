export interface StudioPageTitleParts {
  entity?: string
  section?: string
  surface?: string
  project?: string
  org?: string
  brand?: string
}

export const STUDIO_PAGE_TITLE_SEPARATOR = ' | '
const MAX_SEGMENT_LENGTH = 60
const titleSegmenter =
  typeof Intl.Segmenter === 'function'
    ? new Intl.Segmenter(undefined, { granularity: 'grapheme' })
    : undefined

const normalizeTitleSegment = (value?: string) => {
  if (value === undefined) return undefined

  const normalized = value.trim().replace(/\s+/g, ' ')
  if (normalized.length === 0) return undefined

  if (normalized.length <= MAX_SEGMENT_LENGTH) return normalized

  const characters = titleSegmenter
    ? Array.from(titleSegmenter.segment(normalized), ({ segment }) => segment)
    : Array.from(normalized)
  if (characters.length <= MAX_SEGMENT_LENGTH) return normalized
  return `${characters
    .slice(0, MAX_SEGMENT_LENGTH - 1)
    .join('')
    .trimEnd()}…`
}

const joinTitleSegments = (orderedParts: Array<string | undefined>) => {
  const segments: string[] = []

  orderedParts.forEach((part) => {
    const segment = normalizeTitleSegment(part)
    if (!segment) return

    const lastSegment = segments[segments.length - 1]
    if (lastSegment !== undefined && lastSegment.toLowerCase() === segment.toLowerCase()) return

    segments.push(segment)
  })

  return segments.join(STUDIO_PAGE_TITLE_SEPARATOR)
}

const telemetryTitlesByPageTitle = new Map<string, string>()

export const buildStudioPageTitle = (parts: StudioPageTitleParts) => {
  const pageTitle = joinTitleSegments([
    parts.entity,
    parts.section,
    parts.surface,
    parts.project,
    parts.org,
    parts.brand,
  ])
  telemetryTitlesByPageTitle.set(
    pageTitle,
    joinTitleSegments([parts.section, parts.surface, parts.brand])
  )

  return pageTitle
}

// Customers name the entity, project and org, so analytics gets the title without them. A title
// this file did not build may hold any of the three and resolves to the brand alone.
export const toTelemetryPageTitle = (pageTitle: string) =>
  telemetryTitlesByPageTitle.get(pageTitle) ?? 'Supabase'
