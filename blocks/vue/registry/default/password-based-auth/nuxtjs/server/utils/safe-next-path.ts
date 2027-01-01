// `path` can be a full URL from the email template's `{{ .RedirectTo }}`.
// Only a path on this app's origin is kept, so `//example.com` returns the fallback.
export function safeNextPath(path: unknown, fallback: string, origin: string) {
  if (typeof path !== 'string') return fallback

  const relative = path.startsWith(`${origin}/`) ? path.slice(origin.length) : path
  if (!relative.startsWith('/')) return fallback

  try {
    const url = new URL(relative, origin)
    const result = `${url.pathname}${url.search}${url.hash}`
    // Dot segments can normalize into a protocol-relative path, such as `/x/..//evil.com`
    return url.origin === origin && !result.startsWith('//') ? result : fallback
  } catch {
    return fallback
  }
}
