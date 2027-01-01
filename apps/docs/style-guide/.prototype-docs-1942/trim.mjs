// PROTOTYPE (DOCS-1942): deterministic cut of a style-guide file.
// Keeps every heading (so anchors and citations still resolve), the first paragraph under
// each heading, every table, and the first Recommended / Not recommended pair. Drops the rest.
// Usage: node trim.mjs <in.md> > <out.md>
import { readFileSync } from 'node:fs'

const lines = readFileSync(process.argv[2], 'utf8').split('\n')

// Split into blocks: heading, fence, table, paragraph/list (blank-line separated).
const blocks = []
let i = 0
while (i < lines.length) {
  const l = lines[i]
  if (l.trim() === '') { i++; continue }
  if (/^#{1,6}\s/.test(l)) { blocks.push({ t: 'h', lines: [l] }); i++; continue }
  if (/^\s*(```|~~~)/.test(l)) {
    const start = i++
    while (i < lines.length && !/^\s*(```|~~~)/.test(lines[i])) i++
    blocks.push({ t: 'code', lines: lines.slice(start, ++i) })
    continue
  }
  const start = i
  while (i < lines.length && lines[i].trim() !== '' && !/^#{1,6}\s/.test(lines[i]) && !/^\s*(```|~~~)/.test(lines[i])) i++
  const chunk = lines.slice(start, i)
  const t = /^\s*\|/.test(chunk[0]) ? 'table' : /\*\*(Not )?[Rr]ecommended/.test(chunk.join('\n')) ? 'example' : 'para'
  blocks.push({ t, lines: chunk })
}

const out = []
let paras = 0
let examples = 0
for (const b of blocks) {
  if (b.t === 'h') { paras = 0; examples = 0; out.push(b.lines); continue }
  if (b.t === 'table') { out.push(b.lines); continue }
  if (b.t === 'example') { if (examples++ < 1) out.push(b.lines); continue }
  if (b.t === 'para') { if (paras++ < 1) out.push(b.lines); continue }
  // Code: keep short ones only (component syntax), drop long worked examples.
  if (b.t === 'code' && b.lines.length <= 8 && paras <= 1) out.push(b.lines)
}
console.log(out.map((b) => b.lines ?? b).map((b) => b.join('\n')).join('\n\n'))
