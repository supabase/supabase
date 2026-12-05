import assert from 'node:assert/strict'
import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'

import { NodeServices } from '@effect/platform-node'
import { Effect, Layer } from 'effect'
import { HttpClient, HttpClientResponse } from 'effect/http'

import { generateTypes } from './verify-production-types.mjs'

const specification = {
  openapi: '3.0.0',
  components: {
    schemas: {
      CreateScopedAccessTokenBody: {
        type: 'object',
        properties: {
          permissions: { type: 'array', items: { type: 'string', enum: ['project_admin_read'] } },
        },
      },
    },
  },
  paths: {
    '/v1/projects': {
      get: {
        operationId: 'v1-list-projects',
        'x-fga-permissions': [['project_admin_read']],
        responses: { 200: { description: 'OK' } },
      },
    },
  },
}

test('generateTypes fetches specifications and writes formatted types into the given directory', async (t) => {
  const directory = await mkdtemp(join(tmpdir(), 'api-types-generate-'))
  t.after(() => rm(directory, { recursive: true, force: true }))
  const httpClient = Layer.succeed(
    HttpClient.HttpClient,
    HttpClient.make((request) =>
      Effect.succeed(HttpClientResponse.fromWeb(request, Response.json(specification)))
    )
  )

  await Effect.runPromise(
    generateTypes([{ name: 'api-v1', url: 'https://example.com/api/v1-json' }], directory).pipe(
      Effect.provide(Layer.merge(NodeServices.layer, httpClient))
    )
  )

  // Single quotes show that oxfmt ran with the repository config.
  const declarations = await readFile(join(directory, 'api-v1.d.ts'), 'utf8')
  assert.match(declarations, /get: operations\['v1-list-projects'\]/)
  const fga = await readFile(join(directory, 'fga-requirements.ts'), 'utf8')
  assert.match(fga, /'GET \/v1\/projects': \[\['project_admin_read'\]\]/)
})
