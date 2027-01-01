import { fileURLToPath } from 'node:url'

import { NodeRuntime, NodeServices } from '@effect/platform-node'
import { Config, Console, Effect, FileSystem, Layer, Path, Predicate, Schema, Stream } from 'effect'
import { FetchHttpClient, HttpClient, HttpClientResponse } from 'effect/http'
import { ChildProcess, ChildProcessSpawner } from 'effect/process'
import { parse as parseJsonc } from 'jsonc-parser'
import { format } from 'oxfmt'

import { generateFgaRequirementsSource } from './fga-requirements.mjs'
import { generateOpenApiTypesSource } from './generate-openapi-types.mjs'

const oxfmtConfigPath = fileURLToPath(new URL('../../../.oxfmtrc.jsonc', import.meta.url))

export const FGA_REQUIREMENTS_FILENAME = 'fga-requirements.ts'

export const typesDirectory = Config.String('API_TYPES_DIRECTORY').pipe(
  Config.withDefault(fileURLToPath(new URL('../types', import.meta.url)))
)

export const productionSpecifications = Config.String('PLATFORM_API_OPENAPI_URL').pipe(
  Config.withDefault('https://api.supabase.com/api/platform-json'),
  Config.map((platformUrl) => [
    { name: 'api-v1', url: 'https://api.supabase.com/api/v1-json' },
    { name: 'api-v2', url: 'https://api.supabase.com/api/v2-json' },
    { name: 'platform', url: platformUrl },
  ])
)

export class SpecificationFetchError extends Schema.TaggedError()('SpecificationFetchError', {
  specification: Schema.String,
  url: Schema.String,
  cause: Schema.Defect(),
}) {
  get message() {
    return `Could not fetch the ${this.specification} OpenAPI specification from ${this.url}.`
  }
}

export class FormatError extends Schema.TaggedError()('FormatError', {
  filename: Schema.String,
  cause: Schema.Defect(),
}) {
  get message() {
    return `Could not format the generated ${this.filename}.`
  }
}

export class DiffError extends Schema.TaggedError()('DiffError', {
  filename: Schema.String,
  exitCode: Schema.Number,
}) {
  get message() {
    return `diff exited with code ${this.exitCode} while comparing ${this.filename}.`
  }
}

export class TypesMismatchError extends Schema.TaggedError()('TypesMismatchError', {
  files: Schema.Array(Schema.String),
}) {
  get message() {
    return `Committed API types do not match production: ${this.files.join(', ')}`
  }
}

const SupportedOpenApiVersion = Schema.String.check(Schema.isPattern(/^3\.[01]\.\d+(?:[-+].+)?$/))
const OpenApiSpecification = Schema.StructWithRest(
  Schema.Struct({ openapi: SupportedOpenApiVersion }),
  [Schema.Record(Schema.String, Schema.Unknown)]
)

// oxfmt's `format()` API does not discover config files, so read the repository config directly.
// Its `overrides` and `ignorePatterns` only target other paths in the monorepo.
const loadFormatConfig = Effect.gen(function* () {
  const fs = yield* FileSystem.FileSystem
  const errors = []
  const parsed = parseJsonc(yield* fs.readFileString(oxfmtConfigPath), errors, {
    allowTrailingComma: true,
  })
  if (errors.length > 0 || !Predicate.isObject(parsed)) {
    return yield* new FormatError({
      filename: oxfmtConfigPath,
      cause:
        errors.length > 0
          ? errors
          : new TypeError('Formatter configuration root must be a JSON object.'),
    })
  }
  const { $schema, overrides, ignorePatterns, ...config } = parsed
  return config
})

const formatSource = Effect.fn('formatSource')(function* (filename, source, config) {
  const { code, errors } = yield* Effect.tryPromise({
    try: () => format(filename, source, config),
    catch: (cause) => new FormatError({ filename, cause }),
  })
  if (errors.length > 0) return yield* new FormatError({ filename, cause: errors })
  return code
})

export const generatedFilenames = (specifications) => [
  ...specifications.map(({ name }) => `${name}.d.ts`),
  FGA_REQUIREMENTS_FILENAME,
]

export const fetchOpenApiSpecifications = Effect.fn('fetchOpenApiSpecifications')(
  function* (specifications) {
    const client = HttpClient.filterStatusOk(yield* HttpClient.HttpClient)
    return yield* Effect.forEach(
      specifications,
      ({ name, url }) =>
        client.get(url).pipe(
          Effect.flatMap(HttpClientResponse.schemaBodyJson(OpenApiSpecification)),
          Effect.timeout('30 seconds'),
          Effect.map((spec) => ({ name, spec })),
          Effect.mapError(
            (cause) => new SpecificationFetchError({ specification: name, url, cause })
          )
        ),
      { concurrency: 'unbounded' }
    )
  }
)

