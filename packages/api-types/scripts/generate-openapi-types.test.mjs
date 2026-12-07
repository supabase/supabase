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

  assert.match(output, /\/\*\* @deprecated \*\/\n\s*get: operations\["get-item"\]/)
  // Identifier-like operation ids must still be string literals when indexing `operations`.
  assert.match(output, /post: operations\["createItem"\]/)
  assert.match(output, /query\?: GetItemQuery\n\s*header\?: never\n\s*path: GetItemPath/)
  assert.match(output, /200: \{[^}]*\}\n\s*content: \{\n\s*"application\/json": Item\n/)
  assert.match(output, /204: \{[^}]*\}\n\s*content\?: never/)
  assert.match(
    output,
    /requestBody: \{\n\s*content: \{\n\s*"application\/json": CreateItemRequestApplicationJson/
  )
  assert.match(output, /export type CreateItem201ApplicationJson = globalThis\.ReadonlyArray<Item>/)
  assert.match(output, /schemas: \{\n\s*Item: Item\n/)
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
  assert.match(output, /schemas: \{[^}]*\bexample: Example\n/)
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
  assert.match(output, /schemas: \{[^}]*\bRecord: Record\d+\n/)
  assert.match(output, /export type TypedNullableAllOf = \{ readonly "a": string \} \| null/)
  assert.match(
    output,
    /export type EdgeQuery = \{ readonly "blocked"\?: never, readonly "contentBlocked"\?: never \}/
  )
  assert.match(output, /200: \{[^}]*\}\n\s*content: \{\n\s*"application\/json": never\n/)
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
