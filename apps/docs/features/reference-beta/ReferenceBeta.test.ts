import { readdir, readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { REFERENCE_BETA_DIRECTORY } from '~/lib/docs'
import { describe, expect, it } from 'vitest'

import { renderSchemas } from '../../scripts/federated-reference/generate-schema'
import { definitionFrontmatterSchema, libraryIndexFrontmatterSchema } from './ReferenceBeta.schema'
import {
  buildNavigationMenu,
  definitionLabels,
  getDefinitions,
  getLibrary,
  getLibrarySlugs,
  getNeighborLinks,
  getReferenceBetaStaticParams,
  groupByCategory,
  parameterLabels,
  passingLabel,
  splitDeprecationNotice,
  type Library,
} from './ReferenceBeta.utils'

describe('reference-beta content', () => {
  it('has a valid index and valid definitions for every library', async () => {
    const slugs = await getLibrarySlugs()
    expect(slugs.length).toBeGreaterThan(0)

    for (const slug of slugs) {
      // These throw, naming the file and the problem, on invalid frontmatter.
      const library = await getLibrary(slug)
      expect(library, slug.join('/')).toBeDefined()
      await getDefinitions(library!)
    }
  })

  it('generates a static path for every library and definition', async () => {
    const params = (await getReferenceBetaStaticParams()).map(({ slug }) => slug.join('/'))
    expect(params).toContain('server')

    // Definitions are fetched at build time and git-ignored, so there may be none.
    const files = await readdir(join(REFERENCE_BETA_DIRECTORY, 'server', 'definitions')).catch(
      () => []
    )
    for (const file of files.filter((file) => file.endsWith('.md'))) {
      expect(params).toContain(`server/${file.replace(/\.md$/, '')}`)
    }
  })
})

describe('groupByCategory', () => {
  const definition = (id: string, category: string) =>
    ({ meta: { id, category, title: id } }) as Parameters<typeof groupByCategory>[0][number]

  it('orders listed categories first, then the rest alphabetically', () => {
    const grouped = groupByCategory(
      [definition('a', 'errors'), definition('b', 'types'), definition('c', 'middleware')],
      ['middleware']
    )
    expect(grouped.map(({ category }) => category)).toEqual(['middleware', 'errors', 'types'])
  })
})

describe('buildNavigationMenu', () => {
  const definition = (id: string, category: string, subcategory?: string) =>
    ({ meta: { id, category, subcategory, title: id } }) as Parameters<
      typeof groupByCategory
    >[0][number]
  const library = { slug: ['js'], meta: { title: 'JS' }, content: '' } as Library

  it('nests definitions with a subcategory inside their category', () => {
    const menu = buildNavigationMenu(library, [
      definition('select', 'Database'),
      definition('eq', 'Database', 'Filters'),
      definition('neq', 'Database', 'Filters'),
      definition('order', 'Database', 'Modifiers'),
      definition('eq-auth', 'Auth', 'Filters'),
    ])

    expect(menu.items).toEqual([
      { name: 'Introduction', url: '/reference-beta/js' },
      {
        name: 'Auth',
        items: [
          { name: 'Filters', items: [{ name: 'eq-auth', url: '/reference-beta/js/eq-auth' }] },
        ],
      },
      {
        name: 'Database',
        items: [
          { name: 'select', url: '/reference-beta/js/select' },
          {
            name: 'Filters',
            items: [
              { name: 'eq', url: '/reference-beta/js/eq' },
              { name: 'neq', url: '/reference-beta/js/neq' },
            ],
          },
          { name: 'Modifiers', items: [{ name: 'order', url: '/reference-beta/js/order' }] },
        ],
      },
    ])
  })

  it('marks deprecated definitions, unless the library hides that label', () => {
    const old = definition('old', 'Auth')
    const deprecated = { ...old, meta: { ...old.meta, deprecated: true } }
    const auth = (from: Library) => buildNavigationMenu(from, [deprecated]).items[1].items?.[0]

    expect(auth(library)).toMatchObject({ name: 'old', isDeprecated: true })
    expect(
      auth({ ...library, meta: { ...library.meta, hidden_labels: ['deprecated'] } })
    ).toMatchObject({ isDeprecated: false })
  })
})

describe('labels', () => {
  const none = new Set<string>()
  const method = { stability: 'stable', deprecated: false } as const

  it('shows required or optional, and deprecated', () => {
    expect(parameterLabels({ name: 'a', required: true }, none)).toEqual(['required'])
    expect(parameterLabels({ name: 'a', required: false, deprecated: true }, none)).toEqual([
      'optional',
      'deprecated',
    ])
    expect(definitionLabels({ ...method, stability: 'beta', deprecated: true }, none)).toEqual([
      'beta',
      'deprecated',
    ])
    expect(definitionLabels(method, none)).toEqual([])
  })

  it('shows nullable apart from required', () => {
    expect(parameterLabels({ name: 'a', required: true, nullable: true }, none)).toEqual([
      'required',
      'nullable',
    ])
  })

  it('shows what kind of member a property is, and where it is inherited from', () => {
    expect(
      parameterLabels(
        {
          name: 'a',
          required: true,
          static: true,
          readonly: true,
          inherited: true,
          inherited_from: 'Base',
        },
        none
      )
    ).toEqual(['required', 'static', 'readonly', 'inherited from Base'])
    expect(
      parameterLabels({ name: 'a', required: false, abstract: true, extension: true }, none)
    ).toEqual(['optional', 'abstract', 'extension'])
  })

  it('shows no required or optional label on an enum case', () => {
    expect(parameterLabels({ name: 'auto', required: false, location: 'case' }, none)).toEqual([])
  })

  it('shows what kind of method it is', () => {
    expect(
      definitionLabels(
        { ...method, static: true, async: true, abstract: true, extension: true },
        none
      )
    ).toEqual(['static', 'abstract', 'async', 'extension'])
    expect(definitionLabels({ ...method, inherited: true }, none)).toEqual(['inherited'])
  })

  it('shows how a parameter is matched, except the usual either-or', () => {
    expect(passingLabel({ passing: 'named' })).toBe('named')
    expect(passingLabel({ passing: 'positional' })).toBe('positional')
    expect(passingLabel({ passing: 'positional_or_named' })).toBeUndefined()
    expect(passingLabel({})).toBeUndefined()
  })

  it('leaves out the labels a library hides', () => {
    const hidden = new Set(['optional', 'deprecated', 'inherited', 'async'])
    expect(parameterLabels({ name: 'a', required: false }, hidden)).toEqual([])
    expect(parameterLabels({ name: 'a', required: true, deprecated: true }, hidden)).toEqual([
      'required',
    ])
    expect(
      parameterLabels(
        { name: 'a', required: true, inherited: true, inherited_from: 'Base' },
        hidden
      )
    ).toEqual(['required'])
    expect(
      definitionLabels(
        { ...method, stability: 'experimental', deprecated: true, async: true },
        hidden
      )
    ).toEqual(['experimental'])
  })

  it('only accepts known labels in an index', () => {
    const index = { title: 'CLI' }
    for (const label of [
      'optional',
      'nullable',
      'static',
      'inherited',
      'abstract',
      'async',
      'readonly',
      'extension',
    ]) {
      expect(
        libraryIndexFrontmatterSchema.safeParse({ ...index, hidden_labels: [label] }).success
      ).toBe(true)
    }
    expect(
      libraryIndexFrontmatterSchema.safeParse({ ...index, hidden_labels: ['optionnal'] }).success
    ).toBe(false)
  })
})

describe('schema', () => {
  it('rejects unknown keys and kinds', () => {
    const base = { id: 'a', kind: 'method', title: 'a()', summary: 'A.' }
    expect(definitionFrontmatterSchema.safeParse(base).success).toBe(true)
    expect(definitionFrontmatterSchema.safeParse({ ...base, kind: 'procedure' }).success).toBe(
      false
    )
    expect(definitionFrontmatterSchema.safeParse({ ...base, section: 'auth' }).success).toBe(false)
    expect(
      definitionFrontmatterSchema.safeParse({
        ...base,
        category: 'Database',
        subcategory: 'Filters',
      }).success
    ).toBe(true)
  })

  const base = { id: 'a', kind: 'method', title: 'a', summary: 'A.' }
  const parse = (data: object) => definitionFrontmatterSchema.safeParse({ ...base, ...data })

  it('accepts the kinds of every ecosystem', () => {
    for (const kind of [
      'method',
      'function',
      'class',
      'interface',
      'enum',
      'extension',
      'type',
      'constant',
      'command',
      'endpoint',
    ]) {
      expect(parse({ kind }).success, kind).toBe(true)
    }
  })

  it('accepts the origin and construct fields', () => {
    expect(
      parse({
        kind: 'class',
        construct: 'data class',
        artifact: '@supabase/auth-js',
        namespace: 'Auth.Admin',
        exported_from: ['@supabase/supabase-js'],
        receiver: 'Client',
        platforms: ['iOS', 'JVM'],
      }).success
    ).toBe(true)
  })

  it('lists methods with the fields of a method definition', () => {
    const method = {
      id: 'sign-in',
      title: 'signIn',
      summary: 'Signs in.',
      static: true,
      async: true,
    }
    expect(parse({ kind: 'class', methods: [method] }).success).toBe(true)
    // They take kind, category and subcategory from the type that holds them.
    expect(parse({ methods: [{ ...method, kind: 'method' }] }).success).toBe(false)
    expect(parse({ methods: [{ ...method, category: 'Auth' }] }).success).toBe(false)
    expect(parse({ methods: [{ title: 'signIn' }] }).success).toBe(false)
  })

  it('lists parameters, properties and cases in one shape', () => {
    expect(
      parse({ kind: 'enum', properties: [{ name: 'x', location: 'case', value: 'auto' }] }).success
    ).toBe(true)
    expect(
      parse({ properties: [{ name: 'x', location: 'property', readonly: true, static: true }] })
        .success
    ).toBe(true)
    expect(
      parse({ parameters: [{ name: 'x', passing: 'named', label: 'with', nullable: true }] })
        .success
    ).toBe(true)
    expect(
      parse({ parameters: [{ name: '--x', location: 'flag', short: '-x', env: 'X' }] }).success
    ).toBe(true)
    expect(parse({ parameters: [{ name: 'x', location: 'nowhere' }] }).success).toBe(false)
    expect(parse({ parameters: [{ name: 'x', passing: 'by_name' }] }).success).toBe(false)
    expect(parse({ parameters: [{ name: 'x', unknown: true }] }).success).toBe(false)
  })

  it('inlines the fields of a returned object, in the same shape as parameters', () => {
    const user = { name: 'user', type: 'User | null', required: true, nullable: true }
    const returns = {
      type: 'Promise<AuthResponse>',
      children: [
        { name: 'data', type: '{ user: User }', required: true, children: [user] },
        { name: 'error' },
      ],
    }
    expect(parse({ returns }).success).toBe(true)
    expect(parse({ methods: [{ title: 'signUp', summary: 'Signs up.', returns }] }).success).toBe(
      true
    )
    expect(
      parse({ returns: { ...returns, children: [{ name: 'data', unknown: true }] } }).success
    ).toBe(false)
    expect(parse({ returns: { children: [user] } }).success).toBe(false)
  })

  it('needs a type or a description in each throws entry', () => {
    expect(parse({ throws: [{ type: 'EnvError' }] }).success).toBe(true)
    expect(parse({ throws: [{ description: 'When it fails.' }] }).success).toBe(true)
    expect(parse({ throws: [{}] }).success).toBe(false)
  })

  it('takes type parameters as names or with constraints', () => {
    expect(
      parse({ type_params: ['T', { name: 'U', constraint: 'Equatable', default: 'Int' }] }).success
    ).toBe(true)
    expect(parse({ type_params: [{ constraint: 'Equatable' }] }).success).toBe(false)
  })

  it('requires an index title', () => {
    expect(libraryIndexFrontmatterSchema.safeParse({}).success).toBe(false)
    expect(libraryIndexFrontmatterSchema.safeParse({ title: 'Server' }).success).toBe(true)
  })

  it('keeps the published JSON Schema files in sync', async () => {
    for (const [file, expected] of Object.entries(renderSchemas())) {
      const actual = await readFile(join(REFERENCE_BETA_DIRECTORY, file), 'utf-8')
      // the formatter reflows the committed files, so compare their content, not their bytes
      expect(
        JSON.parse(actual),
        `${file} is stale: run \`pnpm run reference-beta:schema\` and \`pnpm format\``
      ).toEqual(JSON.parse(expected))
    }
  })
})

describe('splitDeprecationNotice', () => {
  it('takes the whole blockquote and leaves the rest of the notes', () => {
    const content =
      '> **Deprecated:** Removed soon. Use the\n  other one instead.\n>\n> See the guide.\n\nA note.\n\n> A callout.'
    expect(splitDeprecationNotice(content)).toMatchObject({
      notice: 'Removed soon. Use the\n  other one instead.\n\nSee the guide.',
      notes: 'A note.\n\n> A callout.',
    })
  })

  it('ends the notice at a heading that has no blank line before it', () => {
    expect(
      splitDeprecationNotice('> **Deprecated:** Removed soon.\n## Usage\n\nText.')
    ).toMatchObject({ notice: 'Removed soon.', notes: '## Usage\n\nText.' })
  })

  it('keeps notes that do not start with a notice', () => {
    const content = 'A note.\n\n> **Deprecated:** Something else is.'
    expect(splitDeprecationNotice(content)).toMatchObject({ notice: undefined, notes: content })
  })
})

describe('getNeighborLinks', () => {
  const menu = {
    title: 'Server',
    url: '/server',
    items: [
      { name: 'Introduction', url: '/server' },
      { name: 'Auth', items: [{ name: 'ident', url: '/server/ident' }] },
      {
        name: 'Middleware',
        items: [{ name: 'Postgres', items: [{ name: 'PostgresApi', url: '/server/postgres' }] }],
      },
    ],
  }

  it('follows the sidebar order across categories, from the introduction to the last page', () => {
    expect(getNeighborLinks({ menu, url: '/server/ident' })).toMatchObject({
      previous: { url: '/server' },
      next: { url: '/server/postgres' },
    })
    expect(getNeighborLinks({ menu, url: '/server/postgres' }).next).toBeUndefined()
  })
})
