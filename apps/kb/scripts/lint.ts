import { execFileSync, spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { parseArgs } from 'node:util'

import { compileTemplate, mapDiagnostics, type AstroTemplate } from './astro-lint.ts'

const args = process.argv.slice(2)
// Only options that consume a value need declaring. Keep the original arguments in order
// because Oxlint applies -A, -W and -D from left to right.
const { values, tokens } = parseArgs({
  tokens: true,
  args,
  strict: false,
  options: {
    format: { type: 'string', short: 'f' },
    config: { type: 'string', short: 'c' },
    allow: { type: 'string', short: 'A' },
    warn: { type: 'string', short: 'W' },
    deny: { type: 'string', short: 'D' },
    tsconfig: { type: 'string' },
    'ignore-path': { type: 'string' },
    'ignore-pattern': { type: 'string' },
    'max-warnings': { type: 'string' },
    'report-unused-disable-directives-severity': { type: 'string' },
    threads: { type: 'string' },
    debug: { type: 'string' },
  },
})

// Let Oxlint apply its own path and ignore rules before generating template inputs.
const discoveryArgs = [...args]
for (const token of tokens) {
  if (token.kind === 'option' && token.name === 'debug') {
    discoveryArgs.splice(token.index, token.inlineValue ? 1 : 2)
  }
}
const discovered = execFileSync('oxlint', ['--debug', 'files', ...discoveryArgs], {
  encoding: 'utf8',
})
if (String(values.debug).split(',').includes('files')) {
  writeFileSync(process.stdout.fd, discovered)
  process.exit(0)
}
const sourceFiles = new Set(discovered.split(/\r?\n/).filter(Boolean))

// Oxlint only sees Astro scripts. Pass the templates through the same shadcn rules as JSX.
// Explicit paths let concurrent lint and ratchet runs ignore each other's generated files.
mkdirSync('.cache', { recursive: true })
const dir = mkdtempSync('.cache/oxlint-')
const templates = new Map<string, AstroTemplate>()
try {
  for (const filename of sourceFiles) {
    if (!filename.endsWith('.astro')) continue
    const file = await compileTemplate(filename, readFileSync(filename, 'utf8'))
    const target = `${dir}/${templates.size}.tsx`
    writeFileSync(target, file.template)
    templates.set(target, file)
  }

  // Use only the files selected by discovery so --no-ignore keeps generated TSX
  // without bringing back ignored sources. One run preserves the warning threshold.
  if (templates.size) {
    for (const token of tokens.toReversed()) {
      if (token.kind !== 'option') args.splice(token.index, 1)
    }
    if (!values['no-ignore']) args.push('--no-ignore')
    args.push('--', ...sourceFiles, ...templates.keys())
  }
  if (!values.format) args.unshift('--format', 'unix')
  const result = spawnSync('oxlint', args, {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'inherit'],
  })
  if (result.error) throw result.error
  process.stdout.write(mapDiagnostics(result.stdout, String(values.format ?? 'unix'), templates))
  process.exitCode = result.status ?? 1
} finally {
  rmSync(dir, { recursive: true, force: true })
}
