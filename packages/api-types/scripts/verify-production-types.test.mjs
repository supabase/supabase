import assert from 'node:assert/strict'
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'

import { NodeServices } from '@effect/platform-node'
import { ConfigProvider, Console, Effect, FileSystem, Layer } from 'effect'
import { HttpClient, HttpClientError, HttpClientResponse } from 'effect/http'

import {
  fetchOpenApiSpecifications,
  findMismatchedTypes,
  generateTypes,
  reportTypeDifferences,
} from './verify-production-types.mjs'

const run = (effect, layer = Layer.empty) =>
  Effect.runPromise(effect.pipe(Effect.provide(Layer.merge(NodeServices.layer, layer))))

const httpClient = (respond) =>
  Layer.succeed(
    HttpClient.HttpClient,
    HttpClient.make((request) => respond(request))
  )

const respondWith = (body, status = 200) =>
  httpClient((request) =>
    Effect.succeed(HttpClientResponse.fromWeb(request, new Response(body, { status })))
  )

const makeTypesDirectories = async (t, files) => {
  const directory = await mkdtemp(join(tmpdir(), 'api-types-test-'))
  t.after(() => rm(directory, { recursive: true, force: true }))
  const directories = {
    typesDirectory: join(directory, 'committed'),
    generatedTypesDirectory: join(directory, 'production'),
  }
  await mkdir(directories.typesDirectory)
  await mkdir(directories.generatedTypesDirectory)
  for (const [filename, [committed, generated]] of Object.entries(files)) {
    await writeFile(join(directories.typesDirectory, filename), committed)
    await writeFile(join(directories.generatedTypesDirectory, filename), generated)
  }
  return { directory, ...directories }
}

