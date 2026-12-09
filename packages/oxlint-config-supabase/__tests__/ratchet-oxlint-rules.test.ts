import { spawnSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import os from 'node:os'
import path from 'node:path'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { normalizeOxlintCode, runRatchet } from '../ratchet-oxlint-rules'

const packageRoot = path.resolve(__dirname, '..')
const repoRoot = path.resolve(packageRoot, '..', '..')
const scriptArgvPlaceholder = path.resolve(packageRoot, 'ratchet-oxlint-rules.ts')
const tempDirs: string[] = []

afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllEnvs()
  while (tempDirs.length) {
    const dir = tempDirs.pop()
    if (dir) rmSync(dir, { recursive: true, force: true })
  }
})

describe('ratchet-oxlint-rules integration', () => {
  it('captures per-file counts when initializing baselines', () => {
    const tmp = createTempDir()
    const metadataPath = path.join(tmp, 'baseline.json')
    const diagnostics = buildOxlintDiagnostics([
      {
        filePath: repoPath('apps/studio/src/b.ts'),
        codes: ['eslint(no-console)', 'eslint(no-console)'],
      },
      { filePath: repoPath('apps/studio/src/a.ts'), codes: ['eslint(no-console)'] },
    ])

    const result = invokeRatchet(
      ['--metadata', metadataPath, '--rule', 'no-console', '--init'],
      diagnostics
    )

    expect(result).toBe(0)
    const metadata = JSON.parse(readFileSync(metadataPath, 'utf8'))
    expect(metadata.rules['no-console']).toBe(3)
    expect(metadata.ruleFiles['no-console']).toEqual({
      [relativeToCwd('apps/studio/src/a.ts')]: 1,
      [relativeToCwd('apps/studio/src/b.ts')]: 2,
    })
    expect(Object.keys(metadata.ruleFiles['no-console'])).toEqual([
      relativeToCwd('apps/studio/src/a.ts'),
      relativeToCwd('apps/studio/src/b.ts'),
    ])
  })

  it('normalizes namespaced codes and filters test files', () => {
    const tmp = createTempDir()
    const metadataPath = path.join(tmp, 'baseline.json')
    const diagnostics = buildOxlintDiagnostics([
      {
        filePath: repoPath('apps/studio/src/a.tsx'),
        codes: [
          'typescript(no-explicit-any)',
          'react(exhaustive-deps)',
          'supabase(lucide-icon-imports)',
          'eslint(no-console)',
        ],
      },
      {
        filePath: repoPath('apps/studio/src/a.test.tsx'),
        codes: ['react(exhaustive-deps)', 'eslint(no-console)'],
      },
    ])

    const result = invokeRatchet(
      [
        '--metadata',
        metadataPath,
        '--rule',
        'typescript/no-explicit-any,react/exhaustive-deps',
        '--rule',
        'supabase/lucide-icon-imports,no-console',
        '--init',
      ],
      diagnostics
    )

    expect(result).toBe(0)
    const baseline = JSON.parse(readFileSync(metadataPath, 'utf8'))
    expect(baseline.rules).toEqual({
      'typescript/no-explicit-any': 1,
      'react/exhaustive-deps': 1,
      'supabase/lucide-icon-imports': 1,
      'no-console': 1,
    })
    expect(Object.keys(baseline.ruleFiles['react/exhaustive-deps'])).toEqual([
      relativeToCwd('apps/studio/src/a.tsx'),
    ])
  })

  it('reports offending files when regressions occur and metadata has per-file data', () => {
    const tmp = createTempDir()
    const metadataPath = path.join(tmp, 'baseline.json')
    writeFileSync(
      metadataPath,
      JSON.stringify({
        rules: { 'no-console': 2 },
        ruleFiles: { 'no-console': { [relativeToCwd('apps/studio/src/a.ts')]: 2 } },
      })
    )
    const diagnostics = buildOxlintDiagnostics([
      {
        filePath: repoPath('apps/studio/src/a.ts'),
        codes: Array(3).fill('eslint(no-console)'),
      },
      { filePath: repoPath('apps/studio/src/b.ts'), codes: ['eslint(no-console)'] },
    ])
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})

    const result = invokeRatchet(['--metadata', metadataPath, '--rule', 'no-console'], diagnostics)

    expect(result).toBe(1)
    const combinedErrors = errorSpy.mock.calls.map((args) => args.join(' ')).join('\n')
    expect(combinedErrors).toContain(`${relativeToCwd('apps/studio/src/a.ts')} (+1)`)
    expect(combinedErrors).toContain(`${relativeToCwd('apps/studio/src/b.ts')} (+1)`)
  })

  it('combines rule ids from repeated --rules-file flags', () => {
    const tmp = createTempDir()
    const metadataPath = path.join(tmp, 'baseline.json')
    const appRulesPath = path.join(tmp, 'app-rules.json')
    const sharedRulesPath = path.join(tmp, 'shared-rules.json')
    writeFileSync(appRulesPath, JSON.stringify(['no-console']))
    writeFileSync(sharedRulesPath, JSON.stringify(['no-debugger']))
    const diagnostics = buildOxlintDiagnostics([
      {
        filePath: repoPath('apps/studio/src/a.ts'),
        codes: ['eslint(no-console)', 'eslint(no-debugger)', 'eslint(no-debugger)'],
      },
    ])

    const result = invokeRatchet(
      [
        '--metadata',
        metadataPath,
        '--rules-file',
        appRulesPath,
        '--rules-file',
        sharedRulesPath,
        '--init',
      ],
      diagnostics
    )

    expect(result).toBe(0)
    const baseline = JSON.parse(readFileSync(metadataPath, 'utf8'))
    expect(baseline.rules).toEqual({ 'no-console': 1, 'no-debugger': 2 })
  })

  it('decreases baselines and per-file snapshots for improved rules', () => {
    const tmp = createTempDir()
    const metadataPath = path.join(tmp, 'baseline.json')
    const summaryPath = path.join(tmp, 'summary.md')
    vi.stubEnv('GITHUB_STEP_SUMMARY', summaryPath)
    writeFileSync(
      metadataPath,
      JSON.stringify({
        rules: { 'react/exhaustive-deps': 3, 'no-console': 1 },
        ruleFiles: { 'react/exhaustive-deps': { 'src/a.tsx': 3 }, 'no-console': { 'src/b.ts': 1 } },
      })
    )
    const diagnostics = buildOxlintDiagnostics([
      { filePath: repoPath('apps/studio/src/a.tsx'), codes: ['react(exhaustive-deps)'] },
      { filePath: repoPath('apps/studio/src/b.ts'), codes: ['eslint(no-console)'] },
    ])

    const result = invokeRatchet(
      [
        '--metadata',
        metadataPath,
        '--rule',
        'react/exhaustive-deps,no-console',
        '--decrease-baselines',
      ],
      diagnostics
    )

    expect(result).toBe(0)
    const baseline = JSON.parse(readFileSync(metadataPath, 'utf8'))
    expect(baseline.rules).toEqual({ 'react/exhaustive-deps': 1, 'no-console': 1 })
    expect(baseline.ruleFiles['react/exhaustive-deps']).toEqual({
      [relativeToCwd('apps/studio/src/a.tsx')]: 1,
    })
    const summary = readFileSync(summaryPath, 'utf8')
    expect(summary).toContain('| `react/exhaustive-deps` | **3** | **1** | -2 |')
    expect(summary).toContain('| `no-console` | **1** | **1** | +0 |')
  })

  it('falls back gracefully when baseline is missing per-file data', () => {
    const tmp = createTempDir()
    const metadataPath = path.join(tmp, 'baseline.json')
    writeFileSync(metadataPath, JSON.stringify({ rules: { 'no-console': 1 } }))
    const diagnostics = buildOxlintDiagnostics([
      {
        filePath: repoPath('apps/studio/src/a.ts'),
        codes: ['eslint(no-console)', 'eslint(no-console)'],
      },
    ])
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})

    const result = invokeRatchet(['--metadata', metadataPath, '--rule', 'no-console'], diagnostics)

    expect(result).toBe(1)
    const combinedErrors = errorSpy.mock.calls.map((args) => args.join(' ')).join('\n')
    expect(combinedErrors).toContain('baseline missing file breakdown')
    expect(combinedErrors).toContain(`${relativeToCwd('apps/studio/src/a.ts')} (2 current)`)
  })

  it('passes the configured command and arguments to Oxlint', () => {
    const tmp = createTempDir()
    const runOxlint = vi.fn(() => ({ diagnostics: [], stderr: '' }))

    const result = runRatchet(
      [
        'node',
        scriptArgvPlaceholder,
        '--metadata',
        path.join(tmp, 'baseline.json'),
        '--oxlint',
        'custom-oxlint',
        '--oxlint-args',
        'apps/studio --quiet',
        '--rule',
        'no-console',
        '--init',
      ],
      runOxlint
    )

    expect(result).toBe(0)
    expect(runOxlint).toHaveBeenCalledWith('custom-oxlint', 'apps/studio --quiet')
  })

  it('rejects uncoded error diagnostics without modifying baselines', () => {
    const tmp = createTempDir()
    const metadataPath = path.join(tmp, 'baseline.json')
    const initialBaseline = {
      rules: { 'no-console': 1 },
      ruleFiles: { 'no-console': { 'src/a.ts': 1 } },
    }
    writeFileSync(metadataPath, JSON.stringify(initialBaseline))
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})

    const result = invokeRatchet(
      ['--metadata', metadataPath, '--rule', 'no-console', '--decrease-baselines'],
      [
        {
          severity: 'error',
          message: 'Unexpected token',
          filename: repoPath('apps/studio/src/a.ts'),
        },
      ]
    )

    expect(result).toBe(2)
    expect(JSON.parse(readFileSync(metadataPath, 'utf8'))).toEqual(initialBaseline)
    expect(errorSpy.mock.calls.map((args) => args.join(' ')).join('\n')).toContain(
      'Unexpected token'
    )
  })

  it('allows uncoded warning diagnostics (e.g. unused disable directives)', () => {
    const tmp = createTempDir()
    const metadataPath = path.join(tmp, 'baseline.json')
    writeFileSync(
      metadataPath,
      JSON.stringify({
        rules: { 'no-console': 1 },
        ruleFiles: { 'no-console': { [relativeToCwd('apps/studio/src/a.ts')]: 1 } },
      })
    )

    const result = invokeRatchet(
      ['--metadata', metadataPath, '--rule', 'no-console'],
      [
        {
          code: 'eslint(no-console)',
          severity: 'warning',
          filename: repoPath('apps/studio/src/a.ts'),
        },
        {
          severity: 'warning',
          message: 'Unused oxlint-disable directive (no problems were reported).',
          filename: repoPath('apps/studio/src/a.ts'),
        },
      ]
    )

    expect(result).toBe(0)
  })
})

