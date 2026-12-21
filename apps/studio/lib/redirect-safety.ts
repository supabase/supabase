// Used before navigating the browser (`window.location.href = …`) to a server-supplied redirect
// URL, in both the API authorization and OAuth app authorization consent flows.
//
// Custom schemes (`cursor://…`) are legitimate for desktop and MCP clients, so block the schemes
// that can execute script or render attacker content instead of allowlisting.
const UNSAFE_REDIRECT_PROTOCOLS = new Set(['javascript:', 'data:', 'vbscript:'])

/** False for redirect URIs that can't be parsed or use a scheme that runs script when navigated to. */
export function isSafeRedirectUri(redirectUri: string | null | undefined): boolean {
  if (!redirectUri) return false
  try {
    return !UNSAFE_REDIRECT_PROTOCOLS.has(new URL(redirectUri).protocol)
  } catch {
    return false
  }
}
