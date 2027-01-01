export const safeNextPath = (path: unknown, fallback = '/', origin?: string) => {
  if (typeof path !== 'string') return fallback

  const currentOrigin = origin ?? window.location.origin
  // A full URL on this origin, such as an email template's `{{ .RedirectTo }}`, becomes a path
  const relative = path.startsWith(`${currentOrigin}/`) ? path.slice(currentOrigin.length) : path
  if (!relative.startsWith('/')) return fallback

  try {
    const url = new URL(relative, currentOrigin)
    const result = `${url.pathname}${url.search}${url.hash}`
    // Dot segments can normalize into a protocol-relative path, such as `/x/..//evil.com`
    return url.origin === currentOrigin && !result.startsWith('//') ? result : fallback
  } catch {
    return fallback
  }
}