describe('normalizeOxlintCode', () => {
  it.each([
    ['eslint(no-console)', 'no-console'],
    ['typescript(no-explicit-any)', 'typescript/no-explicit-any'],
    ['react(exhaustive-deps)', 'react/exhaustive-deps'],
    ['react-hooks(exhaustive-deps)', 'react/exhaustive-deps'],
    ['next(no-img-element)', 'nextjs/no-img-element'],
    ['supabase(no-restricted-syntax)', 'supabase/no-restricted-syntax'],
    ['no-console', 'no-console'],
    [undefined, ''],
  ])('normalizes %s to %s', (code, expected) => {
    expect(normalizeOxlintCode(code)).toBe(expected)
  })
})

describe('ratchet-oxlint-rules CLI', () => {
  it('runs when invoked through a symlink', () => {
    const tmp = createTempDir()
    const link = path.join(tmp, 'ratchet-oxlint-rules.ts')
    symlinkSync(scriptArgvPlaceholder, link)
    const tsxCli = createRequire(import.meta.url).resolve('tsx/cli')
    const proc = spawnSync(process.execPath, [tsxCli, link], { encoding: 'utf8' })

    expect(proc.status).toBe(2)
    expect(proc.stderr).toContain('You must provide at least one --rule')
  })

  it('rejects real Oxlint parse failures without decreasing baselines', () => {
    const tmp = createTempDir()
    const badFile = path.join(tmp, 'broken.ts')
    const metadataPath = path.join(tmp, 'baseline.json')
    const initialBaseline = { rules: { 'no-console': 1 }, ruleFiles: {} }
    writeFileSync(badFile, "console.log('x'); const x = ;\n")
    writeFileSync(metadataPath, JSON.stringify(initialBaseline))

    const tsxCli = createRequire(import.meta.url).resolve('tsx/cli')
    const oxlintBin = path.join(repoRoot, 'node_modules', '.bin', 'oxlint')
    const proc = spawnSync(
      process.execPath,
      [
        tsxCli,
        scriptArgvPlaceholder,
        '--metadata',
        metadataPath,
        '--oxlint',
        oxlintBin,
        '--oxlint-args',
        badFile,
        '--rule',
        'no-console',
        '--decrease-baselines',
      ],
      { encoding: 'utf8' }
    )

    expect(proc.status).toBe(2)
    expect(proc.stderr).toContain('refusing to compare or update baselines')
    expect(JSON.parse(readFileSync(metadataPath, 'utf8'))).toEqual(initialBaseline)
  })
})

function buildOxlintDiagnostics(
  files: Array<{ filePath: string; codes: string[] }>
): Array<{ code: string; filename: string }> {
  return files.flatMap(({ filePath, codes }) => codes.map((code) => ({ code, filename: filePath })))
}

function createTempDir(): string {
  const dir = mkdtempSync(path.join(os.tmpdir(), 'ratchet-oxlint'))
  tempDirs.push(dir)
  return dir
}

function repoPath(relPath: string): string {
  return path.join(repoRoot, relPath)
}

function invokeRatchet(
  args: string[],
  diagnostics: Array<{
    code?: string | null
    severity?: string | null
    message?: string | null
    filename?: string
  }>
): number {
  return runRatchet(['node', scriptArgvPlaceholder, ...args], () => ({
    diagnostics,
    stderr: '',
  }))
}

function relativeToCwd(relPath: string): string {
  return path.relative(process.cwd(), repoPath(relPath)).split(path.sep).join('/')
}
