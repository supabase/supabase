import { describe, expect, it } from 'vitest'

import {
  formatFunctionBodyToFiles,
  getDefaultSelectedFileId,
  getEntrypointFileName,
  getFunctionZipEntries,
  getUnimportedFiles,
} from './EdgeFunctions.utils'

describe('formatFunctionBodyToFiles', () => {
  it('returns no files when there is no entrypoint path', () => {
    const files = [{ name: 'index.ts', content: 'a' }]
    const result = formatFunctionBodyToFiles({ functionBody: { files, metadata: {} } })
    expect(result).toEqual([])
  })

  it('rewrites nested file paths relative to a nested entrypoint', () => {
    const files = [
      { name: 'functions/hello/index.ts', content: 'a' },
      { name: 'functions/hello/utils/helper.ts', content: 'b' },
    ]
    const result = formatFunctionBodyToFiles({
      functionBody: { files, metadata: { deno2_entrypoint_path: 'functions/hello/index.ts' } },
    })
    expect(result.map((f) => f.name)).toEqual(['index.ts', 'utils/helper.ts'])
  })

  it('leaves file paths unmodified when the entrypoint is a bare filename at the root', () => {
    const files = [{ name: 'index.ts', content: 'a' }]
    const result = formatFunctionBodyToFiles({
      functionBody: { files, metadata: { deno2_entrypoint_path: 'index.ts' } },
    })
    expect(result.map((f) => f.name)).toEqual(['index.ts'])
  })

  it('falls back to parsing a URL entrypoint when no file name matches', () => {
    const files = [
      { name: 'functions/hello/index.ts', content: 'a' },
      { name: 'functions/hello/utils/helper.ts', content: 'b' },
    ]
    const result = formatFunctionBodyToFiles({
      functionBody: { files, metadata: {} },
      entrypointPath: 'https://edge.supabase.com/deploy/abc123/main.ts',
    })
    // the URL's parsed base path ('/deploy/abc123') shares no common prefix with
    // the relative file names, so they're left unmodified (per commonPath)
    expect(result.map((f) => f.name)).toEqual([
      'functions/hello/index.ts',
      'functions/hello/utils/helper.ts',
    ])
  })

  it('leaves a file unmodified when it shares no common path with the base path', () => {
    const files = [
      { name: 'functions/hello/index.ts', content: 'a' },
      { name: 'unrelated/other.ts', content: 'b' },
    ]
    const result = formatFunctionBodyToFiles({
      functionBody: { files, metadata: { deno2_entrypoint_path: 'functions/hello/index.ts' } },
    })
    expect(result.map((f) => f.name)).toEqual(['index.ts', 'unrelated/other.ts'])
  })

  it('assigns sequential ids and preserves content', () => {
    const files = [
      { name: 'a.ts', content: 'foo' },
      { name: 'b.ts', content: 'bar' },
    ]
    const result = formatFunctionBodyToFiles({
      functionBody: { files, metadata: { deno2_entrypoint_path: 'a.ts' } },
    })
    expect(result).toEqual([
      { id: 1, name: 'a.ts', content: 'foo', state: 'unchanged' },
      { id: 2, name: 'b.ts', content: 'bar', state: 'unchanged' },
    ])
  })

  it('does not mutate functionBody.files so cached multipart paths stay intact for ZIP downloads', () => {
    const functionBody = {
      files: [
        { name: 'source/auth/index.ts', content: 'entry' },
        { name: 'source/auth/auth/handler.ts', content: 'nested' },
        { name: 'source/auth/handler.ts', content: 'root' },
      ],
      metadata: { deno2_entrypoint_path: 'source/auth/index.ts' },
    }

    const formatted = formatFunctionBodyToFiles({ functionBody })
    expect(formatted.map((f) => f.name)).toEqual(['auth/handler.ts', 'handler.ts', 'index.ts'])
    expect(functionBody.files.map((f) => f.name)).toEqual([
      'source/auth/index.ts',
      'source/auth/auth/handler.ts',
      'source/auth/handler.ts',
    ])

    const zipEntries = getFunctionZipEntries({
      files: functionBody.files,
      slug: 'auth',
      source: 'multipart',
    })
    expect(zipEntries.map((e) => e.path)).toEqual(['index.ts', 'auth/handler.ts', 'handler.ts'])

    const frozenBody = {
      files: [Object.freeze({ name: 'source/auth/index.ts', content: 'entry' })],
      metadata: { deno2_entrypoint_path: 'source/auth/index.ts' },
    }
    expect(formatFunctionBodyToFiles({ functionBody: frozenBody }).map((f) => f.name)).toEqual([
      'index.ts',
    ])
  })

  it('preserves shared-module and nested-entrypoint multipart paths for ZIP downloads after formatting', () => {
    const sharedBody = {
      files: [
        { name: 'source/auth/index.ts', content: 'entry' },
        { name: 'source/auth/../_shared/auth/jwt.ts', content: 'jwt' },
      ],
      metadata: { deno2_entrypoint_path: 'source/auth/index.ts' },
    }
    formatFunctionBodyToFiles({ functionBody: sharedBody })
    expect(
      getFunctionZipEntries({
        files: sharedBody.files,
        slug: 'auth',
        source: 'multipart',
      }).map((e) => e.path)
    ).toEqual(['src/index.ts', '_shared/auth/jwt.ts'])

    const nestedBody = {
      files: [
        { name: 'source/hello/app/index.ts', content: 'entry' },
        { name: 'source/hello/deno.json', content: '{}' },
      ],
      metadata: { deno2_entrypoint_path: 'source/hello/app/index.ts' },
    }
    formatFunctionBodyToFiles({ functionBody: nestedBody })
    expect(
      getFunctionZipEntries({
        files: nestedBody.files,
        slug: 'hello',
        source: 'multipart',
      }).map((e) => e.path)
    ).toEqual(['app/index.ts', 'deno.json'])
  })
})

