import assert from 'node:assert/strict'
import test from 'node:test'

import { generateOpenApiTypesSource, toOpenApi31 } from './generate-openapi-types.mjs'

const json = (schema) => ({ content: { 'application/json': { schema } } })

test('emits openapi-fetch shaped paths, operations, and components', () => {
  const output = generateOpenApiTypesSource({
    openapi: '3.0.0',
    components: {
      schemas: {
        Item: {
          type: 'object',
          required: ['id', 'nullable'],
          properties: {
            id: { type: 'string' },
            nullable: { type: 'boolean' },
            region: { type: 'string', nullable: true, example: 'us-east-1' },
            parent: { $ref: '#/components/schemas/Item', nullable: true },
            score: { type: 'number', minimum: 0, exclusiveMinimum: true },
            metadata: {},
          },
        },
      },
    },
    paths: {
      '/items/{id}': {
        get: {
          operationId: 'get-item',
          deprecated: true,
          parameters: [
            { name: 'id', in: 'path', required: true, schema: { type: 'string' } },
            { name: 'verbose', in: 'query', schema: { type: 'boolean' } },
          ],
          responses: { 200: json({ $ref: '#/components/schemas/Item' }), 204: {} },
        },
        post: {
          operationId: 'createItem',
          requestBody: { required: true, ...json({ type: 'object', properties: {} }) },
          responses: {
            201: json({ type: 'array', items: { $ref: '#/components/schemas/Item' } }),
          },
        },
      },
    },
  })

  assert.match(output, /\/\*\* @deprecated \*\/\n\s*readonly get: operations\["get-item"\]/)
  // Identifier-like operation ids must still be string literals when indexing `operations`.
  assert.match(output, /readonly post: operations\["createItem"\]/)
  assert.match(
    output,
    /readonly query\?: GetItemQuery\n\s*readonly header\?: never\n\s*readonly path: GetItemPath/
  )
  assert.match(
    output,
    /readonly 200: \{[^}]*\}\n\s*readonly content: \{\n\s*readonly "application\/json": Item\n/
  )
  assert.match(output, /readonly 204: \{[^}]*\}\n\s*readonly content\?: never/)
  assert.match(
    output,
    /readonly requestBody: \{\n\s*readonly content: \{\n\s*readonly "application\/json": CreateItemRequestApplicationJson/
  )
  assert.match(output, /export type CreateItem201ApplicationJson = globalThis\.ReadonlyArray<Item>/)
  assert.match(output, /readonly schemas: \{\n\s*readonly Item: Item\n/)
  assert.doesNotMatch(output, /Schema\.|^import /m)

  // OpenAPI 3.0 keywords are lifted to 3.1 without touching properties that share their names, and
  // unconstrained schemas become `unknown` instead of Effect's `Schema.Json`.
  assert.match(
    output,
    /export type Item = \{ readonly "id": string, readonly "nullable": boolean, readonly "region"\?: string \| null, readonly "parent"\?: Item \| null, readonly "score"\?: number, readonly "metadata"\?: unknown \}/
  )
})

test('keeps nullable enums nullable and components named like 3.0 keywords', () => {
  const output = generateOpenApiTypesSource({
    openapi: '3.0.0',
    components: {
      schemas: {
        Status: { type: 'string', enum: ['active'], nullable: true },
        example: { type: 'object', properties: { id: { type: 'string' } } },
        Wrapper: {
          type: 'object',
          properties: { inner: { $ref: '#/components/schemas/example' } },
        },
      },
    },
    paths: {},
  })

  assert.match(output, /export type Status = "active" \| null/)
  assert.match(output, /readonly schemas: \{[^}]*\bexample: Example\n/)
  assert.match(output, /export type Wrapper = \{ readonly "inner"\?: Example \}/)
})

test('preserves literal payloads under const, enum, and default while normalizing schema positions', () => {
  assert.deepEqual(
    toOpenApi31({
      type: 'object',
      properties: {
        default: { type: 'string', nullable: true, example: 'ignored' },
        const: { const: { example: 'keep', nullable: false }, nullable: true },
        enum: { enum: [{ example: 'keep', nullable: false }], nullable: true },
      },
      default: { example: 'keep', nullable: true, minimum: 0, exclusiveMinimum: true },
    }),
    {
      type: 'object',
      properties: {
        default: { type: ['string', 'null'] },
        const: { anyOf: [{ const: { example: 'keep', nullable: false } }, { type: 'null' }] },
        enum: { enum: [{ example: 'keep', nullable: false }, null] },
      },
      default: { example: 'keep', nullable: true, minimum: 0, exclusiveMinimum: true },
    }
  )
})

test('handles content-based parameters, default responses, and nullable multi-allOf schemas', () => {
  const output = generateOpenApiTypesSource({
    openapi: '3.0.0',
    components: {
      schemas: {
        A: { type: 'object', required: ['a'], properties: { a: { type: 'string' } } },
        B: { type: 'object', required: ['b'], properties: { b: { type: 'number' } } },
        NullableAllOf: {
          allOf: [{ $ref: '#/components/schemas/A' }, { $ref: '#/components/schemas/B' }],
          nullable: true,
        },
      },
    },
    paths: {
      '/search': {
        get: {
          operationId: 'search',
          parameters: [
            {
              name: 'filter',
              in: 'query',
              required: true,
              content: { 'application/json': { schema: { type: 'string' } } },
            },
            {
              name: 'multi',
              in: 'query',
              content: {
                'application/json': { schema: { type: 'string' } },
                'text/plain': { schema: { type: 'number' } },
              },
            },
            {
              name: 'untyped',
              in: 'query',
              content: { 'application/json': {} },
            },
          ],
          responses: {
            default: json({ type: 'string', nullable: true, example: 'ignored' }),
          },
        },
      },
    },
  })

  assert.match(
    output,
    /export type NullableAllOf = \{ readonly "a": string, readonly "b": number \} \| null/
  )
  assert.match(
    output,
    /export type SearchQuery = \{ readonly "filter": string, readonly "multi"\?: string \| number, readonly "untyped"\?: unknown \}/
  )
  assert.match(output, /export type SearchDefaultApplicationJson = string \| null/)
})

test('preserves false schemas, typed nullable allOf, and avoids shadowing Record', () => {
  const output = generateOpenApiTypesSource({
    openapi: '3.0.0',
    components: {
      schemas: {
        Record: { type: 'object', properties: { id: { type: 'string' } } },
        TypedNullableAllOf: {
          type: 'object',
          allOf: [{ type: 'object', required: ['a'], properties: { a: { type: 'string' } } }],
          nullable: true,
        },
      },
    },
    paths: {
      '/edge': {
        get: {
          operationId: 'edge',
          parameters: [
            { name: 'blocked', in: 'query', schema: false },
            {
              name: 'contentBlocked',
              in: 'query',
              content: { 'application/json': { schema: false } },
            },
          ],
          responses: {
            200: { content: { 'application/json': { schema: false } } },
          },
        },
      },
    },
  })

  assert.doesNotMatch(output, /export type Record =/)
  assert.match(output, /export type webhooks = Record<string, never>/)
  assert.match(output, /export type \$defs = Record<string, never>/)
  assert.match(output, /readonly schemas: \{[^}]*\bRecord: Record\d+\n/)
  assert.match(output, /export type TypedNullableAllOf = \{ readonly "a": string \} \| null/)
  assert.match(
    output,
    /export type EdgeQuery = \{ readonly "blocked"\?: never, readonly "contentBlocked"\?: never \}/
  )
  assert.match(
    output,
    /readonly 200: \{[^}]*\}\n\s*readonly content: \{\n\s*readonly "application\/json": never\n/
  )
})

test('rejects external, invalid, and dangling OpenAPI references', () => {
  for (const $ref of ['./common.json#/components/parameters/Id', '#', '#invalid']) {
    const paths = { '/items': { get: { parameters: [{ $ref }] } } }
    assert.throws(() => generateOpenApiTypesSource({ paths }), {
      message: `Unsupported or invalid $ref: ${$ref}`,
    })
  }
  const response = { $ref: '#/components/responses/Missing' }
  const paths = { '/items': { get: { responses: { 200: response } } } }
  assert.throws(() => generateOpenApiTypesSource({ paths }), {
    message: 'Unresolvable local $ref: #/components/responses/Missing',
  })
})

test('merges Path Item siblings at each reference and keeps bare component references', () => {
  const shared = { $ref: '#/components/pathItems/Shared' }
  const output = generateOpenApiTypesSource({
    components: {
      pathItems: {
        Shared: { get: { operationId: 'readItem' } },
        Editable: { ...shared, put: { operationId: 'updateItem' } },
      },
    },
    paths: {
      '/bare': shared,
      '/items': {
        $ref: '#/components/pathItems/Editable',
        delete: { operationId: 'deleteItem' },
      },
    },
  })

  const [paths] = output.split('export type webhooks')
  assert.match(paths, /readonly "\/bare": components\["pathItems"\]\["Shared"\]/)
  assert.match(paths, /readonly get: operations\["readItem"\]/)
  assert.match(paths, /readonly put: operations\["updateItem"\]/)
  assert.match(paths, /readonly delete: operations\["deleteItem"\]/)
})

test('resolves only own properties of local reference targets', () => {
  const $ref = '#/components/headers/toString'
  const response = { headers: { Token: { $ref } } }
  const paths = { '/items': { get: { responses: { 200: response } } } }
  assert.throws(() => generateOpenApiTypesSource({ paths, components: { headers: {} } }), {
    message: 'Unresolvable local $ref: #/components/headers/toString',
  })

  const headers = { toString: { required: true, schema: { type: 'string' } } }
  const output = generateOpenApiTypesSource({ paths, components: { headers } })
  assert.match(output, /readonly Token: components\["headers"\]\["toString"\]/)
  assert.match(output, /readonly toString: string/)
})

test('resolves array indices in local references', () => {
  const output = generateOpenApiTypesSource({
    paths: {
      '/items': {
        parameters: [{ name: 'page', in: 'query', schema: { type: 'integer' } }],
      },
    },
    components: { parameters: { Page: { $ref: '#/paths/~1items/parameters/0' } } },
  })
  assert.match(output, /readonly Page: number/)
})

test('detects circular local $ref chains instead of looping infinitely', () => {
  const spec = {
    openapi: '3.1.0',
    components: {
      responses: {
        A: { $ref: '#/components/responses/B' },
        B: { $ref: '#/components/responses/A' },
      },
    },
    paths: { '/loop': { get: { responses: { 200: { $ref: '#/components/responses/A' } } } } },
  }

  assert.throws(() => generateOpenApiTypesSource(spec), /Circular local \$ref detected/)
})

test('keeps required, optional, deprecated and referenced response headers alongside unknown ones', () => {
  const output = generateOpenApiTypesSource({
    components: {
      headers: { Token: { required: true, deprecated: true, schema: { type: 'string' } } },
    },
    paths: {
      '/items': {
        head: {
          responses: {
            200: {
              headers: {
                'X-Total-Count': { schema: { type: 'integer', format: 'int64', minimum: 0 } },
                'X-Token': { $ref: '#/components/headers/Token' },
                'X-Flag': { required: true, ...json({ type: 'boolean' }) },
                'X-Old': { deprecated: true, schema: false },
              },
            },
          },
        },
      },
    },
  })

  assert.match(output, /readonly "X-Flag": boolean/)
  assert.match(output, /@deprecated \*\/\n\s*readonly "X-Old"\?: never/)
  assert.match(
    output,
    /@deprecated \*\/\n\s*readonly "X-Token": components\["headers"\]\["Token"\]/
  )
  assert.match(output, /readonly "X-Total-Count"\?: number\n\s*readonly \[name: string\]: unknown/)
})

test('emits reusable components and follows references for metadata and inherited parameters', () => {
  const output = generateOpenApiTypesSource({
    components: {
      responses: {
        Created: {
          headers: { Location: { $ref: '#/components/headers/Url' } },
          ...json({ type: 'number' }),
        },
      },
      parameters: { Id: { name: 'id', in: 'path', schema: { type: 'integer' } } },
      requestBodies: { Create: { required: true, ...json({ type: 'string' }) } },
      headers: { Url: json({ type: 'string' }) },
      pathItems: {
        Item: {
          parameters: [{ $ref: '#/components/parameters/Id' }],
          post: {
            operationId: 'createItem',
            requestBody: { $ref: '#/components/requestBodies/Create' },
            responses: { 201: { $ref: '#/components/responses/Created' } },
          },
        },
      },
    },
    paths: { '/items/{id}': { $ref: '#/components/pathItems/Item' } },
  })

  assert.match(
    output,
    /readonly responses: \{\s*readonly Created: \{\s*readonly headers: \{\s*readonly Location\?: components\["headers"\]\["Url"\]/
  )
  assert.match(
    output,
    /readonly \[name: string\]: unknown\s*\}\s*readonly content: \{\s*readonly "application\/json": \w+/
  )
  assert.match(output, /readonly parameters: \{\s*readonly Id: number/)
  assert.match(
    output,
    /readonly requestBodies: \{\s*readonly Create: \{\s*readonly content: \{\s*readonly "application\/json": \w+/
  )
  assert.match(output, /readonly headers: \{\s*readonly Url: string/)
  assert.match(
    output,
    /readonly pathItems: \{\s*readonly Item: \{\s*readonly parameters: \{[^}]*readonly path: \w+[^}]*\}[^}]*readonly post: operations\["createItem"\]/
  )
  assert.match(output, /readonly "\/items\/\{id\}": components\["pathItems"\]\["Item"\]/)
  assert.match(output, /readonly requestBody: components\["requestBodies"\]\["Create"\]/)
  assert.match(output, /readonly 201: components\["responses"\]\["Created"\]/)
  assert.match(output, /export type CreateItemPath = \{ readonly "id": number \}/)
})

test('emits never for every empty component map', () => {
  const output = generateOpenApiTypesSource({ components: { schemas: {} }, paths: {} })
  for (const kind of [
    'schemas',
    'responses',
    'parameters',
    'requestBodies',
    'headers',
    'pathItems',
  ]) {
    assert.ok(output.includes(`readonly ${kind}: never`))
  }
})

test('keeps path parameters separate from operation overrides', () => {
  const output = generateOpenApiTypesSource({
    paths: {
      '/items': {
        parameters: [{ name: 'page', in: 'query', schema: { type: 'integer' } }],
        get: {
          operationId: 'list',
          parameters: [{ name: 'page', in: 'query', required: true, schema: { type: 'string' } }],
        },
      },
    },
  })
  const query = output.match(
    /readonly "\/items": \{\s*readonly parameters: \{\s*readonly query\?: (\w+)/
  )?.[1]
  assert.ok(output.includes(`export type ${query} = { readonly "page"?: number }`))
  assert.match(output, /export type ListQuery = \{ readonly "page": string \}/)
})

for (const ref of ['#/components/schemas/Box/$defs/Value', '#/$defs/Value']) {
  test(`preserves nullable allOf definitions referenced through ${ref}`, () => {
    const output = generateOpenApiTypesSource({
      components: {
        schemas: {
          Box: {
            $id: 'https://example.com/box',
            $defs: { Value: { type: 'string' } },
            allOf: [{ $ref: ref }],
            nullable: true,
          },
        },
      },
    })
    const value = output.match(/export type Box = ([\w$]+) \| null/)?.[1]
    assert.ok(output.includes(`export type ${value} = string`))
  })

  test(`preserves component definitions referenced through ${ref}`, () => {
    const output = generateOpenApiTypesSource({
      components: {
        schemas: {
          Box: {
            $defs: { Value: { type: 'string' } },
            type: 'object',
            properties: { value: { $ref: ref } },
          },
        },
      },
    })
    const value = output.match(/export type Box = \{ readonly "value"\?: ([\w$]+) \}/)?.[1]
    assert.ok(output.includes(`export type ${value} = string`))
  })
}

test('isolates inline definitions from components and other inline roots without emitting unused definitions', () => {
  const local = (type) => ({
    type: 'object',
    $defs: { Value: { type }, Unused: { const: 'stray' } },
    properties: {
      local: { $ref: '#/$defs/Value' },
      shared: { $ref: '#/components/schemas/Value' },
    },
  })
  const output = generateOpenApiTypesSource({
    components: {
      schemas: { Value: { type: 'boolean' }, List200ApplicationJson: { type: 'number' } },
    },
    paths: {
      '/items': {
        get: {
          operationId: 'list',
          responses: {
            200: json(local('string')),
            201: json(local('integer')),
            202: json({ type: 'string', $defs: { Unused: { const: 'stray' } } }),
          },
        },
      },
    },
  })

  assert.match(output, /export type Value = boolean/)
  const locals = [...output.matchAll(/readonly "local"\?: ([\w$]+), readonly "shared"\?: Value/g)]
  assert.equal(locals.length, 2)
  assert.ok(output.includes(`export type ${locals[0][1]} = string`))
  assert.ok(output.includes(`export type ${locals[1][1]} = number`))
  assert.doesNotMatch(output, /Unused|stray/)
})

test('escapes schema pointers and keeps false components and global array references intact', () => {
  const output = generateOpenApiTypesSource({
    components: {
      schemas: {
        'A/B~C': { type: 'integer' },
        Blocked: false,
        globalThis: { type: 'array', items: { $ref: '#/components/schemas/A~1B~0C' } },
      },
    },
  })
  assert.match(output, /export type Blocked = never/)
  assert.doesNotMatch(output, /export type globalThis =/)
  const item = output.match(/"A\/B~C": (\w+)/)?.[1]
  assert.ok(output.includes(`export type ${item} = number`))
  assert.ok(output.includes(`globalThis.ReadonlyArray<${item}>`))
})

test('keeps parameter-local definitions in scope when building parameter groups', () => {
  const output = generateOpenApiTypesSource({
    components: { schemas: { Id: { type: 'boolean' } } },
    paths: {
      '/items': {
        get: {
          operationId: 'find',
          parameters: [
            {
              name: 'id',
              in: 'query',
              schema: {
                $id: 'https://example.com/id',
                $defs: { Id: { type: 'integer' } },
                $ref: '#/$defs/Id',
              },
            },
          ],
        },
      },
    },
  })
  const id = output.match(/export type FindQuery = \{ readonly "id"\?: ([\w$]+) \}/)?.[1]
  assert.ok(output.includes(`export type ${id} = number`))
  assert.match(output, /export type Id = boolean/)
})

test('renders structured constants and mixed enums as readonly objects and exact tuples', () => {
  const output = generateOpenApiTypesSource({
    components: {
      schemas: {
        Flag: { type: 'object', const: { enabled: true } },
        EmptyObject: { const: {} },
        Pair: { const: ['first', { count: 2 }] },
        EmptyArray: { const: [] },
        Choice: { enum: [{ contains: false }, 'off'] },
        Maybe: { const: { example: 'keep', nullable: false }, nullable: true },
      },
    },
  })

  assert.match(output, /export type Flag = \{ readonly "enabled": true \}/)
  assert.match(output, /export type EmptyObject = \{ readonly \[x: string\]: never \}/)
  assert.match(output, /export type Pair = readonly \["first", \{ readonly "count": 2 \}\]/)
  assert.match(output, /export type EmptyArray = readonly \[\]/)
  assert.match(output, /export type Choice = \{ readonly "contains": false \} \| "off"/)
  assert.match(
    output,
    /export type Maybe = \{ readonly "example": "keep", readonly "nullable": false \} \| null/
  )
})

test('intersects a structured enum with sibling constraints from local definitions', () => {
  const output = generateOpenApiTypesSource({
    components: {
      schemas: {
        Flag: {
          $defs: { Disabled: { type: 'object', properties: { enabled: { const: false } } } },
          $ref: '#/$defs/Disabled',
          enum: [{ enabled: true }, { enabled: false }],
        },
      },
    },
  })

  assert.match(output, /export type Flag = \{ readonly "enabled": false \}\n/)
})

test('ignores contains constraints while keeping a property named contains and its item type', () => {
  const output = generateOpenApiTypesSource({
    components: {
      schemas: {
        Group: {
          type: 'object',
          properties: {
            contains: {
              type: 'array',
              items: { type: 'number' },
              contains: { const: 1 },
              minContains: 1,
              maxContains: 2,
            },
          },
        },
      },
    },
  })

  assert.match(
    output,
    /export type Group = \{ readonly "contains"\?: globalThis\.ReadonlyArray<number> \}/
  )
})

test('preserves impossible negations without turning unsupported constraints into never', () => {
  const output = generateOpenApiTypesSource({
    components: {
      schemas: {
        Name: { type: 'string', not: { enum: ['reserved'] } },
        Impossible: { not: {} },
        Blocked: { type: 'string', not: true },
        Allowed: { type: 'number', not: false },
        Values: { type: 'array', not: { contains: { const: 1 } } },
        Literal: { const: { not: true } },
      },
    },
  })

  assert.match(output, /export type Name = string/)
  assert.match(output, /export type Impossible = never/)
  assert.match(output, /export type Blocked = never/)
  assert.match(output, /export type Allowed = number/)
  assert.match(output, /export type Values = globalThis\.ReadonlyArray<unknown>/)
  assert.match(output, /export type Literal = \{ readonly "not": true \}/)
})

test('drops unsupported refinements while preserving equally named properties', () => {
  const constraints = {
    not: { const: null },
    if: { required: ['if'] },
    then: { required: ['then'] },
    else: { required: ['else'] },
    dependentRequired: { if: ['then'] },
    dependentSchemas: { then: { required: ['if'] } },
    unevaluatedProperties: false,
    unevaluatedItems: false,
  }
  const properties = Object.fromEntries(
    Object.keys(constraints).map((key) => [key, { type: 'string' }])
  )
  const output = generateOpenApiTypesSource({
    components: { schemas: { Group: { type: 'object', properties, ...constraints } } },
  })
  for (const key of Object.keys(constraints)) {
    assert.ok(output.includes(`readonly "${key}"?: string`))
  }
})

test('still rejects unsupported dynamic references', () => {
  assert.throws(
    () => generateOpenApiTypesSource({ components: { schemas: { Ref: { $dynamicRef: '#foo' } } } }),
    /Cannot import JSON Schema keyword "\$dynamicRef"/
  )
})

test('preserves Draft-07 tuple lengths, rest items, and properties named like tuple keywords', () => {
  const pair = {
    type: 'array',
    items: [{ type: 'string' }, { type: 'number' }],
    additionalItems: false,
  }
  const output = generateOpenApiTypesSource({
    components: {
      schemas: {
        Pair: { ...pair, minItems: 2 },
        Referenced: {
          ...pair,
          minItems: 2,
          $defs: { First: { type: 'string' } },
          items: [{ $ref: '#/$defs/First' }, { type: 'number' }],
        },
        Shorter: pair,
        Open: { type: 'array', items: [{ type: 'string', not: { const: 'skip' } }], minItems: 1 },
        Fields: {
          type: 'object',
          properties: { items: pair, additionalItems: { type: 'string' } },
        },
      },
    },
  })

  assert.match(output, /export type Pair = readonly \[string, number\]/)
  const first = output.match(/export type Referenced = readonly \[([\w$]+), number\]/)?.[1]
  assert.ok(output.includes(`export type ${first} = string`))
  assert.match(output, /export type Shorter = readonly \[\(string\)\?, \(number\)\?\]/)
  assert.match(output, /export type Open = readonly \[string, \.\.\.globalThis\.Array<unknown>\]/)
  assert.match(output, /readonly "items"\?: readonly \[.*?\], readonly "additionalItems"\?: string/)
})

test('normalizes nullable schemas and scopes local references throughout Draft-07 tuples', () => {
  const output = generateOpenApiTypesSource({
    components: {
      schemas: {
        Value: { type: 'boolean' },
        Tuple: {
          type: 'array',
          $defs: { Value: { type: 'string' }, Rest: { type: 'number' } },
          items: [{ $ref: '#/$defs/Value' }, { type: 'boolean', nullable: true }],
          minItems: 2,
          additionalItems: { $ref: '#/$defs/Rest', nullable: true },
        },
      },
    },
  })

  const tuple = output.match(
    /export type Tuple = readonly \[([\w$]+), boolean \| null, \.\.\.globalThis\.Array<([\w$]+) \| null>\]/
  )
  assert.ok(tuple)
  assert.ok(output.includes(`export type ${tuple[1]} = string`))
  assert.ok(output.includes(`export type ${tuple[2]} = number`))
})

test('skips extensions in paths and responses while keeping webhook and header names', () => {
  const output = generateOpenApiTypesSource({
    paths: {
      'x-path': { get: { operationId: 'ignored' } },
      '/items': {
        get: {
          responses: {
            'x-response': {},
            'x-null': null,
            200: { headers: { 'x-request-id': { schema: { type: 'string' } } } },
          },
        },
      },
    },
    webhooks: { 'x-event': { post: { responses: { 204: {} } } } },
  })

  assert.doesNotMatch(output, /x-path|ignored|x-response|x-null/)
  assert.match(output, /readonly "\/items": \{/)
  assert.match(output, /readonly "x-request-id"\?: string/)
  assert.match(output, /export interface webhooks \{\s*readonly "x-event": \{/)
})

test('emits inline and reusable webhook path items, including keyword names', () => {
  const output = generateOpenApiTypesSource({
    openapi: '3.1.0',
    webhooks: {
      example: {
        post: {
          operationId: 'onEvent',
          requestBody: { required: true, ...json({ type: 'string' }) },
          responses: { 204: {} },
        },
      },
      nullable: { $ref: '#/components/pathItems/Event' },
    },
    components: {
      pathItems: { Event: { post: { operationId: 'onChange', responses: { 200: {} } } } },
    },
  })

  assert.match(
    output,
    /export interface webhooks \{\s*readonly example: \{[\s\S]*?readonly post: operations\["onEvent"\]/
  )
  assert.match(output, /readonly nullable: components\["pathItems"\]\["Event"\]/)
  assert.match(output, /readonly post: operations\["onChange"\]/)
  assert.match(
    output,
    /export interface operations \{\s*readonly onEvent: \{[\s\S]*?readonly onChange: \{/
  )
  assert.match(output, /export type OnEventRequestApplicationJson = string/)
})