test('reports unified diffs in logs and appends an escaped, bounded Actions summary', async (t) => {
  const { directory, ...directories } = await makeTypesDirectories(t, {
    'api-v1.d.ts': ['type A = string\n', 'type A = Array<number>\n'],
    'platform.d.ts': ['old\n', 'new\n'.repeat(20_000)],
  })
  const summaryPath = join(directory, 'summary.md')
  await writeFile(summaryPath, 'Existing summary\n')
  const logs = []
  const testConsole = Object.assign(Object.create(console), { log: (value) => logs.push(value) })
  const report = (filenames, config) =>
    run(
      reportTypeDifferences(filenames, directories).pipe(
        Effect.provideService(Console.Console, testConsole)
      ),
      ConfigProvider.layer(ConfigProvider.fromUnknown(config))
    )

  await report(['api-v1.d.ts', 'platform.d.ts'], { GITHUB_STEP_SUMMARY: summaryPath })
  assert.equal(logs.length, 2)
  assert.match(logs[0], /--- committed\/api-v1.d.ts\n\+\+\+ production\/api-v1.d.ts/)
  assert.match(logs[0], /@@ -1 \+1 @@/)
  assert.match(logs[0], /-type A = string\n\+type A = Array<number>/)
  assert.ok(logs[1].length > 60_000)
  const summary = await readFile(summaryPath, 'utf8')
  assert.ok(summary.startsWith('Existing summary\n'))
  assert.match(summary, /Array&lt;number&gt;/)
  assert.match(summary, /### platform.d.ts/)
  assert.match(summary, /Diff preview truncated/)
  assert.ok(summary.length < 62_000)

  await report(['api-v1.d.ts'], {})
  assert.equal(await readFile(summaryPath, 'utf8'), summary)
  await assert.rejects(
    report(['missing.d.ts'], {}),
    (error) => error._tag === 'DiffError' && error.exitCode === 2
  )
})

const specifications = [
  { name: 'api-v1', url: 'https://example.com/api/v1-json' },
  { name: 'platform', url: 'https://example.com/api/platform-json' },
]

test('fetches and parses every OpenAPI specification', async () => {
  const parsed = await run(
    fetchOpenApiSpecifications(specifications),
    httpClient((request) =>
      Effect.succeed(
        HttpClientResponse.fromWeb(
          request,
          Response.json({ openapi: '3.0.0', info: { url: request.url } })
        )
      )
    )
  )

  assert.deepEqual(parsed, [
    {
      name: 'api-v1',
      spec: { openapi: '3.0.0', info: { url: 'https://example.com/api/v1-json' } },
    },
    {
      name: 'platform',
      spec: { openapi: '3.0.0', info: { url: 'https://example.com/api/platform-json' } },
    },
  ])
})

test('returns no mismatches when generated types match committed types', async (t) => {
  const directories = await makeTypesDirectories(t, {
    'api-v1.d.ts': ['same', 'same'],
    'platform.d.ts': ['same', 'same'],
    'fga-requirements.ts': ['same', 'same'],
  })

  assert.deepEqual(await run(findMismatchedTypes(specifications, directories)), [])
})

test('reports every generated file that differs from its committed counterpart', async (t) => {
  const directories = await makeTypesDirectories(t, {
    'api-v1.d.ts': ['same', 'same'],
    'platform.d.ts': ['committed platform type', 'new platform type'],
    'fga-requirements.ts': ['committed requirements', 'new requirements'],
  })

  assert.deepEqual(await run(findMismatchedTypes(specifications, directories)), [
    'platform.d.ts',
    'fga-requirements.ts',
  ])
})

const rejectsFetch = (layer) =>
  assert.rejects(
    run(fetchOpenApiSpecifications([specifications[0]]), layer),
    (error) =>
      error._tag === 'SpecificationFetchError' &&
      error.message ===
        'Could not fetch the api-v1 OpenAPI specification from https://example.com/api/v1-json.'
  )

test('rejects unsuccessful OpenAPI responses', () =>
  rejectsFetch(respondWith(JSON.stringify({ openapi: '3.1.0' }), 503)))

test('rejects malformed OpenAPI responses', async () => {
  await rejectsFetch(respondWith('{bad json'))
  await rejectsFetch(respondWith('[]'))
  await rejectsFetch(respondWith('{"status":"ok"}'))
})

test('accepts OpenAPI 3.1 and rejects unsupported versions before generation', async () => {
  const spec = { openapi: '3.1.0' }
  assert.deepEqual(
    await run(fetchOpenApiSpecifications([specifications[0]]), respondWith(JSON.stringify(spec))),
    [{ name: 'api-v1', spec }]
  )
  for (const openapi of ['bogus', '2.0', '3.2.0']) {
    await rejectsFetch(respondWith(JSON.stringify({ openapi })))
  }
})

test('rejects failed OpenAPI requests', () =>
  rejectsFetch(
    httpClient((request) =>
      Effect.fail(
        new HttpClientError.HttpClientError({
          reason: new HttpClientError.TransportError({
            request,
            cause: new Error('network unavailable'),
          }),
        })
      )
    )
  ))

test('requires a JSON object as the formatter configuration root', async () => {
  const spec = {
    openapi: '3.1.0',
    components: {
      schemas: {
        CreateScopedAccessTokenBody: { properties: { permissions: { items: { enum: ['read'] } } } },
      },
    },
  }
  const generate = (config) => {
    const fs = FileSystem.makeNoop({
      readFileString: () => Effect.succeed(config),
      writeFileString: () => Effect.void,
    })
    return run(
      generateTypes([specifications[0]], '/unused').pipe(
        Effect.provideService(FileSystem.FileSystem, fs)
      ),
      respondWith(JSON.stringify(spec))
    )
  }

  for (const config of ['{"semi": false,,}', '[]', 'false', 'null', '"str"', '123']) {
    await assert.rejects(
      generate(config),
      (error) => error._tag === 'FormatError' && error.filename.endsWith('.oxfmtrc.jsonc')
    )
  }
  await generate('{}')
})