describe('formatFunctionBodyToFiles sorting', () => {
  const format = (names: string[], entrypoint = 'index.ts') =>
    formatFunctionBodyToFiles({
      functionBody: {
        files: names.map((name) => ({ name, content: '' })),
        metadata: { deno2_entrypoint_path: entrypoint },
      },
    })

  it('sorts files by name', () => {
    const result = format(['utils.ts', 'index.ts', 'deno.json'])
    expect(result.map((f) => f.name)).toEqual(['deno.json', 'index.ts', 'utils.ts'])
  })

  it('sorts numerically so file2 comes before file10', () => {
    const result = format(['file10.ts', 'file2.ts', 'index.ts'])
    expect(result.map((f) => f.name)).toEqual(['file2.ts', 'file10.ts', 'index.ts'])
  })

  it('sorts case-insensitively', () => {
    const result = format(['b.ts', 'A.ts', 'index.ts'])
    expect(result.map((f) => f.name)).toEqual(['A.ts', 'b.ts', 'index.ts'])
  })

  it('sorts by relative name after rewriting nested paths', () => {
    const result = formatFunctionBodyToFiles({
      functionBody: {
        files: [
          { name: 'functions/hello/utils/helper.ts', content: '' },
          { name: 'functions/hello/index.ts', content: '' },
        ],
        metadata: { deno2_entrypoint_path: 'functions/hello/index.ts' },
      },
    })
    expect(result.map((f) => f.name)).toEqual(['index.ts', 'utils/helper.ts'])
  })

  it('assigns unique sequential ids following sorted order', () => {
    const result = format(['c.ts', 'a.ts', 'index.ts', 'b.ts'])
    expect(result.map((f) => [f.id, f.name])).toEqual([
      [1, 'a.ts'],
      [2, 'b.ts'],
      [3, 'c.ts'],
      [4, 'index.ts'],
    ])
  })
})

