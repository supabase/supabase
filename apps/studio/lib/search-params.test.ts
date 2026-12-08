import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  stripSearchParams,
} from '@tanstack/react-router'
import { describe, expect, it } from 'vitest'
import { z } from 'zod'

import { parseSearch, stringifySearch } from './router-search-params'
import {
  searchBoolean,
  searchEnum,
  searchInt,
  searchJsonObject,
  searchString,
  searchStringArray,
} from './search-params'

const NumericFilterSchema = z.object({
  operator: z.enum(['=', '>', '>=', '<', '<=']),
  value: z.number(),
})

describe('search-params Zod primitives', () => {
  it('unwraps duplicate keys and falls back without throwing on garbage input', () => {
    const schema = z.object({
      q: searchString(),
      schema: searchString('public'),
      live: searchBoolean(false),
      size: searchInt(40, { min: 1, max: 200 }),
      order: searchEnum(['asc', 'desc'], 'desc'),
      callsFilter: searchJsonObject(NumericFilterSchema),
    })

    // Repeated keys take the first valid value rather than throwing.
    expect(
      schema.parse(
        parseSearch(
          '?q=first&q=second&schema=auth&schema=public&live=true&live=false&size=50&size=99'
        )
      )
    ).toEqual({
      q: 'first',
      schema: 'auth',
      live: true,
      size: 50,
      order: 'desc',
      callsFilter: undefined,
    })

    // Garbage input recovers field-by-field while preserving valid sibling params.
    expect(
      schema.parse(
        parseSearch('?q=kept&schema=&live=garbage&size=9999&order=invalid&callsFilter={broken')
      )
    ).toEqual({
      q: 'kept',
      schema: '',
      live: false,
      size: 40,
      order: 'desc',
      callsFilter: undefined,
    })
  })

  it('guards against the z.coerce.boolean("false") === true trap', () => {
    const schema = z.object({
      enabled: searchBoolean(true),
      opt: searchBoolean(),
    })

    expect(schema.parse({ enabled: 'false', opt: 'false' })).toEqual({
      enabled: false,
      opt: false,
    })
    expect(schema.parse({ enabled: false, opt: true })).toEqual({
      enabled: false,
      opt: true,
    })
    expect(schema.parse({ enabled: 'yes', opt: '1' })).toEqual({
      enabled: true,
      opt: undefined,
    })
  })

  it('guards against the z.coerce.number("") === 0 and non-finite/float traps', () => {
    const schema = z.object({
      page: searchInt(1, { min: 1 }),
      offset: searchInt(),
    })

    expect(schema.parse({ page: '', offset: '   ' })).toEqual({
      page: 1,
      offset: undefined,
    })
    expect(schema.parse({ page: false, offset: true })).toEqual({
      page: 1,
      offset: undefined,
    })
    expect(schema.parse({ page: '1.5', offset: '0' })).toEqual({
      page: 1,
      offset: 0,
    })
    expect(schema.parse({ page: 'Infinity', offset: 'NaN' })).toEqual({
      page: 1,
      offset: undefined,
    })
  })

  it('parses repeated keys, single strings, legacy CSV, and legacy JSON string arrays', () => {
    const schema = z.object({
      filter: searchStringArray([]),
      roles: searchStringArray([], { acceptLegacyCsv: true }),
      return_type: searchStringArray([], { acceptLegacyJson: true }),
      optionalList: searchStringArray(),
    })

    // Single occurrence from parseSearch arrives as string, wrapped into 1-element array.
    expect(schema.parse(parseSearch('?filter=id:eq:1'))).toEqual({
      filter: ['id:eq:1'],
      roles: [],
      return_type: [],
      optionalList: undefined,
    })

    // Repeated occurrences stay an array.
    expect(schema.parse(parseSearch('?filter=a&filter=b&optionalList=x'))).toEqual({
      filter: ['a', 'b'],
      roles: [],
      return_type: [],
      optionalList: ['x'],
    })

    // Legacy comma-delimited nuqs bookmarks parse cleanly (including encoded commas).
    expect(schema.parse(parseSearch('?roles=postgres,anon'))).toEqual({
      filter: [],
      roles: ['postgres', 'anon'],
      return_type: [],
      optionalList: undefined,
    })
    expect(schema.parse(parseSearch('?roles=a%252Cb,c'))).toEqual({
      filter: [],
      roles: ['a,b', 'c'],
      return_type: [],
      optionalList: undefined,
    })
    expect(schema.parse(parseSearch('?roles='))).toEqual({
      filter: [],
      roles: [],
      return_type: [],
      optionalList: undefined,
    })

    // Legacy JSON-array nuqs bookmarks parse cleanly; literal `[`-prefixed values are preserved.
    expect(
      schema.parse(parseSearch(`?return_type=${encodeURIComponent('["void","trigger"]')}`))
    ).toEqual({
      filter: [],
      roles: [],
      return_type: ['void', 'trigger'],
      optionalList: undefined,
    })
    expect(schema.parse(parseSearch('?return_type=[broken'))).toEqual({
      filter: [],
      roles: [],
      return_type: ['[broken'],
      optionalList: undefined,
    })
    expect(schema.parse(parseSearch(`?return_type=${encodeURIComponent('[1,2]')}`))).toEqual({
      filter: [],
      roles: [],
      return_type: ['[1,2]'],
      optionalList: undefined,
    })
  })

  it('accepts both wire JSON strings and in-memory objects for searchJsonObject', () => {
    const schema = z.object({
      callsFilter: searchJsonObject(NumericFilterSchema),
      filters: searchJsonObject(z.record(z.string(), z.unknown()), {}),
    })

    const encoded = encodeURIComponent('{"operator":">=","value":50}')
    expect(schema.parse(parseSearch(`?callsFilter=${encoded}&filters=%7B%22a%22%3A1%7D`))).toEqual({
      callsFilter: { operator: '>=', value: 50 },
      filters: { a: 1 },
    })

    // In-memory JS objects passed via navigate({ search: ... }) pass through.
    expect(
      schema.parse({
        callsFilter: { operator: '<', value: 10 },
        filters: { status: 500 },
      })
    ).toEqual({
      callsFilter: { operator: '<', value: 10 },
      filters: { status: 500 },
    })

    // Arrays and schema-mismatched JSON objects fall back cleanly.
    expect(
      schema.parse({
        callsFilter: '{"operator":"invalid","value":"nope"}',
        filters: '["not-an-object"]',
      })
    ).toEqual({
      callsFilter: undefined,
      filters: {},
    })
  })

  it('returns fresh default array and object instances on every fallback parse', () => {
    const schema = z.object({
      filter: searchStringArray(['initial']),
      config: searchJsonObject(z.object({ nested: z.object({ count: z.number() }) }), {
        nested: { count: 1 },
      }),
    })

    const first = schema.parse({})
    first.filter.push('mutated')
    first.config.nested.count = 999

    const second = schema.parse({})
    expect(second.filter).toEqual(['initial'])
    expect(second.config).toEqual({ nested: { count: 1 } })
    expect(second.filter).not.toBe(first.filter)
    expect(second.config).not.toBe(first.config)
  })

  it('works directly as a raw Standard Schema validateSearch with stripSearchParams and narrowed input types', () => {
    const schema = z.object({
      q: searchString(),
      live: searchBoolean(false),
      page: searchInt(1, { min: 1 }),
      order: searchEnum(['asc', 'desc'], 'desc'),
      roles: searchStringArray([]),
      callsFilter: searchJsonObject(NumericFilterSchema),
    })

    const defaults = {
      live: false,
      page: 1,
      order: 'desc' as const,
      roles: [] as string[],
    }

    // Narrowed input type: all fields optional, clearing with undefined compiles, wrong types fail.
    type SearchInput = z.input<typeof schema>
    const emptyInput: SearchInput = {}
    const clearInput: SearchInput = {
      q: undefined,
      live: undefined,
      page: undefined,
      order: undefined,
      roles: undefined,
      callsFilter: undefined,
    }
    const validInput: SearchInput = {
      q: 'hello',
      live: true,
      page: 2,
      order: 'asc',
      roles: ['postgres'],
      callsFilter: { operator: '>=', value: 10 },
    }
    // @ts-expect-error — wrong primitive type must be rejected (guards against `_input = unknown`)
    const badPage: SearchInput = { page: 'not-a-number' }
    // @ts-expect-error — invalid enum value must be rejected
    const badOrder: SearchInput = { order: 'sideways' }
    // @ts-expect-error — invalid JSON object shape must be rejected
    const badJson: SearchInput = { callsFilter: { operator: '!=', value: 5 } }
    expect([emptyInput, clearInput, validInput, badPage, badOrder, badJson]).toBeDefined()

    const rootRoute = createRootRoute()
    const listRoute = createRoute({
      getParentRoute: () => rootRoute,
      path: '/items',
      validateSearch: schema,
      search: {
        // Must infer search output without `<Register, typeof validator>` double-generics.
        middlewares: [stripSearchParams(defaults)],
      },
    })

    // Confirm `stripSearchParams` still catches wrong default value types without `<Register, ...>`.
    const verifyBadStripDefaults = () =>
      createRoute({
        getParentRoute: () => rootRoute,
        path: '/bad-items',
        validateSearch: schema,
        search: {
          // @ts-expect-error — `page` output is `number`, not `string`
          middlewares: [stripSearchParams({ page: 'not-a-number' })],
        },
      })
    expect(verifyBadStripDefaults).toBeTypeOf('function')

    const router = createRouter({
      routeTree: rootRoute.addChildren([listRoute]),
      history: createMemoryHistory({
        initialEntries: ['/items?q=kept&live=garbage&page=0&order=invalid&callsFilter={broken'],
      }),
      parseSearch,
      stringifySearch,
    })

    // Malformed URL recovers through Standard Schema `~standard.validate` without SearchParamError.
    const leafMatch = router.matchRoutes(router.state.location).at(-1)
    expect(leafMatch?.searchError).toBeUndefined()
    expect(leafMatch?.search).toEqual({
      q: 'kept',
      live: false,
      page: 1,
      order: 'desc',
      roles: [],
      callsFilter: undefined,
    })

    // Building a location with defaulted values strips them from the serialized URL.
    const strippedLocation = router.buildLocation({
      to: '/items' as never,
      search: { q: 'kept', live: false, page: 1, order: 'desc', roles: [] } as never,
    })
    expect(strippedLocation.href).toBe('/items?q=kept')
  })

  it('is fixed-point idempotent through parseSearch -> schema.parse -> stripSearchParams -> stringifySearch', () => {
    const schema = z.object({
      q: searchString(),
      live: searchBoolean(false),
      size: searchInt(40, { min: 1 }),
      order: searchEnum(['asc', 'desc'], 'desc'),
      filter: searchStringArray([]),
      roles: searchStringArray([], { acceptLegacyCsv: true }),
      return_type: searchStringArray([], { acceptLegacyJson: true }),
      callsFilter: searchJsonObject(NumericFilterSchema),
    })
    const defaults = {
      live: false,
      size: 40,
      order: 'desc' as const,
      filter: [] as string[],
      roles: [] as string[],
      return_type: [] as string[],
    }
    const strip = stripSearchParams<z.output<typeof schema>>(defaults)

    const canonicalize = (rawSearch: string) => {
      const validated = schema.parse(parseSearch(rawSearch))
      const stripped = strip({ search: validated, next: (s) => s })
      return { validated, url: stringifySearch(stripped) }
    }

    const cases = [
      '',
      '?q=hello&live=true&size=100&order=asc&filter=a%3Aeq%3A1&filter=b%3Aeq%3A2&callsFilter=%7B%22operator%22%3A%22%3E%3D%22%2C%22value%22%3A50%7D',
      '?filter=single',
      '?roles=postgres,anon',
      '?roles=a%252Cb',
      stringifySearch({ roles: ['team,analytics'] }),
      stringifySearch({ roles: ['a%2Cb'] }),
      `?return_type=${encodeURIComponent('["void","trigger"]')}`,
      `?return_type=${encodeURIComponent('["[custom]"]')}`,
      stringifySearch({ return_type: ['[orders'] }),
      stringifySearch({ return_type: ['["a"]'] }),
      '?live=false&size=40&order=desc',
      '?live=garbage&size=&order=bad&callsFilter=notjson',
    ]

    for (const raw of cases) {
      const pass1 = canonicalize(raw)
      const pass2 = canonicalize(pass1.url)
      expect(pass2.url).toBe(pass1.url)
      expect(pass2.validated).toEqual(pass1.validated)
    }

    // Ambiguous singleton values preserve their exact single-element array value across round-trips.
    expect(canonicalize('?roles=a%252Cb').validated.roles).toEqual(['a,b'])
    expect(canonicalize(stringifySearch({ roles: ['team,analytics'] })).validated.roles).toEqual([
      'team,analytics',
    ])
    expect(canonicalize(stringifySearch({ roles: ['a%2Cb'] })).validated.roles).toEqual(['a%2Cb'])
    expect(
      canonicalize(`?return_type=${encodeURIComponent('["[custom]"]')}`).validated.return_type
    ).toEqual(['[custom]'])
    expect(
      canonicalize(stringifySearch({ return_type: ['[orders'] })).validated.return_type
    ).toEqual(['[orders'])
    expect(canonicalize(stringifySearch({ return_type: ['["a"]'] })).validated.return_type).toEqual(
      ['["a"]']
    )

    // Legacy CSV and JSON array bookmarks converge in one pass to repeated keys.
    expect(canonicalize('?roles=postgres,anon').url).toBe('?roles=postgres&roles=anon')
    expect(canonicalize(`?return_type=${encodeURIComponent('["void","trigger"]')}`).url).toBe(
      '?return_type=void&return_type=trigger'
    )
    // Defaults and garbage strip cleanly to empty search string.
    expect(canonicalize('?live=false&size=40&order=desc').url).toBe('')
    expect(canonicalize('?live=garbage&size=&order=bad&callsFilter=notjson').url).toBe('')
  })
})
