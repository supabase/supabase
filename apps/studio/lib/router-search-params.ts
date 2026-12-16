// Next-style search-param semantics for TanStack Router.
//
// TanStack's default `parseSearch`/`stringifySearch` are JSON-first: parsing
// coerces `"2"` → 2, `"true"` → true and JSON text → objects; stringifying
// JSON-encodes arrays/objects and wraps any string that happens to be valid
// JSON in quotes (`?flag=%22true%22`), and can never emit repeated keys.
// Studio was written against Next's pages-router semantics — every search
// value is a plain string, repeated keys become string arrays — so we
// implement those semantics here and hand them to `createRouter`.
//
// Must stay safe to run during SSR/prerender: no `window`/`document` access.

export type SearchRecord = Record<string, string | string[]>

// Collapse a URLSearchParams into Next's `query` shape: single occurrence →
// string, repeated key → string[] (in order of appearance). Keys suffixed with
// `[]` always decode into a `string[]` under the stripped base key so singleton
// arrays containing `,`, literal `%2C`, or leading `[` round-trip unambiguously.
export function searchParamsToRecord(params: URLSearchParams): SearchRecord {
  const result: SearchRecord = {}
  for (const [rawKey, value] of params.entries()) {
    const isArrayKey = rawKey.length > 2 && rawKey.endsWith('[]')
    const key = isArrayKey ? rawKey.slice(0, -2) : rawKey
    if (!Object.prototype.hasOwnProperty.call(result, key)) {
      result[key] = isArrayKey ? [value] : value
    } else {
      const existing = result[key]
      if (Array.isArray(existing)) {
        existing.push(value)
      } else {
        result[key] = [existing, value]
      }
    }
  }
  return result
}

// `searchStr` is the raw search string, with or without the leading `?`.
// URLSearchParams handles percent-decoding and `+`-as-space exactly like
// Next's pages router did. No JSON parsing, no type coercion.
export function parseSearch(searchStr: string): SearchRecord {
  if (!searchStr || searchStr === '?') return {}
  return searchParamsToRecord(new URLSearchParams(searchStr))
}

function serializeSearchValue(value: unknown): string | undefined {
  if (value === undefined || value === null) return undefined
  if (typeof value === 'object') return JSON.stringify(value)
  return String(value)
}

// Values are usually strings/string[] (round-tripped from `parseSearch`),
// but TanStack-native call sites may pass numbers/booleans/objects —
// serialize primitives with String() (never JSON-quoting strings) and plain
// objects via JSON.stringify(). null/undefined are omitted.
// Returns '' or a `?`-prefixed string, matching TanStack's contract.
export function stringifySearch(search: Record<string, unknown>): string {
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(search)) {
    if (value === undefined || value === null) continue
    if (Array.isArray(value)) {
      const serializedItems: string[] = []
      for (const item of value) {
        const serialized = serializeSearchValue(item)
        if (serialized !== undefined) serializedItems.push(serialized)
      }
      if (
        serializedItems.length === 1 &&
        (serializedItems[0].includes(',') ||
          serializedItems[0].includes('%2C') ||
          serializedItems[0].startsWith('['))
      ) {
        params.append(`${key}[]`, serializedItems[0])
      } else {
        for (const serialized of serializedItems) {
          params.append(key, serialized)
        }
      }
    } else {
      const serialized = serializeSearchValue(value)
      if (serialized !== undefined) params.append(key, serialized)
    }
  }
  const str = params.toString()
  return str ? `?${str}` : ''
}
