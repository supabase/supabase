// PROTOTYPE (DOCS-1942): cold find/replace for style-guide rules that need no judgment.
// Touches prose only: frontmatter, fenced code, and inline code are left alone.
// Usage: node fix.mjs <file.mdx>   (rewrites the file, prints what it changed)
import { readFileSync, writeFileSync } from 'node:fs'

const file = process.argv[2]
const src = readFileSync(file, 'utf8')
const fm = (src.match(/^---\n[\s\S]*?\n---\n/) ?? [''])[0]
const lines = src.slice(fm.length).split('\n')

const REPLACE = [
  [/\bPostgreSQL\b/g, 'Postgres'],
  [/\b([Ii])n order to\b/g, (m, i) => (i === 'I' ? 'To' : 'to')],
  [/\b([Pp])rior to\b/g, (m, p) => (p === 'P' ? 'Before' : 'before')],
  [/\b([Ss])ubsequent to\b/g, (m, s) => (s === 'S' ? 'After' : 'after')],
  [/\b([Ff])or the purpose of\b/g, (m, f) => (f === 'F' ? 'To' : 'to')],
  [/\butili[sz](e|es|ing)\b/g, (m, e) => ({ e: 'use', es: 'uses', ing: 'using' })[e]],
  [/\bwhilst\b/g, 'while'],
  [/\bamongst\b/g, 'among'],
  [/\bi\.e\.,?/g, 'that is,'],
  [/\b(blacklist)\b/g, 'denylist'],
  [/\b(whitelist)\b/g, 'allowlist'],
  [/\]\(https?:\/\/(www\.)?supabase\.com(\/[^)]*)?\)/g, (m, w, path) => `](${path ?? '/'})`],
  [/^##\s+(Before you begin|Requirements)\s*$/, '## Prerequisites'],
  [/\b(Please note that|Note that|Keep in mind that) (\w)/g, (m, p, c) => c.toUpperCase()],
  [/\b(please note that|note that|keep in mind that) /g, ''],
  [/([^!\s[\]])!(\s|$)/g, '$1.$2'],
]

const changes = []
let fence = null
const PH = /<([A-Za-z][\w-]*)>/g
const toPlaceholder = (m, name) => {
  const up = name.replace(/-/g, "_").toUpperCase()
  return up.startsWith("YOUR_") ? up : `YOUR_${up}`
}
const out = lines.map((line, i) => {
  const f = line.match(/^\s*(```|~~~)\s*([\w-]*)/)
  if (f) { fence = fence === null ? f[2] : null; return line }
  if (fence !== null) {
    if (!/^(bash|sh|shell|text|env|dotenv|sql|http|)$/.test(fence)) return line
    const fixed = line.replace(PH, toPlaceholder)
    if (fixed !== line) changes.push(`${i + 1 + fm.split("\n").length - 1}: ${line.trim()} -> ${fixed.trim()}`)
    return fixed
  }
  // Split around inline code so replacements never touch it.
  const parts = line.split(/(`[^`]*`)/)
  const fixed = parts.map((p) => {
    if (p.startsWith('`')) return p.replace(PH, toPlaceholder)
    for (const [re, rep] of REPLACE) p = p.replace(re, rep)
    return p
  }).join('')
  if (fixed !== line) changes.push(`${i + 1 + fm.split('\n').length - 1}: ${line.trim()} -> ${fixed.trim()}`)
  return fixed
})

writeFileSync(file, fm + out.join('\n'))
for (const c of changes) console.log(`fixed\t${c}`)