// Fetches the given OpenAPI specifications and writes types generated from them into `directory`,
// formatted with the repository's oxfmt config. Shared by `verifyProductionTypes` (which generates
// into a throwaway directory to diff against the committed types) and the `generate-*-types.mjs`
// scripts (which generate directly into the committed types directory).
export const generateTypes = Effect.fn('generateTypes')(function* (specifications, directory) {
  const fs = yield* FileSystem.FileSystem
  const path = yield* Path.Path
  const [fetched, formatConfig] = yield* Effect.all(
    [fetchOpenApiSpecifications(specifications), loadFormatConfig],
    { concurrency: 'unbounded' }
  )

  const files = [
    ...fetched.map(({ name, spec }) => [`${name}.d.ts`, generateOpenApiTypesSource(spec)]),
    [FGA_REQUIREMENTS_FILENAME, generateFgaRequirementsSource(fetched)],
  ]
  yield* Effect.forEach(
    files,
    ([filename, source]) =>
      formatSource(filename, source, formatConfig).pipe(
        Effect.flatMap((code) => fs.writeFileString(path.join(directory, filename), code))
      ),
    { concurrency: 'unbounded', discard: true }
  )
})

export const findMismatchedTypes = Effect.fn('findMismatchedTypes')(function* (
  specifications,
  { generatedTypesDirectory, typesDirectory }
) {
  const fs = yield* FileSystem.FileSystem
  const path = yield* Path.Path
  return yield* Effect.filter(generatedFilenames(specifications), (filename) =>
    Effect.all([
      fs.readFileString(path.join(generatedTypesDirectory, filename)),
      fs.readFileString(path.join(typesDirectory, filename)),
    ]).pipe(Effect.map(([generated, committed]) => generated !== committed))
  )
})

const unifiedDiff = Effect.fn('unifiedDiff')(function* (filename, committedFile, generatedFile) {
  const spawner = yield* ChildProcessSpawner.ChildProcessSpawner
  const handle = yield* spawner.spawn(
    ChildProcess.make('diff', [
      '-u',
      '--label',
      `committed/${filename}`,
      '--label',
      `production/${filename}`,
      committedFile,
      generatedFile,
    ])
  )
  const [diff, exitCode] = yield* Effect.all(
    [handle.stdout.pipe(Stream.decodeText(), Stream.mkString), handle.exitCode],
    { concurrency: 'unbounded' }
  )
  // diff exits with 1 when the files differ and 2 when it could not compare them.
  if (exitCode > 1) return yield* new DiffError({ filename, exitCode })
  return diff
}, Effect.scoped)

export const reportTypeDifferences = Effect.fn('reportTypeDifferences')(function* (
  filenames,
  { generatedTypesDirectory, typesDirectory }
) {
  const fs = yield* FileSystem.FileSystem
  const path = yield* Path.Path
  const summaryPath = yield* Config.String('GITHUB_STEP_SUMMARY').pipe(Config.withDefault(''))
  const summary = [
    '## Production API type differences',
    '',
    'Committed types differ from production. `-` lines are committed; `+` lines are production.',
    '',
  ]

  for (const filename of filenames) {
    const diff = yield* unifiedDiff(
      filename,
      path.join(typesDirectory, filename),
      path.join(generatedTypesDirectory, filename)
    )
    yield* Console.log(`${filename}\n${diff}`)
    const preview = diff.slice(0, 60_000)
    const escaped = preview.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
    summary.push(`### ${filename}`, '', `<pre>${escaped}</pre>`, '')
    if (preview.length < diff.length) {
      summary.push('Diff preview truncated. See the verification step logs for the full diff.', '')
    }
  }

  if (summaryPath) yield* fs.writeFileString(summaryPath, `${summary.join('\n')}\n`, { flag: 'a' })
})

export const verifyProductionTypes = Effect.gen(function* () {
  const fs = yield* FileSystem.FileSystem
  const specifications = yield* productionSpecifications
  const directories = {
    typesDirectory: yield* typesDirectory,
    generatedTypesDirectory: yield* fs.makeTempDirectoryScoped({ prefix: 'api-types-' }),
  }

  yield* generateTypes(specifications, directories.generatedTypesDirectory)
  const changedTypes = yield* findMismatchedTypes(specifications, directories)
  if (changedTypes.length > 0) {
    yield* reportTypeDifferences(changedTypes, directories)
    return yield* new TypesMismatchError({ files: changedTypes })
  }
}).pipe(Effect.scoped, Effect.withSpan('verifyProductionTypes'))

export const regenerateCommittedTypes = Effect.fn('regenerateCommittedTypes')(
  function* (specifications) {
    yield* generateTypes(yield* specifications, yield* typesDirectory)
  }
)

export const runMain = (program) =>
  NodeRuntime.runMain(
    program.pipe(Effect.provide(Layer.mergeAll(NodeServices.layer, FetchHttpClient.layer)))
  )

if (import.meta.main) runMain(verifyProductionTypes)
