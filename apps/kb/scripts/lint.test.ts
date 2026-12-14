import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { expect, it } from 'vitest'

it('applies the Oxlint warning threshold to the selected Astro file and reports its source path', () => {
  mkdirSync('.cache', { recursive: true })
  const dir = mkdtempSync('.cache/lint-test-')
  try {
    const file = join(dir, 'Example.astro')
    writeFileSync(file, '<div class="bg-[#012345]"></div>')
    const lint = (limit: number) =>
      spawnSync(
        process.execPath,
        ['scripts/lint.ts', '--max-warnings', String(limit), '-f', 'json', file],
        {
          encoding: 'utf8',
        }
      )

    const allowed = lint(1)
    expect(allowed.status, allowed.stderr).toBe(0)
    const denied = lint(0)
    expect(denied.status, denied.stderr).toBe(1)
    expect(JSON.parse(denied.stdout).diagnostics).toEqual([
      expect.objectContaining({ filename: file, severity: 'warning' }),
    ])
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})
