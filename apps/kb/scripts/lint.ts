import { convertToTSX } from '@astrojs/compiler'
import { execFileSync, spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { SourceMap } from 'node:module'
import { parseArgs } from 'node:util'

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
const sourceFiles = new Set(
  execFileSync('oxlint', ['--debug', 'files', ...discoveryArgs], {
    encoding: 'utf8',
  })
    .split(/\r?\n/)
    .filter(Boolean)
)

// Oxlint only sees Astro scripts. Pass the templates through the same shadcn rules as JSX.
// Explicit paths let concurrent lint and ratchet runs ignore each other's generated files.
mkdirSync('.cache', { recursive: true })
const dir = mkdtempSync('.cache/oxlint-')
const templates = new Map<string, { filename: string; sourceMap: SourceMap }>()
try {
  for (const filename of sourceFiles) {
    if (!filename.endsWith('.astro')) continue
    const { code, map, diagnostics } = await convertToTSX(readFileSync(filename, 'utf8'), {
      filename,
      sourcemap: 'external',
    })
    const error = diagnostics.find((diagnostic) => diagnostic.severity === 1)
    if (error) throw new Error(`${filename}: ${error.text}`)

    const target = `${dir}/${templates.size}.tsx`
    writeFileSync(target, code)
    templates.set(target, { filename, sourceMap: new SourceMap({ sourceRoot: '', ...map }) })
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
  let output = result.stdout
  if (values.format === 'json') {
    // The ratchet only reads rule IDs and filenames.
    for (const [target, { filename }] of templates) {
      output = output.replaceAll(JSON.stringify(target), JSON.stringify(filename))
    }
  } else if (!values.format || values.format === 'unix') {
    output = output.replace(/^(.+?):(\d+):(\d+):/gm, (location, file, line, column) => {
      const template = templates.get(file)
      if (!template) return location
      const origin = template.sourceMap.findOrigin(Number(line), Number(column))
      if (!('lineNumber' in origin)) return template.filename + ':'
      return `${template.filename}:${origin.lineNumber}:${origin.columnNumber}:`
    })
  } else {
    for (const [target, { filename }] of templates) {
      output = output.replaceAll(target, filename)
    }
  }
  process.stdout.write(output)
  process.exitCode = result.status ?? 1
} finally {
  rmSync(dir, { recursive: true, force: true })
}