describe('getDefaultSelectedFileId', () => {
  const files = [
    { id: 1, name: 'a.ts' },
    { id: 2, name: 'handler.ts' },
    { id: 3, name: 'index.ts' },
  ]

  it('selects the entrypoint file', () => {
    expect(getDefaultSelectedFileId(files, 'handler.ts')).toBe(2)
  })

  it('matches on the basename of a nested entrypoint path', () => {
    expect(getDefaultSelectedFileId(files, 'functions/hello/handler.ts')).toBe(2)
  })

  it('matches on the basename of a URL entrypoint', () => {
    expect(
      getDefaultSelectedFileId(files, 'https://edge.supabase.com/deploy/abc123/handler.ts')
    ).toBe(2)
  })

  it('falls back to index.ts when the entrypoint matches no file', () => {
    expect(getDefaultSelectedFileId(files, 'missing.ts')).toBe(3)
  })

  it('falls back to index.ts when there is no entrypoint', () => {
    expect(getDefaultSelectedFileId(files)).toBe(3)
    expect(getDefaultSelectedFileId(files, null)).toBe(3)
  })

  it('falls back to the first file when there is no index.ts', () => {
    expect(getDefaultSelectedFileId(files.slice(0, 2), 'missing.ts')).toBe(1)
  })

  it('returns undefined when there are no files', () => {
    expect(getDefaultSelectedFileId([], 'index.ts')).toBeUndefined()
  })

  it('selects the entrypoint closest to the root when several files match its path', () => {
    const entrypointPath = 'functions/hello/index.ts'

    for (const names of [
      ['index.ts', 'functions/hello/index.ts'],
      ['functions/hello/index.ts', 'index.ts'],
    ]) {
      const files = formatFunctionBodyToFiles({
        functionBody: {
          files: names.map((name) => ({ name, content: name })),
          metadata: { deno2_entrypoint_path: entrypointPath },
        },
      })
      const id = getDefaultSelectedFileId(files, entrypointPath)

      expect(files.map((f) => f.name)).toEqual(['functions/hello/index.ts', 'index.ts'])
      expect(files.find((f) => f.id === id)?.name).toBe('index.ts')
    }
  })

  it('does not match a file name that only shares trailing characters', () => {
    const entrypointPath = 'functions/hello/index.ts'
    const files = formatFunctionBodyToFiles({
      functionBody: {
        files: ['dex.ts', 'index.ts'].map((name) => ({ name, content: name })),
        metadata: { deno2_entrypoint_path: entrypointPath },
      },
    })
    const id = getDefaultSelectedFileId(files, entrypointPath)

    expect(files.find((f) => f.id === id)?.name).toBe('index.ts')
  })
})

describe('getFunctionZipEntries', () => {
  const paths = (entries: { path: string }[]) => entries.map((e) => e.path)

  it('makes multipart file paths relative to the function slug', () => {
    const files = [
      { name: 'source/hello/index.ts', content: 'a' },
      { name: 'source/hello/utils/helper.ts', content: 'b' },
    ]
    const entries = getFunctionZipEntries({ files, slug: 'hello', source: 'multipart' })
    expect(paths(entries)).toEqual(['index.ts', 'utils/helper.ts'])
  })

  it('nests multipart files that reach above the base under src/', () => {
    const files = [
      { name: 'source/hello/index.ts', content: 'a' },
      { name: 'source/hello/../shared/db.ts', content: 'b' },
    ]
    const entries = getFunctionZipEntries({ files, slug: 'hello', source: 'multipart' })
    expect(paths(entries)).toEqual(['src/index.ts', 'shared/db.ts'])
  })

  it('never maps two multipart files to the same ZIP path when a real `src` folder exists', () => {
    const files = [
      { name: 'source/hello/index.ts', content: 'a' },
      { name: 'source/hello/../src/index.ts', content: 'b' },
    ]
    const entries = getFunctionZipEntries({ files, slug: 'hello', source: 'multipart' })

    expect(new Set(paths(entries)).size).toBe(2)
    expect(paths(entries)).toEqual(['src_/index.ts', 'src/index.ts'])
  })

  it('normalizes multipart paths with `..` in the middle so none escape the ZIP root', () => {
    const files = [
      { name: 'source/hello/index.ts', content: 'a' },
      { name: 'source/hello/utils/../../../etc/passwd', content: 'b' },
    ]
    const entries = getFunctionZipEntries({ files, slug: 'hello', source: 'multipart' })
    expect(paths(entries)).toEqual(['src/src1/index.ts', 'etc/passwd'])
  })

  it('keeps eszip file paths as-is, even when a folder shares the slug name', () => {
    const files = [
      { name: 'index.ts', content: 'a' },
      { name: 'auth/handler.ts', content: 'b' },
      { name: 'handler.ts', content: 'c' },
    ]
    const entries = getFunctionZipEntries({ files, slug: 'auth', source: 'eszip' })
    expect(paths(entries)).toEqual(['index.ts', 'auth/handler.ts', 'handler.ts'])
  })

  it('nests eszip files under src/ when shared files reach above the function root', () => {
    const files = [
      { name: 'index.ts', content: 'a' },
      { name: '../_shared/cors.ts', content: 'b' },
    ]
    const eszipEntries = getFunctionZipEntries({ files, slug: 'hello', source: 'eszip' })
    const multipartEntries = getFunctionZipEntries({
      files: [
        { name: 'source/hello/index.ts', content: 'a' },
        { name: 'source/hello/../_shared/cors.ts', content: 'b' },
      ],
      slug: 'hello',
      source: 'multipart',
    })

    expect(paths(eszipEntries)).toEqual(['src/index.ts', '_shared/cors.ts'])
    expect(eszipEntries).toEqual(multipartEntries)
  })

  it('never produces eszip paths that escape the ZIP root', () => {
    const files = [
      { name: 'index.ts', content: 'a' },
      { name: '../../evil.ts', content: 'b' },
      { name: '/etc/passwd', content: 'c' },
      { name: 'utils/./../../x.ts', content: 'd' },
      { name: 'a//b\\..\\..\\..\\win.ts', content: 'e' },
    ]
    const entries = getFunctionZipEntries({ files, slug: 'hello', source: 'eszip' })

    expect(paths(entries)).toEqual([
      'src/src1/index.ts',
      'evil.ts',
      'src/src1/etc/passwd',
      'src/x.ts',
      'src/win.ts',
    ])
    for (const path of paths(entries)) {
      expect(path.startsWith('/')).toBe(false)
      expect(path.split('/')).not.toContain('..')
      expect(path.split('/')).not.toContain('')
    }
  })
})

