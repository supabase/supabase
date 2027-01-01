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
  // WORD_LIST spellings with one correct form in prose
  [/\b([Bb])ack[- ]end(s?)\b/g, '$1ackend$2'],
  [/\b([Ff])ront[- ]end(s?)\b/g, '$1rontend$2'],
  [/\b([Cc])ode base(s?)\b/g, '$1odebase$2'],
  [/\b([Dd])atacenter(s?)\b/g, '$1ata center$2'],
  [/\b([Dd])atatype(s?)\b/g, '$1ata type$2'],
  [/\b([Ee])-mail(s?)\b/g, '$1mail$2'],
  [/\b([Ee])nd point(s?)\b/g, '$1ndpoint$2'],
  [/\b([Ff])ile name(s?)\b/g, '$1ilename$2'],
  [/\b([Ff])ilesystem(s?)\b/g, '$1ile system$2'],
  [/\b([Hh])ard[- ]cod(e|ed|es|ing)\b/g, '$1ardcod$2'],
  [/\bHTTPs\b/g, 'HTTPS'],
  [/\b([Ii])n-line\b/g, '$1nline'],
  [/\b([Kk])ey[/ ]value pair/g, '$1ey-value pair'],
  [/\b([Ll])ife[- ]cycle(s?)\b/g, '$1ifecycle$2'],
  [/\b([Mm])icro-services\b/g, '$1icroservices'],
  [/\b(OAuth2|OAuth 2(?!\.\d)|Oauth)\b/g, 'OAuth 2.0'],
  [/\b([Tt])ime stamp(s?)\b/g, '$1imestamp$2'],
  [/\b([Dd])rop-down(s?)\b/g, '$1ropdown$2'],
  [/\b([Cc])lick on\b/g, '$1lick'],
  [/\bSupabase dashboard\b/g, 'Supabase Dashboard'],
  [/\bSupabase platform\b/g, 'Supabase Platform'],
  [/\b(Shared|Dedicated) Pooler\b/g, (m, k) => `${k} pooler`],
  [/([a-z,] )(Shared|Dedicated) pooler/g, (m, pre, k) => `${pre}${k.toLowerCase()} pooler`],
  [/\ban SQL\b/g, 'a SQL'],
  [/\b([Aa])llows you to\b/g, (m, a) => (a === 'A' ? 'Lets you' : 'lets you')],
  [/\ballow you to\b/g, 'let you'],
  [/\bconcurrent clients\b/g, 'concurrent connections'],
  [/\b(\d+(\.\d+)+)\+(?=[\s.,)]|$)/g, '$1 or later'],
  [/\b(\d+(\.\d+)*) or (higher|newer|above)\b/g, '$1 or later'],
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
  const parts = line.split(/(`[^`]*`|\]\([^)]*\)|<[^>]*>)/)
  const fixed = parts.map((p) => {
    if (p.startsWith('`')) return p.replace(PH, toPlaceholder)
    if (p.startsWith('](')) return p.replace(/\]\(https?:\/\/(www\.)?supabase\.com(\/[^)]*)?\)/g, (m, w, path) => `](${path ?? '/'})`)
    if (p.startsWith('<')) return p
    for (const [re, rep] of REPLACE) p = p.replace(re, rep)
    return p
  }).join('')
  if (fixed !== line) changes.push(`${i + 1 + fm.split('\n').length - 1}: ${line.trim()} -> ${fixed.trim()}`)
  return fixed
})

writeFileSync(file, fm + out.join('\n'))
for (const c of changes) console.log(`fixed\t${c}`)
