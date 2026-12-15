import { convertToTSX } from '@astrojs/compiler'
import { SourceMap } from 'node:module'
import { stripVTControlCharacters } from 'node:util'

export async function compileTemplate(filename: string, source: string) {
  const { code, map, diagnostics, metaRanges } = await convertToTSX(source, {
    filename,
    sourcemap: 'external',
    includeScripts: false,
  })
  const error = diagnostics.find((diagnostic) => diagnostic.severity === 1)
  if (error) throw new Error(`${filename}: ${error.text}`)

  // Oxlint already checks frontmatter and script tags in the original Astro file.
  // Keep the compiler's line breaks so its source map still applies to the template.
  const { start, end } = metaRanges.frontmatter
  const template =
    code.slice(0, start) + code.slice(start, end).replace(/[^\r\n]/g, ' ') + code.slice(end)
  const sourceMap = new SourceMap({ sourceRoot: '', ...map })
  const lines = template.split('\n')
  const originals = source.split('\n')

  function origin(line: number, column: number) {
    // Oxlint uses UTF-8 bytes. Source maps use UTF-16 code units.
    const prefix = Buffer.from(lines[line - 1]).toString('utf8', 0, column - 1)
    const position = sourceMap.findOrigin(line, prefix.length + 1)
    if (!('lineNumber' in position)) throw new Error(`Missing Astro source location in ${filename}`)
    const { lineNumber, columnNumber } = position
    const before = originals[lineNumber - 1].slice(0, columnNumber - 1)
    return {
      line: lineNumber,
      column: Buffer.byteLength(before) + 1,
      offset: Buffer.byteLength([...originals.slice(0, lineNumber - 1), before].join('\n')),
    }
  }

  function originAtOffset(offset: number) {
    const prefix = Buffer.from(template).toString('utf8', 0, offset)
    const line = prefix.split('\n').length
    const column = Buffer.byteLength(prefix.slice(prefix.lastIndexOf('\n') + 1)) + 1
    return origin(line, column)
  }

  return { filename, template, origin, originAtOffset, originals }
}

export type AstroTemplate = Awaited<ReturnType<typeof compileTemplate>>

export function mapDiagnostics(
  output: string,
  format: string,
  templates: Map<string, AstroTemplate>
) {
  if (!templates.keys().some((target) => output.includes(target))) return output
  if (format === 'default' || format === 'stylish') output = stripVTControlCharacters(output)
  if (format === 'json') {
    const report = JSON.parse(output)
    for (const diagnostic of report.diagnostics) {
      const file = templates.get(diagnostic.filename)
      if (!file) continue
      diagnostic.filename = file.filename
      for (const { span } of diagnostic.labels) {
        const start = file.origin(span.line, span.column)
        const end = file.originAtOffset(span.offset + span.length)
        Object.assign(span, start, { length: end.offset - start.offset })
      }
    }
    return JSON.stringify(report) + '\n'
  }

  if (format === 'sarif') {
    const report = JSON.parse(output)
    for (const run of report.runs) {
      for (const { location } of run.artifacts ?? []) {
        const file = templates.get(location.uri)
        if (file) location.uri = file.filename
      }
      for (const result of run.results) {
        for (const { physicalLocation } of result.locations) {
          const { artifactLocation, region } = physicalLocation
          const file = templates.get(artifactLocation.uri)
          if (!file) continue
          artifactLocation.uri = file.filename
          const start = file.origin(region.startLine, region.startColumn)
          const end = file.origin(region.endLine, region.endColumn)
          Object.assign(region, {
            startLine: start.line,
            startColumn: start.column,
            endLine: end.line,
            endColumn: end.column,
          })
        }
      }
    }
    return JSON.stringify(report) + '\n'
  }

  if (format === 'gitlab') {
    const report = JSON.parse(output)
    for (const { location } of report) {
      for (const [target, file] of templates) {
        if (!location.path.endsWith(target)) continue
        location.path = location.path.slice(0, -target.length) + file.filename
        // GitLab only specifies lines. A single generated line may span several Astro lines.
        const { begin, end } = location.lines
        location.lines.begin = file.origin(begin, 1).line
        location.lines.end = file.origin(end, Infinity).line
      }
    }
    return JSON.stringify(report) + '\n'
  }

  for (const [target, file] of templates) {
    if (!output.includes(target)) continue
    const path = RegExp.escape(target)
    if (format === 'github') {
      output = output.replace(
        new RegExp(`file=${path},line=(\\d+),endLine=(\\d+),col=(\\d+),endColumn=(\\d+)`, 'g'),
        (_, line, endLine, col, endColumn) => {
          const start = file.origin(+line, +col)
          const end = file.origin(+endLine, +endColumn)
          return `file=${target},line=${start.line},endLine=${end.line},col=${start.column},endColumn=${end.column}`
        }
      )
    }
    if (format === 'checkstyle' || format === 'junit') {
      const tag = format === 'checkstyle' ? 'file' : 'testsuite'
      const block = new RegExp(`<${tag} name="${path}"[\\s\\S]*?</${tag}>`, 'g')
      output = output.replace(block, (section) =>
        section
          .replace(/line="(\d+)" column="(\d+)"/g, (_, line, col) => {
            const start = file.origin(+line, +col)
            return `line="${start.line}" column="${start.column}"`
          })
          .replace(/>line (\d+), column (\d+),/g, (_, line, col) => {
            const start = file.origin(+line, +col)
            return `>line ${start.line}, column ${start.column},`
          })
      )
    }
    if (format === 'stylish') {
      output = output.replace(new RegExp(`${path}(?:\\n +[^\\n]+)+`, 'g'), (section) =>
        section.replace(/^( +)(\d+):(\d+)/gm, (_, space, line, col) => {
          const start = file.origin(+line, +col)
          return `${space}${start.line}:${start.column}`
        })
      )
    }
    if (format === 'default') {
      const frame = new RegExp(
        `${path}:(\\d+):(\\d+)\\]\\n(?: +\\d+ [|│][^\\n]*\\n| +[:·][^\\n]*\\n)+`,
        'g'
      )
      output = output.replace(frame, (_, line, col) => {
        const start = file.origin(+line, +col)
        return `${file.filename}:${start.line}:${start.column}]\n ${start.line} | ${file.originals[start.line - 1]}\n`
      })
    }
    output = output.replace(new RegExp(`${path}:(\\d+):(\\d+)`, 'g'), (_, line, column) => {
      const start = file.origin(+line, +column)
      return `${target}:${start.line}:${start.column}`
    })
    output = output.replaceAll(target, () => file.filename)
  }
  return output
}
