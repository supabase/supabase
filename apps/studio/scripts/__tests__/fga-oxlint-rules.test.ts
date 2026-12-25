import { createRequire } from 'node:module'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { RuleTester } from 'oxlint/plugins-dev'
import { createFileSystemLayer } from 'typescript/fs'
import { API, ModuleKind, ModuleResolutionKind, ScriptTarget } from 'typescript/sync'
import { afterAll, describe, expect, it } from 'vitest'

import { checkSourceFileForGrantedQueryOptions } from '../check-granted-query-options'

type Rule = Parameters<RuleTester['run']>[1]

const { rules } = createRequire(import.meta.url)('../oxlint-rules/fga.cjs') as {
  rules: Record<string, Rule>
}

RuleTester.describe = describe
RuleTester.it = it

const ruleTester = new RuleTester({
  languageOptions: { sourceType: 'module' },
})

ruleTester.run('no-unguarded-migrating', rules['no-unguarded-migrating'], {
  valid: [
    `get('/v1/projects/{ref}/branches', { grant })`,
    `get('/v1/projects/{ref}/branches', { grant: unguarded.byDesign('reason') })`,
    `const migrating = other.migrating`,
  ],
  invalid: [
    {
      code: `get('/v1/projects/{ref}/branches', { grant: unguarded.migrating })`,
      errors: [{ messageId: 'migrating' }],
    },
  ],
})

ruleTester.run('unguarded-by-design-reason', rules['unguarded-by-design-reason'], {
  valid: [`unguarded.byDesign('optimistic call')`, 'unguarded.byDesign(`optimistic call`)'],
  invalid: [
    { code: `unguarded.byDesign()`, errors: [{ messageId: 'reason' }] },
    { code: `unguarded.byDesign('')`, errors: [{ messageId: 'reason' }] },
    { code: `unguarded.byDesign('  ')`, errors: [{ messageId: 'reason' }] },
    { code: `unguarded.byDesign(reason)`, errors: [{ messageId: 'reason' }] },
    { code: 'unguarded.byDesign(`because ${reason}`)', errors: [{ messageId: 'reason' }] },
    { code: `unguarded.byDesign('a', 'b')`, errors: [{ messageId: 'reason' }] },
    { code: `const make = unguarded.byDesign`, errors: [{ messageId: 'reason' }] },
  ],
})

const IMPORT_POST = `import { post } from '@/data/fetchers'\n`

ruleTester.run('no-fetch-type-bypass', rules['no-fetch-type-bypass'], {
  valid: [
    IMPORT_POST + `post('/platform/feedback/send', { body, grant })`,
    // Suppressing a params mismatch inside the init doesn't hide the grant.
    IMPORT_POST +
      `post('/platform/auth/{ref}/validate/spam', {
  // @ts-expect-error the spec omits the path param
  params: { path: { ref } },
  grant,
})`,
    // Directives on calls to other `post` functions are fine.
    `import { post } from './platform-webhooks-fetchers'\n// @ts-expect-error\npost('/x', {})`,
    `// @ts-expect-error\npost('/x', {})`,
  ],
  invalid: [
    {
      code: IMPORT_POST + `// @ts-expect-error\npost('/platform/feedback/send', { body })`,
      errors: [{ messageId: 'tsDirective', data: { name: 'post' } }],
    },
    {
      code:
        IMPORT_POST + `// @ts-ignore reason\n// more context\npost('/platform/feedback/send', {})`,
      errors: [{ messageId: 'tsDirective' }],
    },
    {
      code: IMPORT_POST + `await post(\n  // @ts-ignore\n  path,\n  { grant }\n)`,
      errors: [{ messageId: 'tsDirective' }],
    },
    {
      code:
        IMPORT_POST +
        `post('/platform/feedback/send', {\n  body,\n  // @ts-expect-error\n  grant,\n})`,
      errors: [{ messageId: 'tsDirective' }],
    },
    {
      code: `// @ts-nocheck\n` + IMPORT_POST + `post('/platform/feedback/send', {})`,
      errors: [{ messageId: 'tsDirective' }],
    },
    {
      code: `import { del as remove } from './fetchers'\n// @ts-ignore\nremove('/x', {})`,
      filename: 'data/example-mutation.ts',
      errors: [{ messageId: 'tsDirective', data: { name: 'del' } }],
    },
    {
      code: `import { fetchGet, fetchPost } from '@/data/fetchers'`,
      errors: [
        { messageId: 'untypedFetch', data: { name: 'fetchGet' } },
        { messageId: 'untypedFetch', data: { name: 'fetchPost' } },
      ],
    },
  ],
})

const FIXTURE_DIR = resolve(dirname(fileURLToPath(import.meta.url)), 'fixtures/fga')
const FIXTURE_FILE = resolve(FIXTURE_DIR, 'file.ts')
const FIXTURE_IMPORT = `import { apiKeysQueryOptions } from './granted'\n`

