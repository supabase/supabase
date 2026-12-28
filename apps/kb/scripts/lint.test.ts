import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { expect, it, onTestFinished } from 'vitest'

function lintFixture(source: string, env = process.env) {
  mkdirSync('.cache', { recursive: true })
  const dir = mkdtempSync('.cache/lint-test-')
  onTestFinished(() => rmSync(dir, { recursive: true, force: true }))
  const file = join(dir, 'Example.astro')
  writeFileSync(file, source)
  const lint = (...args: string[]) =>
    spawnSync(process.execPath, ['scripts/lint.ts', ...args, file], { encoding: 'utf8', env })

  return { file, dir, lint }
}

it('counts Astro template warnings even when TSX source files are ignored', () => {
  const source = '<div class="bg-[#012345]"></div>'
  const { file, dir, lint } = lintFixture(source)
  const tsxFile = join(dir, 'Component.tsx')
  writeFileSync(tsxFile, source)
  const args = ['-f', 'json', '--ignore-pattern', '*.tsx', tsxFile]
  const allowed = lint('--max-warnings', '1', ...args)
  expect(allowed.status, allowed.stderr).toBe(0)
  const denied = lint('--max-warnings', '0', ...args)
  expect(denied.status, denied.stderr).toBe(1)
  expect(JSON.parse(denied.stdout).diagnostics).toEqual([
    expect.objectContaining({ filename: file, severity: 'warning' }),
  ])
})

it('counts frontmatter, template and script warnings once each', () => {
  const source = [
    '---',
    "import clsx from 'clsx'",
    "const c = clsx('bg-[#012345]')",
    '---',
    '<div>🍦</div><span class="bg-[#abcdef]">Test</span>',
    '<script>const b = clsx("bg-[#666666]")</script>',
  ].join('\n')
  const { file, lint } = lintFixture(source)
  const result = lint('--max-warnings', '3', '--format=json')
  expect(result.status, result.stderr).toBe(0)
  const { diagnostics } = JSON.parse(result.stdout)
  expect(diagnostics).toHaveLength(3)
  for (const value of [`'bg-[#012345]'`, '"bg-[#abcdef]"', '"bg-[#666666]"']) {
    const before = source.slice(0, source.indexOf(value))
    expect(diagnostics).toContainEqual(
      expect.objectContaining({
        filename: file,
        labels: [
          {
            span: {
              offset: Buffer.byteLength(before),
              length: Buffer.byteLength(value),
              line: before.split('\n').length,
              column: Buffer.byteLength(before.slice(before.lastIndexOf('\n') + 1)) + 1,
            },
          },
        ],
      })
    )
  }
})

it('maps GitHub annotation ranges and the displayed location back to Astro', () => {
  const { file, lint } = lintFixture('<div\n  class="bg-[#abcdef]"\n/>')
  const result = lint('-f', 'github')
  expect(result.status, result.stderr).toBe(0)
  expect(result.stdout).toContain(`file=${file},line=2,endLine=2,col=9,endColumn=23,`)
  expect(result.stdout).toContain(`::${file}:2:9:`)
})

it.each([
  ['unix', 'Example.astro:1:12:'],
  ['agent', 'Example.astro:1:12:'],
  ['default', 'Example.astro:1:12]'],
  ['stylish', '  1:12 '],
  ['checkstyle', 'line="1" column="12"'],
  ['junit', 'line 1, column 12,'],
  ['sarif', '"startLine":1,"startColumn":12,"endLine":1,"endColumn":26'],
  ['gitlab', '"lines":{"begin":1,"end":1}'],
])('uses Astro source locations in %s output', (format, location) => {
  const { file, lint } = lintFixture('<div class="bg-[#abcdef]" />')
  const result = lint('-f', format)
  expect(result.status, result.stderr).toBe(0)
  expect(result.stdout).toContain(file)
  expect(result.stdout).toContain(location)
})

it('maps stylish locations when Oxlint colors the filename and coordinates', () => {
  const { lint } = lintFixture('<div class="bg-[#abcdef]" />', {
    ...process.env,
    NO_COLOR: undefined,
    FORCE_COLOR: '1',
    CI: 'true',
  })
  const result = lint('-f', 'stylish')
  expect(result.status, result.stderr).toBe(0)
  expect(result.stdout).toContain('  1:12 ')
})
