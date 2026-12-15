import { describe, expect, it } from 'vitest'

import { buildLlmsIndexes } from './llms-indexes'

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
    const [auth] = buildLlmsIndexes(
      [
        { link: 'guides/auth', title: 'Auth' },
        { link: 'guides/auth/passwords', title: 'Password-based Auth' },
      ],
      { baseUrl: BASE_URL, areaTitles: {}, markdownGuides: new Set(['auth', 'auth/passwords']) }
    )

    expect(auth.title).toBe('Supabase Auth guides')
    expect(auth.content).toBe(
      [
        '# Supabase Auth guides',
        '',
        '> Every page in the Supabase Auth guides.',
        '',
        '## Pages',
        '',
        '- [Auth](https://supabase.com/docs/guides/auth.md)',
        '- [Password-based Auth](https://supabase.com/docs/guides/auth/passwords.md)',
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

  it('titles reference indexes from the area titles, naming older versions', () => {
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

    expect(indexes.map((index) => index.title)).toEqual([
      'Supabase JavaScript reference',
      'Supabase JavaScript reference v1',
    ])
    expect(indexes[1].content).toMatch(
      /^# Supabase JavaScript reference v1\n\n> Every section of the Supabase JavaScript reference v1\.\n/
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

  it('gives each older SDK version its own reference index', () => {
    const indexes = buildLlmsIndexes(
      [
        { link: 'reference/javascript/select', title: 'Fetch data' },
        { link: 'reference/javascript/v1/select', title: 'Fetch data', version: 'v1' },
      ],
      { baseUrl: BASE_URL, areaTitles: {}, markdownGuides: new Set() }
    )

    expect(indexes.map((index) => [index.path, index.content])).toEqual([
      [
        'reference/javascript',
        expect.stringContaining(
          '- [Fetch data](https://supabase.com/docs/reference/javascript/select)\n'
        ),
      ],
      [
        'reference/javascript/v1',
        expect.stringContaining(
          '- [Fetch data](https://supabase.com/docs/reference/javascript/v1/select)\n'
        ),
      ],
    ])
  })
})
