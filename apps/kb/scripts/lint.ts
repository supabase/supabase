import { convertToTSX } from '@astrojs/compiler'
import { spawnSync } from 'node:child_process'
import { globSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { SourceMap } from 'node:module'

// Oxlint only sees Astro scripts. Pass the templates through the same shadcn rules as JSX.
// Explicit paths let concurrent lint and ratchet runs ignore each other's generated files.
mkdirSync('.cache', { recursive: true })
const dir = mkdtempSync('.cache/oxlint-')
const templates = new Map<string, { filename: string; sourceMap: SourceMap }>()
try {
  for (const filename of globSync('**/*.astro', { exclude: ['node_modules', 'dist', '.astro'] })) {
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

  const json = process.argv.includes('json')
  const result = spawnSync(
    'oxlint',
    ['.', ...templates.keys(), '--format', json ? 'json' : 'unix'],
    {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'inherit'],
    }
  )
  if (result.error) throw result.error
  let output = result.stdout
  if (json) {
    // The ratchet only reads rule IDs and filenames.
    for (const [target, { filename }] of templates) {
      output = output.replaceAll(JSON.stringify(target), JSON.stringify(filename))
    }
  } else {
    output = output.replace(/^(.+?):(\d+):(\d+):/gm, (location, file, line, column) => {
      const template = templates.get(file)
      if (!template) return location
      const origin = template.sourceMap.findOrigin(Number(line), Number(column))
      if (!('lineNumber' in origin)) return template.filename + ':'
      return `${template.filename}:${origin.lineNumber}:${origin.columnNumber}:`
    })
  }
  process.stdout.write(output)
  process.exitCode = result.status ?? 1
} finally {
  rmSync(dir, { recursive: true, force: true })
}
