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