describe('granted query options', () => {
  const api = new API({ cwd: FIXTURE_DIR })

  afterAll(() => {
    api.close()
  })

  function runCheck(code: string) {
    const snapshot = api.createSnapshot({
      fileSystem: createFileSystemLayer([[FIXTURE_FILE, code]]),
      createPrograms: [
        {
          rootFiles: [FIXTURE_FILE],
          compilerOptions: {
            target: ScriptTarget.ES2022,
            module: ModuleKind.ESNext,
            moduleResolution: ModuleResolutionKind.Bundler,
            strict: true,
          },
        },
      ],
    })
    try {
      const project = snapshot.getProjects()[0]
      if (!project) throw new Error('Missing query options project')
      const source = project.program.getSourceFile(FIXTURE_FILE)
      if (!source) throw new Error('Missing query options fixture')
      return checkSourceFileForGrantedQueryOptions(source, project.checker)
    } finally {
      snapshot.dispose()
    }
  }

  it.each([
    [
      'passing caller options as second argument',
      FIXTURE_IMPORT +
        `declare const grant: object\ndeclare const select: boolean\nexport const a = apiKeysQueryOptions({ projectRef: 'x', grant }, { enabled: select })`,
    ],
    [
      'spreading unbranded plainQueryOptions',
      `import { plainQueryOptions } from './granted'\nexport const a = { ...plainQueryOptions({ projectRef: 'x' }), enabled: true }`,
    ],
    [
      'Object.assign on unbranded plainQueryOptions',
      `import { plainQueryOptions } from './granted'\nconst opts = plainQueryOptions({ projectRef: 'x' })\nexport const a = Object.assign(opts, { enabled: true })`,
    ],
    [
      'spreading unrelated objects while reading properties off granted options',
      FIXTURE_IMPORT +
        `const opts = apiKeysQueryOptions({ projectRef: 'x' })\nexport const a = { ...{ enabled: true }, key: opts.queryKey }`,
    ],
    [
      'Object.assign on unrelated objects',
      FIXTURE_IMPORT +
        `const opts = apiKeysQueryOptions({ projectRef: 'x' })\nexport const a = Object.assign({}, { enabled: true })`,
    ],
  ])('allows %s', (_label, code) => {
    expect(runCheck(code)).toEqual([])
  })

  it.each([
    [
      'direct spread of factory call',
      FIXTURE_IMPORT +
        `declare const grant: object\nexport const a = { ...apiKeysQueryOptions({ projectRef: 'x', grant }), enabled: true }`,
      1,
    ],
    [
      'spread with variable arguments',
      FIXTURE_IMPORT +
        `const variables = { projectRef: 'x' }\nexport const a = { ...apiKeysQueryOptions(variables), enabled: true }`,
      1,
    ],
    [
      'spread with spread props passed in',
      FIXTURE_IMPORT +
        `declare const props: { projectRef: string; grant: object }\nexport const a = { ...apiKeysQueryOptions({ ...props }), enabled: true }`,
      1,
    ],
    [
      'options stored in variable then spread',
      FIXTURE_IMPORT +
        `const opts = apiKeysQueryOptions({ projectRef: 'x' })\nexport const a = { ...opts, enabled: true }`,
      1,
    ],
    [
      'namespace import member call',
      `import * as granted from './granted'\nexport const a = { ...granted.apiKeysQueryOptions({ projectRef: 'x' }), enabled: true }`,
      1,
    ],
    [
      'renamed import',
      `import { apiKeysQueryOptions as getKeys } from './granted'\nexport const a = { ...getKeys({ projectRef: 'x' }), enabled: true }`,
      1,
    ],
    [
      'local wrapper returning factory result',
      FIXTURE_IMPORT +
        `const wrapped = (projectRef: string) => apiKeysQueryOptions({ projectRef })\nexport const a = { ...wrapped('x'), enabled: true }`,
      1,
    ],
    [
      'calling grantedQueryOptions helper directly',
      `import { grantedQueryOptions } from '../../../../data/granted-query-options'\nexport const a = { ...grantedQueryOptions({ queryKey: ['x'], queryFn: undefined }), enabled: true }`,
      1,
    ],
    [
      'Object.assign with granted options as target',
      FIXTURE_IMPORT +
        `const opts = apiKeysQueryOptions({ projectRef: 'x' })\nexport const a = Object.assign(opts, { enabled: true })`,
      1,
    ],
    [
      'Object.assign with granted options as source',
      FIXTURE_IMPORT +
        `const opts = apiKeysQueryOptions({ projectRef: 'x' })\nexport const a = Object.assign({}, opts, { enabled: true })`,
      1,
    ],
    [
      'Object.assign preserving brand into later spread',
      FIXTURE_IMPORT +
        `const opts = Object.assign(apiKeysQueryOptions({ projectRef: 'x' }), { enabled: true })\nexport const a = { ...opts }`,
      2,
    ],
    [
      'parentheses and type assertions',
      FIXTURE_IMPORT +
        `const opts = apiKeysQueryOptions({ projectRef: 'x' })\nexport const a = { ...(opts as typeof opts), enabled: true }`,
      1,
    ],
    [
      'aliases retaining brand',
      FIXTURE_IMPORT +
        `const opts = apiKeysQueryOptions({ projectRef: 'x' })\nconst alias = opts\nexport const a = { ...alias, enabled: true }`,
      1,
    ],
    [
      'branded union member',
      FIXTURE_IMPORT +
        `const opts = apiKeysQueryOptions({ projectRef: 'x' })\ndeclare const maybe: typeof opts | { enabled: boolean }\nexport const a = { ...maybe }`,
      1,
    ],
    [
      'non-ASCII text before spread',
      FIXTURE_IMPORT +
        `const opts = apiKeysQueryOptions({ projectRef: 'x' })\nexport const a = { note: '😀', ...opts, enabled: true }`,
      1,
    ],
    [
      'inline oxlint/eslint disable comments cannot bypass the check',
      FIXTURE_IMPORT +
        `const opts = apiKeysQueryOptions({ projectRef: 'x' })\n// oxlint-disable-next-line\n// eslint-disable-next-line\nexport const a = { ...opts }`,
      1,
    ],
  ])('flags %s', (_label, code, expectedCount) => {
    const violations = runCheck(code)
    expect(violations).toHaveLength(expectedCount)
  })
})
