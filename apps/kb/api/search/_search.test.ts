import { beforeEach, describe, expect, it, vi } from 'vitest'

const rpc = vi.fn()
vi.mock('@supabase/supabase-js', () => ({ createClient: () => ({ rpc }) }))

const init = vi.fn()
const captureException = vi.fn()
const flush = vi.fn(async () => true)
vi.mock('@sentry/node', () => ({ init, captureException, flush }))

const { GET } = await import('./index.js')

const row = {
  page_title: 'Migrate from Heroku',
  slug: 'kb/guides/Migrate-From-Heroku',
  heading: 'Overview',
  heading_level: 2,
  excerpt: 'Move your database',
  score: 1,
}

const search = (params: string) => GET(new Request(`https://supabase.com/kb/api/search?${params}`))

describe('GET /api/search', () => {
  beforeEach(() => {
    rpc.mockReset()
    captureException.mockReset()
    flush.mockClear()
    vi.unstubAllGlobals()
  })

  it('rejects a missing or blank query', async () => {
    expect((await search('')).status).toBe(400)
    expect((await search('q=%20%20')).status).toBe(400)
    expect(rpc).not.toHaveBeenCalled()
  })

  it('maps rows to results and passes the limit through', async () => {
    rpc.mockResolvedValue({ data: [row], error: null })

    const response = await search('q=heroku&limit=3')

    expect(rpc).toHaveBeenCalledWith('search_kb', { query_text: 'heroku', match_limit: 3 })
    expect(await response.json()).toEqual([
      {
        title: 'Migrate from Heroku',
        href: 'https://supabase.com/kb/guides/Migrate-From-Heroku',
        heading: 'Overview',
        headingLevel: 2,
        excerpt: 'Move your database',
        score: 1,
      },
    ])
  })

  it.each([
    ['a plain query with a time', 'pg_cron job fails at 00:00:00', 'pg_cron job fails at 00:00:00'],
    [
      'a JS stack trace',
      'AuthApiError: Invalid Refresh Token: Refresh Token Not Found\n    at handleError (node_modules/@supabase/auth-js/dist/main/lib/fetch.js:68:11)',
      'Invalid Refresh Token: Refresh Token Not Found',
    ],
    [
      'a stack trace pasted into a search input',
      'Uncaught (in promise) AuthApiError: Invalid Refresh Token    at handleError (fetch.ts:68:11)    at async _handleRequest (fetch.ts:114:9)',
      'Invalid Refresh Token',
    ],
    [
      'a SQL editor error',
      'ERROR:  42P01: relation "public.todos" does not exist\nLINE 1: select * from todos',
      '42P01 or relation "public.todos" does not exist',
    ],
    [
      'an Edge Function error',
      'error: Uncaught (in promise) TypeError: Failed to fetch',
      'Failed to fetch',
    ],
    [
      'a Node error with an internal frame',
      'Error: connect ECONNREFUSED 127.0.0.1:5432    at TCPConnectWrap.afterConnect [as oncomplete] (node:net:1555:16)',
      'connect ECONNREFUSED 127.0.0.1:5432',
    ],
    [
      'an Auth error response',
      '{"code":400,"error_code":"user_already_exists","msg":"User already registered"}',
      'user_already_exists or User already registered',
    ],
    [
      'a JSON error',
      '{"code":"PGRST106","details":null,"hint":null,"message":"The schema must be one of the following: public"}',
      'PGRST106 or The schema must be one of the following: public',
    ],
    [
      'a logged JS error object',
      `{ code: '42501', details: null, hint: null, message: 'new row violates row-level security policy for table "profiles"' }`,
      '42501 or new row violates row-level security policy for table "profiles"',
    ],
    [
      'a Python error',
      `postgrest.exceptions.APIError: {'code': 'PGRST116', 'details': 'The result contains 0 rows', 'hint': None, 'message': 'JSON object requested, multiple (or no) rows returned'}`,
      'PGRST116 or JSON object requested, multiple (or no) rows returned',
    ],
  ])('searches %s by its error text', async (_, q, expected) => {
    rpc.mockResolvedValue({ data: [], error: null })
    await search(`q=${encodeURIComponent(q)}`)
    expect(rpc).toHaveBeenCalledWith('search_kb', { query_text: expected, match_limit: 10 })
  })

  it('searches again without quoted names when no strict match comes back', async () => {
    rpc
      .mockResolvedValueOnce({ data: [{ ...row, score: 2003 }], error: null })
      .mockResolvedValueOnce({ data: [{ ...row, heading: 'Fix', score: 3400 }], error: null })

    const response = await search(`q=${encodeURIComponent('column "user_id" does not exist')}`)

    expect(rpc).toHaveBeenLastCalledWith('search_kb', {
      query_text: 'column does not exist',
      match_limit: 10,
    })
    expect(await response.json()).toMatchObject([{ heading: 'Fix', score: 3400 }])
  })

  it.each([
    ['a strict first match', 'column "user_id" does not exist', 3100],
    ['a phrase search', '"security definer" functions in rls policies', 2003],
    ['a short quoted search', '"pgbouncer" timeout', 2003],
  ])('does not search again after %s', async (_, q, score) => {
    rpc.mockResolvedValue({ data: [{ ...row, score }], error: null })
    await search(`q=${encodeURIComponent(q)}`)
    expect(rpc).toHaveBeenCalledTimes(1)
  })

  it('keeps the first results when the second search is not better', async () => {
    rpc
      .mockResolvedValueOnce({ data: [{ ...row, heading: 'First', score: 2003 }], error: null })
      .mockResolvedValueOnce({ data: [{ ...row, heading: 'Second', score: 1500 }], error: null })

    const response = await search(`q=${encodeURIComponent('column "user_id" does not exist')}`)

    expect(await response.json()).toMatchObject([{ heading: 'First' }])
  })

  it('reads an unclosed string of backslashes without backtracking', async () => {
    rpc.mockResolvedValue({ data: [], error: null })
    const start = performance.now()
    await search(`q=${encodeURIComponent(`message:"${'\\'.repeat(40)}`)}`)
    expect(performance.now() - start).toBeLessThan(1000)
  })

  it('defaults the limit to 10 when invalid', async () => {
    rpc.mockResolvedValue({ data: [], error: null })
    await search('q=x&limit=abc')
    expect(rpc).toHaveBeenCalledWith('search_kb', { query_text: 'x', match_limit: 10 })
  })

  it('returns 500 and reports to Sentry when the query fails', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    rpc.mockResolvedValue({ data: null, error: { message: 'boom' } })

    expect((await search('q=x')).status).toBe(500)
    expect(captureException).toHaveBeenCalledWith(
      new Error('boom'),
      expect.objectContaining({
        tags: { route: 'kb-search' },
        extra: expect.objectContaining({ query: 'x', limit: 10 }),
      })
    )
    expect(flush).toHaveBeenCalled()
  })

  it('returns 500 and reports to Sentry when the request throws', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const thrown = new Error('network down')
    rpc.mockRejectedValue(thrown)

    expect((await search('q=x')).status).toBe(500)
    expect(captureException).toHaveBeenCalledWith(
      thrown,
      expect.objectContaining({ tags: { route: 'kb-search' } })
    )
    expect(flush).toHaveBeenCalled()
  })

  it('does not report successful searches', async () => {
    rpc.mockResolvedValue({ data: [], error: null })
    await search('q=x')
    expect(captureException).not.toHaveBeenCalled()
  })

  it('includes markdown content, or null when it cannot be fetched', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    rpc.mockResolvedValue({ data: [row, { ...row, slug: 'kb/guides/missing' }], error: null })
    const fetch = vi.fn(async (url: string) =>
      url.endsWith('missing.md') ? new Response('', { status: 404 }) : new Response('# Heroku')
    )
    vi.stubGlobal('fetch', fetch)

    const results = await (await search('q=x&content=true')).json()

    expect(fetch).toHaveBeenCalledWith('https://supabase.com/kb/guides/Migrate-From-Heroku.md')
    expect(results.map((r: { content: string | null }) => r.content)).toEqual(['# Heroku', null])
  })
})

describe('Sentry setup', () => {
  beforeEach(() => {
    init.mockClear()
    vi.unstubAllEnvs()
    vi.resetModules()
  })

  it('skips Sentry under vercel dev', async () => {
    vi.stubEnv('VERCEL_ENV', 'development')
    await import('./index.js')
    expect(init).not.toHaveBeenCalled()
  })

  it('sets up Sentry on deployments, labeled with the Vercel environment', async () => {
    vi.stubEnv('VERCEL_ENV', 'preview')
    await import('./index.js')
    expect(init).toHaveBeenCalledWith(expect.objectContaining({ environment: 'preview' }))
  })
})
