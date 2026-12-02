import { generateKeyPairSync } from 'node:crypto'
import { assertSpyCalls, restore, stub } from 'jsr:@std/testing/mock'

type DbCall = {
  method: string
  path: string
  search: string
  profile: string | null
  /** The Prefer header, e.g. "resolution=ignore-duplicates,return=minimal" for an upsert that skips existing rows. */
  prefer: string | null
  body: unknown
}
type DbHandler = (call: DbCall) => Response | unknown

/**
 * Stubs global fetch for PostgREST calls only. Handlers are keyed by "METHOD /table" or
 * "POST /rpc/fn"; return a Response (errors, 204s) or a value to send as 200 JSON.
 * supabase-js resolves global fetch per call, so this also catches clients built per request.
 */
export const stubDb = (handlers: Record<string, DbHandler>) => {
  const calls: DbCall[] = []
  const realFetch = globalThis.fetch
  const fetchStub = stub(globalThis, 'fetch', async (input: RequestInfo | URL, init?: RequestInit) => {
    const req = new Request(input, init)
    const url = new URL(req.url)
    if (!url.pathname.startsWith('/rest/v1/')) return realFetch(input, init)

    const text = await req.text()
    const call: DbCall = {
      method: req.method,
      path: url.pathname.replace('/rest/v1', ''),
      search: decodeURIComponent(url.search),
      profile: req.headers.get('accept-profile') ?? req.headers.get('content-profile'),
      prefer: req.headers.get('prefer'),
      body: text ? JSON.parse(text) : undefined,
    }
    calls.push(call)

    const handler = handlers[`${call.method} ${call.path}`]
    if (!handler) throw new Error(`Unexpected DB call: ${call.method} ${call.path}${call.search}`)
    const result = handler(call)
    return result instanceof Response ? result : Response.json(result)
  })
  return { calls, fetchStub }
}

/** PostgREST-shaped error body, so supabase-js surfaces it as `error`. */
export const pgError = (status: number, code: string, message: string) =>
  Response.json({ code, message, details: null, hint: null }, { status })