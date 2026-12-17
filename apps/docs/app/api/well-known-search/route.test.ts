import { beforeEach, describe, expect, it, vi } from 'vitest'

const searchV2 = vi.fn()
vi.mock('../search_v2/route', () => ({ GET: searchV2 }))
vi.mock('@sentry/nextjs', () => ({ captureException: vi.fn() }))
vi.mock('~/lib/constants', () => ({ BASE_PATH: '/docs' }))

const { GET, OPTIONS } = await import('./route')

const strictRow = {
  slug: 'guides/auth/users',
  page_title: 'Users',
  excerpt: 'Manage\nusers   in your project.',
  score: 3500,
}
const trigramRow = { slug: 'guides/auth', page_title: 'Auth', excerpt: '', score: 450 }

const search = (params: string) =>
  GET(new Request(`https://supabase.com/docs/api/well-known-search?${params}`) as never)

const upstreamUrl = () => new URL(searchV2.mock.calls[0][0].url)

describe('GET /api/well-known-search', () => {
  beforeEach(() => {
    searchV2.mockReset()
  })

  it('formats the results as markdown with scores from 0 to 1', async () => {
    searchV2.mockResolvedValue(Response.json([strictRow, trigramRow]))

    const response = await search('q=users')

    expect(response.headers.get('content-type')).toBe('text/markdown; charset=utf-8')
    expect(response.headers.get('access-control-allow-origin')).toBe('*')
    expect(await response.text()).toBe(
      [
        '# Search results',
        '## /docs/guides/auth/users (score: 0.875)',
        '# Users',
        'Manage users in your project.',
        '---',
        '## /docs/guides/auth (score: 0.113)',
        '# Auth',
        '---',
      ].join('\n\n') + '\n'
    )
  })

  it('never goes above 1.000', async () => {
    searchV2.mockResolvedValue(Response.json([{ ...strictRow, score: 3999 }]))
    expect(await (await search('q=users')).text()).toContain('(score: 1.000)')
  })

  it('forwards q only, so search_v2 keeps its defaults', async () => {
    searchV2.mockResolvedValue(Response.json([]))

    await search('q=users&unrelated=1')

    expect(upstreamUrl().pathname).toBe('/docs/api/search_v2')
    expect([...upstreamUrl().searchParams]).toEqual([['q', 'users']])
  })

  it('forwards limit and content=true', async () => {
    searchV2.mockResolvedValue(Response.json([]))

    await search('q=users&limit=3&content=true')

    expect(Object.fromEntries(upstreamUrl().searchParams)).toEqual({
      q: 'users',
      limit: '3',
      content: 'true',
    })
  })

  it('inlines the content under the title, and skips pages without any', async () => {
    searchV2.mockResolvedValue(
      Response.json([
        { ...strictRow, content: '# Users\n\nBody.\n' },
        { ...trigramRow, content: null },
      ])
    )

    const text = await (await search('q=users&content=true')).text()

    expect(text).toContain(
      '# Users\n\nManage users in your project.\n\n# Users\n\nBody.\n\n---\n\n## /docs/guides/auth'
    )
    expect(text).toContain('# Auth\n\n---')
  })

  it('says so when nothing matches', async () => {
    searchV2.mockResolvedValue(Response.json([]))
    expect(await (await search('q=nothing')).text()).toBe('# Search results\n\nNo results found.\n')
  })

  it.each(['', 'q=', 'q=%20%20'])(
    'describes the endpoint when q is missing (%s)',
    async (params) => {
      const response = await search(params)

      expect(response.status).toBe(200)
      expect(response.headers.get('content-type')).toBe('text/markdown; charset=utf-8')
      expect(response.headers.get('access-control-allow-origin')).toBe('*')
      expect(await response.text()).toContain('https://supabase.com/.well-known/search?q=auth')
      expect(searchV2).not.toHaveBeenCalled()
    }
  )

  it('passes search_v2 errors through', async () => {
    searchV2.mockResolvedValue(Response.json({ error: 'db down' }, { status: 500 }))

    const response = await search('q=users')

    expect(response.status).toBe(500)
    expect(await response.json()).toEqual({ error: 'db down' })
    expect(response.headers.get('access-control-allow-origin')).toBe('*')
  })

  it('returns 500 when search_v2 throws', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    searchV2.mockRejectedValue(new Error('boom'))
    expect((await search('q=x')).status).toBe(500)
  })

  it('answers preflight requests', async () => {
    const response = await OPTIONS()
    expect(response.headers.get('access-control-allow-methods')).toBe('GET, OPTIONS')
  })
})
