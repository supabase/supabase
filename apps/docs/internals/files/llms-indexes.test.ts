import { describe, expect, it } from 'vitest'

import { buildDocsIndex, buildLlmsIndexes } from './llms-indexes'

const BASE_URL = 'https://supabase.com'

describe('buildLlmsIndexes', () => {
  it('lists each guide page in its section index, linked to its markdown', () => {
    const indexes = buildLlmsIndexes(
      [
        { link: 'guides/auth', title: 'Auth' },
        { link: 'guides/auth/quickstarts/nextjs', title: 'Use Supabase Auth with Next.js' },
        { link: 'guides/storage/uploads', title: 'Uploads' },
      ],
      {
        baseUrl: BASE_URL,
        areaTitles: {},
        markdownGuides: new Set(['auth', 'auth/quickstarts/nextjs', 'storage/uploads']),
      }
    )

    const auth = indexes.find((index) => index.path === 'guides/auth')
    expect(indexes.map((index) => index.path)).toEqual(['guides/auth', 'guides/storage'])
    expect(auth?.content).toContain('- [Auth](https://supabase.com/docs/guides/auth.md)\n')
    expect(auth?.content).toContain(
      '- [Use Supabase Auth with Next.js](https://supabase.com/docs/guides/auth/quickstarts/nextjs.md)\n'
    )
    expect(auth?.content).not.toContain('uploads')
  })

  it('links a guide page to its HTML page when it has no markdown version', () => {
    const [graphql] = buildLlmsIndexes([{ link: 'guides/graphql/api', title: 'GraphQL API' }], {
      baseUrl: BASE_URL,
      areaTitles: {},
      markdownGuides: new Set(),
    })

    expect(graphql.content).toContain(
      '- [GraphQL API](https://supabase.com/docs/guides/graphql/api)\n'
    )
  })

  it('titles a guide section index after its landing page, with an llms.txt structure', () => {
    const [ai] = buildLlmsIndexes(
      [
        { link: 'guides/ai', title: 'AI & Vectors' },
        { link: 'guides/ai/concepts', title: 'Concepts' },
      ],
      { baseUrl: BASE_URL, areaTitles: {}, markdownGuides: new Set(['ai', 'ai/concepts']) }
    )

    expect(ai.title).toBe('Supabase AI & Vectors guides')
    expect(ai.content).toBe(
      [
        '# Supabase AI & Vectors guides',
        '',
        '> Every page in the Supabase AI & Vectors guides.',
        '',
        '## Pages',
        '',
        '- [AI & Vectors](https://supabase.com/docs/guides/ai.md)',
        '- [Concepts](https://supabase.com/docs/guides/ai/concepts.md)',
        '',
      ].join('\n')
    )
  })

  it('does not repeat Supabase when the landing page title already starts with it', () => {
    const [platform] = buildLlmsIndexes([{ link: 'guides/platform', title: 'Supabase Platform' }], {
      baseUrl: BASE_URL,
      areaTitles: {},
      markdownGuides: new Set(),
    })

    expect(platform.title).toBe('Supabase Platform guides')
  })

  it('titles a guide section without a landing page after its slug', () => {
    const [database] = buildLlmsIndexes([{ link: 'guides/database/tables', title: 'Tables' }], {
      baseUrl: BASE_URL,
      areaTitles: {},
      markdownGuides: new Set(),
    })

    expect(database.title).toBe('Supabase Database guides')
  })

  it('gives each older SDK version its own reference index, titled from the area titles', () => {
    const indexes = buildLlmsIndexes(
      [
        { link: 'reference/javascript/select', title: 'Fetch data' },
        { link: 'reference/javascript/v1/select', title: 'Fetch data', version: 'v1' },
      ],
      {
        baseUrl: BASE_URL,
        areaTitles: { 'reference/javascript': 'JavaScript' },
        markdownGuides: new Set(),
      }
    )

    expect(indexes.map((index) => [index.path, index.title])).toEqual([
      ['reference/javascript', 'Supabase JavaScript reference'],
      ['reference/javascript/v1', 'Supabase JavaScript reference v1'],
    ])
    expect(indexes[0].content).toContain(
      '- [Fetch data](https://supabase.com/docs/reference/javascript/select)\n'
    )
    expect(indexes[1].content).toMatch(
      /^# Supabase JavaScript reference v1\n\n> Every section of the Supabase JavaScript reference v1\.\n/
    )
    expect(indexes[1].content).toContain(
      '- [Fetch data](https://supabase.com/docs/reference/javascript/v1/select)\n'
    )
  })

  it('prefixes a page title with its parent section, so repeated titles stay distinct', () => {
    const [js] = buildLlmsIndexes(
      [
        {
          link: 'reference/javascript/file-buckets-createbucket',
          title: 'createBucket',
          parentTitle: 'File Buckets',
        },
        {
          link: 'reference/javascript/vector-buckets-createbucket',
          title: 'createBucket',
          parentTitle: 'Vector Buckets',
        },
        { link: 'reference/javascript/initializing', title: 'Initializing' },
      ],
      { baseUrl: BASE_URL, areaTitles: {}, markdownGuides: new Set() }
    )

    expect(js.content).toContain(
      [
        '- [File Buckets: createBucket](https://supabase.com/docs/reference/javascript/file-buckets-createbucket)',
        '- [Vector Buckets: createBucket](https://supabase.com/docs/reference/javascript/vector-buckets-createbucket)',
        '- [Initializing](https://supabase.com/docs/reference/javascript/initializing)',
      ].join('\n')
    )
  })
})

describe('buildDocsIndex', () => {
  const index = (path: string, title: string) => ({ path, title, content: '' })

  it('links each area index as .txt under its heading, sorted by path', () => {
    const root = buildDocsIndex(
      [
        index('reference/javascript', 'Supabase JavaScript reference'),
        index('guides/storage', 'Supabase Storage guides'),
        index('reference/cli', 'Supabase CLI reference'),
        index('guides/auth', 'Supabase Auth guides'),
      ],
      [
        {
          title: 'Supabase CLI Reference',
          url: 'https://supabase.com/docs/markdown/reference/cli.md',
        },
      ],
      BASE_URL
    )

    expect(root).toMatch(/^# Supabase Documentation\n\n> /)
    expect(root).toContain(
      [
        '## Guides',
        '',
        '- [Supabase Auth guides](https://supabase.com/docs/llms/guides/auth.txt)',
        '- [Supabase Storage guides](https://supabase.com/docs/llms/guides/storage.txt)',
        '',
        '## Reference',
        '',
        '- [Supabase CLI reference](https://supabase.com/docs/llms/reference/cli.txt)',
        '- [Supabase JavaScript reference](https://supabase.com/docs/llms/reference/javascript.txt)',
        '',
      ].join('\n')
    )
    expect(root).toContain(
      '- [Supabase CLI Reference](https://supabase.com/docs/markdown/reference/cli.md)\n'
    )
  })

  it('refuses an index that has no heading in the root', () => {
    expect(() => buildDocsIndex([index('blog/posts', 'Blog')], [], BASE_URL)).toThrow('blog/posts')
  })
})