describe('getUnimportedFiles', () => {
  const file = (name: string, content = '') => ({ name, content })

  it('returns nothing when every file is reachable from the entrypoint', () => {
    const files = [
      file('index.ts', `import { a } from './a.ts'\nexport * from "./nested/b.ts"`),
      file('a.ts', `import './nested/c.ts'`),
      file('nested/b.ts'),
      file('nested/c.ts'),
    ]
    expect(getUnimportedFiles(files, 'index.ts')).toEqual([])
  })

  it('flags JS/TS files that nothing imports', () => {
    const files = [file('index.ts', 'Deno.serve(() => new Response())'), file('file2.ts', 'x')]
    expect(getUnimportedFiles(files, 'index.ts')).toEqual(['file2.ts'])
  })

  it('does not flag a file once the entrypoint imports it', () => {
    const files = [file('index.ts', `import { x } from "./file2.ts"`), file('file2.ts')]
    expect(getUnimportedFiles(files, 'index.ts')).toEqual([])
  })

  it('follows dynamic imports and parent-relative paths', () => {
    const files = [
      file('index.ts', `const m = await import('./lib/a.ts')`),
      file('lib/a.ts', `import '../shared.ts'`),
      file('shared.ts'),
    ]
    expect(getUnimportedFiles(files, 'index.ts')).toEqual([])
  })

  it('flags files only reachable from an unreachable file', () => {
    const files = [file('index.ts'), file('a.ts', `import './b.ts'`), file('b.ts')]
    expect(getUnimportedFiles(files, 'index.ts')).toEqual(['a.ts', 'b.ts'])
  })

  it('ignores non-source files, which are deployed as static files', () => {
    const files = [file('index.ts'), file('data.csv', 'a,b'), file('notes.md')]
    expect(getUnimportedFiles(files, 'index.ts')).toEqual([])
  })

  it('treats files referenced from an import map as imported', () => {
    const files = [
      file('index.ts', `import '@utils'`),
      file('deno.json', JSON.stringify({ imports: { '@utils': './utils.ts', 'lib/': './lib/' } })),
      file('utils.ts'),
      file('lib/a.ts'),
    ]
    expect(getUnimportedFiles(files, 'index.ts')).toEqual([])
  })

  it('falls back to the deploy entrypoint heuristic when the entrypoint file is missing', () => {
    const files = [file('main.ts', `import './a.ts'`), file('a.ts'), file('other.ts')]
    expect(getUnimportedFiles(files, 'index.ts')).toEqual(['other.ts'])
  })

  it('follows imports from .mjs and .mts files', () => {
    const files = [
      file('index.ts', `import './helper.mjs'`),
      file('helper.mjs', `import './a.ts'`),
      file('a.ts', `import './b.ts'`),
      file('b.ts'),
    ]
    expect(getUnimportedFiles(files, 'index.ts')).toEqual([])
  })

  it('reads import maps written as JSONC, with comments and trailing commas', () => {
    const files = [
      file('index.ts'),
      file(
        'deno.jsonc',
        `{
          // aliases
          "imports": {
            "@utils": "./utils.ts", /* local */
            "std/": "https://deno.land/std/",
          },
        }`
      ),
      file('utils.ts'),
      file('orphan.ts'),
    ]
    expect(getUnimportedFiles(files, 'index.ts')).toEqual(['orphan.ts'])
  })

  it('skips the check when an import map cannot be parsed', () => {
    const files = [file('index.ts'), file('deno.json', '{ not json'), file('utils.ts')]
    expect(getUnimportedFiles(files, 'index.ts')).toEqual([])
  })

  it('reads every import map, not just the first', () => {
    const files = [
      file('index.ts'),
      file('deno.json', JSON.stringify({ imports: { a: './a.ts' } })),
      file('nested/deno.json', JSON.stringify({ imports: { b: './b.ts' } })),
      file('a.ts'),
      file('nested/b.ts'),
    ]
    expect(getUnimportedFiles(files, 'index.ts')).toEqual([])
  })

  it('detects imports without whitespace, as in minified code', () => {
    const files = [
      file('index.ts', `import{a}from'./a.ts';export*from"./b.ts"`),
      file('a.ts'),
      file('b.ts'),
    ]
    expect(getUnimportedFiles(files, 'index.ts')).toEqual([])
  })

  it('stays fast on large files with many import keywords and no specifiers', () => {
    const files = [file('index.ts', 'import x '.repeat(200_000)), file('other.ts')]
    expect(getUnimportedFiles(files, 'index.ts')).toEqual(['other.ts'])
  })

  it('keeps imports of files outside the entrypoint folder', () => {
    const files = [
      file('index.ts', `import { cors } from '../_shared/cors.ts'`),
      file('../_shared/cors.ts', `import './util.ts'`),
      file('../_shared/util.ts'),
      file('../_shared/unused.ts'),
    ]
    expect(getUnimportedFiles(files, 'index.ts')).toEqual(['../_shared/unused.ts'])
  })

  it('reads JSONC where a comment sits between a trailing comma and the closing bracket', () => {
    const files = [
      file('index.ts', `import '@a'`),
      file('deno.jsonc', `{"imports":{"@a":"./a.ts", /* comment */}}`),
      file('a.ts'),
      file('orphan.ts'),
    ]
    expect(getUnimportedFiles(files, 'index.ts')).toEqual(['orphan.ts'])
  })

  it('treats a root-directory import map target as covering the folder', () => {
    const files = [
      file('index.ts'),
      file('deno.json', JSON.stringify({ imports: { '@/': './' } })),
      file('utils.ts'),
      file('lib/a.ts'),
    ]
    expect(getUnimportedFiles(files, 'index.ts')).toEqual([])
  })

  it('reads the function’s configured import map even when it has a custom name', () => {
    const files = [
      file('index.ts', `import '@utils'`),
      file('deps.json', JSON.stringify({ imports: { '@utils': './utils.ts' } })),
      file('utils.ts'),
    ]
    expect(getUnimportedFiles(files, 'index.ts', 'deps.json')).toEqual([])
    expect(getUnimportedFiles(files, 'index.ts')).toEqual(['utils.ts'])
  })
})

describe('getEntrypointFileName', () => {
  const files = [{ name: 'main.ts' }, { name: 'other.ts' }]

  it('uses the configured entrypoint when it is among the files', () => {
    expect(getEntrypointFileName(files, 'other.ts')).toBe('other.ts')
  })

  it('falls back to the deploy heuristic when the configured entrypoint is missing', () => {
    expect(getEntrypointFileName(files, 'index.ts')).toBe('main.ts')
    expect(getEntrypointFileName(files)).toBe('main.ts')
  })
})
