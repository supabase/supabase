/**
 * Maps legacy reference section slugs that are still published or linked to
 * their canonical slugs. Shared by the docs proxy and the crawler renderer so
 * browsers and crawlers resolve the same URLs.
 */
export function legacyReferenceSlug(lib: string, version: string, slug?: string) {
  if (!slug) return 'introduction'

  const legacySlug = slug.toLowerCase()
  if (legacySlug === 'start') return 'introduction'
  if (lib === 'swift' && version === 'v2' && legacySlug === 'get-user') return 'auth-getuser'
  if (version !== 'v2' || (lib !== 'javascript' && lib !== 'dart')) return undefined
  if (legacySlug === 'admin-api') return 'auth-admin'
  if (legacySlug === 'get-user') return lib === 'dart' ? 'auth-currentuser' : 'auth-getuser'
  if (legacySlug.startsWith('storage-from-')) {
    return `file-buckets-${legacySlug.slice('storage-from-'.length)}`
  }
  if (legacySlug.startsWith('storage-')) {
    return `file-buckets-${legacySlug.slice('storage-'.length)}`
  }
  return undefined
}

/**
 * Resolves a requested section slug to a canonical slug in `slugs`, using the
 * same rules for the browser proxy and the crawler renderer: an exact match
 * first, then a legacy alias, then a unique `-<slug>` suffix match for bare
 * JavaScript and Dart v2 filter and modifier names. Unknown or ambiguous slugs
 * resolve to undefined.
 */
export function resolveReferenceSectionSlug(
  lib: string,
  version: string,
  slugs: Iterable<string>,
  slug?: string
): string | undefined {
  const candidates = Array.from(slugs)
  if (slug && candidates.includes(slug)) return slug

  const legacySlug = slug?.toLowerCase()
  const replacement = legacyReferenceSlug(lib, version, legacySlug)
  if (replacement) {
    return candidates.find((candidate) => candidate.toLowerCase() === replacement)
  }

  if (legacySlug && version === 'v2' && (lib === 'javascript' || lib === 'dart')) {
    const matches = candidates.filter((candidate) =>
      candidate.toLowerCase().endsWith(`-${legacySlug}`)
    )
    if (matches.length === 1) return matches[0]
  }

  return undefined
}
