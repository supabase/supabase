// PROTOTYPE (DOCS-1942): throwaway compliance checker for mechanical style-guide rules.
// Usage: node check.mjs <file.mdx> [--json]
import { readFileSync, realpathSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { checkV3, V3 } from './rules-v3.mjs'

export function checkSource(src, file = '') {

const fm = (src.match(/^---\n[\s\S]*?\n---\n/) ?? [''])[0]
const body = src.slice(fm.length)
const OFF = fm.split('\n').length - 1
const lines = body.split('\n')

// Prose lines: outside fenced code, not JSX-only lines, inline code stripped.
const prose = []
const sqlLines = []
let fence = null
lines.forEach((line, i) => {
  const m = line.match(/^\s*(```+|~~~+)\s*([\w-]*)/)
  if (m) {
    if (!fence) fence = { lang: m[2] }
    else fence = null
    return
  }
  if (fence) {
    if (fence.lang === 'sql') sqlLines.push({ n: i + 1 + OFF, text: line })
    return
  }
  const text = line
    .replace(/`[^`]*`/g, ' ')
    .replace(/<[^>]*>/g, ' ')
    .replace(/\]\([^)]*\)/g, '] ')
    .replace(/\S+\.\S+\/\S*/g, ' ')
    .replace(/\S+\.(me|com|io|org|new|co|dev)\b\S*/g, ' ')
  prose.push({ n: i + 1 + OFF, raw: line, text })
})

const words = (list) => new RegExp(`\\b(${list.join('|')})\\b`, 'gi')

const RULES = [
  ['filler', 'WORD_LIST#group-filler', words(['actually', 'easily', 'easy', 'just', "let's(?! Encrypt)", 'obviously', 'of course', 'quickly', 'simple', 'simply', "that's it"])],
  ['marketing', 'WORD_LIST#group-marketing-language', words(['best[- ]in[- ]class', 'cutting[- ]edge', 'effortlessly', 'game[- ]changer', 'hassle[- ]free', 'powerful', 'seamless(ly)?'])],
  ['first-person', 'WORD_LIST#group-first-person', /\b(I|I'm|me|my|mine)\b/g],
  ['concise', 'WORD_LIST#group-direct-concise-language', words(['aforementioned', 'amongst', 'endeavou?r', 'facilitate', 'for the purpose of', 'in order to', 'leverag(e|es|ing)', 'prior to', 'subsequent to', 'whilst', 'utili[sz](e|es|ing)', 'PostgreSQL', 'powered by'])],
  ['abbreviations', 'WORD_LIST#group-abbreviations', /(\bi\.e\.|\bie\.|\beg\.|\be\.g(?!\.))/gi],
  ['timeless', '03-page-structure#avoid-words-that-anchor-a-sentence-to-a-point-in-time', words(['currently', 'now', 'soon', 'latest', 'eventually', 'presently', 'at present', 'as of this writing', 'does not yet', 'in the future'])],
  ['position', '01-voice-and-tone#dont-refer-to-the-position-of-something-on-the-page', words(['above', 'below', '(right|left)-hand side'])],
]

const findings = []
for (const [id, cite, re] of RULES) {
  for (const { n, text } of prose) {
    for (const m of text.matchAll(re)) findings.push({ rule: id, cite, line: n, match: m[0] })
  }
}

for (const { n, raw } of prose) {
  for (const m of raw.matchAll(/\[([^\]]*)\]\(([^)]*)\)/g)) {
    if (/^https?:\/\/(www\.)?supabase\.com/.test(m[2]))
      findings.push({ rule: 'link-origin', cite: '02-elements#dont-include-the-httpssupabasecom-origin', line: n, match: m[2] })
    if (/^https?:\/\//.test(m[1].trim()))
      findings.push({ rule: 'bare-url-link', cite: '02-elements#never-use-a-bare-url-as-link-text', line: n, match: m[1] })
    if (/^(click )?here$|^this (link|page)$|^link$/i.test(m[1].trim()))
      findings.push({ rule: 'link-text', cite: '02-elements#write-link-text-that-describes-the-destination', line: n, match: m[1] })
  }
  if (/^\s*>\s*[^\s<[]/.test(raw)) findings.push({ rule: 'no-blockquote', cite: '02-elements#blockquotes', line: n, match: raw.trim().slice(0, 40) })
  if (/!\[\]\(/.test(raw) || (/<Image\b|<img\b/.test(raw) && !/alt=/.test(raw)))
    findings.push({ rule: 'image-alt', cite: '02-elements#every-image-needs-an-alt-attribute', line: n, match: raw.trim().slice(0, 40) })
}

// Heading checks
const KEEP_CAPS = /^(Supabase|Postgres|PostgreSQL|Auth|Storage|Realtime|Edge|Functions?|Dashboard|Studio|CLI|API|APIs|SQL|JWT|JWTs|RLS|Row|Level|Security|JavaScript|TypeScript|Python|Flutter|Swift|Kotlin|React|Next\.js|Node\.js|Deno|GitHub|OAuth|SSO|SAML|MFA|PKCE|URL|URLs|HTTP|REST|GraphQL|Vector|AI|ID|IDs|IPv4|IPv6|DNS|SSL|TLS|AWS|S3|Docker|Vercel|Google|Apple|Microsoft|Azure|Prisma|Drizzle|PgBouncer|Supavisor|PostgREST|Management|Branching|Database|Webhooks?|Cron|Queues|Vault|Kong|Caddy|Nginx|HTTPS|Encrypt|Docker|Compose|Telegram|ElevenLabs|Scribe|Deno)$/
const headingIdx = prose.filter((p) => /^#{1,6}\s/.test(p.raw))
for (const h of headingIdx) {
  const text = h.raw.replace(/^#+\s*/, '').replace(/\{#.*\}$/, '').trim()
  const toks = text.replace(/^(Step )?\d+[:.]\s*/i, '').replace(/\s*\[#[^\]]*\]$/, '').split(/\s+/).filter((t, k, a) => k > 0 && !/:$/.test(a[k - 1]))
  const caps = toks.filter((t) => /^[A-Z][a-z]/.test(t) && !KEEP_CAPS.test(t.replace(/[^\w.]/g, '')))
  if (caps.length) findings.push({ rule: 'sentence-case', cite: '02-elements#format-headings-in-sentence-case', line: h.n, match: text })
}
// Frontmatter title: sentence case and <= 35 chars
const title = (src.match(/^title:\s*['"]?(.*?)['"]?\s*$/m) ?? [])[1]
if (title) {
  const bare = title.replace(/^Tutorial:\s*/, "")
  const tcaps = bare.split(/\s+/).slice(1).filter((t) => /^[A-Z][a-z]/.test(t) && !KEEP_CAPS.test(t.replace(/[^\w.]/g, "")))
  if (tcaps.length) findings.push({ rule: "sentence-case", cite: "03-page-structure#title", line: 2, match: title })
  if (bare.length > 35 && !/topics:[\s\S]*?troubleshooting/i.test(fm) && !/^##\s+(Diagnose|Errors)\s*$/m.test(body)) findings.push({ rule: "title-length", cite: "03-page-structure#title", line: 2, match: title })
}
// How-to template: optional section is ## Prerequisites
for (const h of headingIdx) if (/^##\s+(Before you begin|Requirements)\b/i.test(h.raw))
  findings.push({ rule: "prerequisites-heading", cite: "templates/how-to-guide", line: h.n, match: h.raw })
// Heading followed directly by another heading (skipping blanks)
for (let i = 0; i < lines.length; i++) {
  if (!/^#{1,6}\s/.test(lines[i])) continue
  let j = i + 1
  while (j < lines.length && lines[j].trim() === '') j++
  if (j < lines.length && /^#{1,6}\s/.test(lines[j]))
    findings.push({ rule: 'text-under-heading', cite: '02-elements#put-at-least-one-sentence-under-every-heading', line: i + 1 + OFF, match: lines[i].trim() })
}

// Single-item lists (a list item with blank or non-list lines on both sides)
const isItem = (l) => /^\s*([-*+]|\d+\.)\s+\S/.test(l)
const isCont = (l) => /^\s{2,}\S/.test(l)
for (let i = 0; i < lines.length; i++) {
  if (!isItem(lines[i]) || /^\s/.test(lines[i]) || /^([2-9]|\d\d)\./.test(lines[i])) continue
  const prev = lines[i - 1] ?? ''
  if (isItem(prev) || isCont(prev)) continue
  let j = i + 1
  let count = 1
  while (j < lines.length && (isItem(lines[j]) || isCont(lines[j]) || (lines[j].trim() === '' && (isItem(lines[j + 1] ?? '') || isCont(lines[j + 1] ?? ''))))) {
    if (isItem(lines[j]) && !/^\s/.test(lines[j])) count++
    j++
  }
  if (count === 1 && prose.some((p) => p.n === i + 1))
    findings.push({ rule: 'single-item-list', cite: '02-elements#prefer-a-paragraph-to-a-single-item-list', line: i + 1 + OFF, match: lines[i].trim().slice(0, 50) })
}

// Uppercase SQL keywords
for (const { n, text } of sqlLines) {
  const code = text.replace(/--.*$/, '').replace(/'[^']*'/g, '')
  if (/\b(SELECT|INSERT|UPDATE|DELETE|CREATE|ALTER|DROP|FROM|WHERE|TABLE|GRANT|POLICY|RETURNS|BEGIN|END)\b/.test(code))
    findings.push({ rule: 'lowercase-sql', cite: '02-elements#prefer-lowercase-for-sql', line: n, match: text.trim().slice(0, 50) })
}

// Mermaid accessibility
const mermaidBlocks = body.match(/```mermaid[\s\S]*?```/g) ?? []
for (const b of mermaidBlocks) {
  if (!/accTitle/.test(b) || !/accDescr/.test(b))
    findings.push({ rule: 'diagram-a11y', cite: '02-elements#every-diagram-needs-acctitle-and-accdescr', line: 0, match: b.slice(0, 40) })
}

// --- v2 rules: judgment-adjacent rules that a heuristic can still catch ---
const push = (rule, cite, line, match) => findings.push({ rule, cite, line, match })
for (const { n, raw, text } of prose) {
  if (/^#/.test(raw)) continue
  for (const m of text.matchAll(/\b(will|won't)\b/gi)) push('present-tense', '01-voice-and-tone#use-the-present-tense', n, m[0])
  if (/[^!\s[]!(\s|$)/.test(text.replace(/!\[/g, ''))) push('exclamation', '01-voice-and-tone#write-like-you-talk', n, raw.trim().slice(0, 50))
  for (const m of text.matchAll(/\b(please note|note that|keep in mind that)\b/gi)) push('filler-phrase', '01-voice-and-tone#omit-needless-words', n, m[0])
  for (const m of text.matchAll(/\(([^)]{60,})\)/g)) push('long-parenthetical', '01-voice-and-tone#keep-important-information-out-of-parentheses', n, m[0].slice(0, 50))
  for (const m of text.matchAll(/\b(we|our|us|let us)\b/gi)) push('second-person', '01-voice-and-tone#address-the-reader-as-you', n, m[0])
}
for (const h of headingIdx) {
  if (/^#+\s+(Introduction|Overview|Basics|Fundamentals|Summary|Conclusion|Getting started)\s*$/i.test(h.raw))
    push('placeholder-heading', '03-page-structure#title', h.n, h.raw)
}
// Lead-in sentence before every list and table
const isTableRow = (l) => /^\s*\|/.test(l)
let inFence = false
for (let i = 0; i < lines.length; i++) {
  if (/^\s*(```|~~~)/.test(lines[i])) { inFence = !inFence; continue }
  if (inFence) continue
  const startsList = isItem(lines[i]) && !/^\s/.test(lines[i]) && !/^([2-9]|\d\d)\./.test(lines[i]) && !isItem(lines[i - 1] ?? '') && !isCont(lines[i - 1] ?? '')
  const startsTable = isTableRow(lines[i]) && !isTableRow(lines[i - 1] ?? '')
  if (!startsList && !startsTable) continue
  let j = i - 1
  while (j >= 0 && lines[j].trim() === '') j--
  const prev = j >= 0 ? lines[j].trim() : ''
  if (!prev || /^#/.test(prev) || /^\*\*[^*]+\*\*:?$/.test(prev) || /^<[^>]*>$/.test(prev) || !/[.:]$/.test(prev))
    push(startsList ? 'list-lead-in' : 'table-lead-in', '02-elements#introduce-every-list-with-a-lead-in-sentence', i + 1 + OFF, lines[i].trim().slice(0, 50))
}
// Placeholders: YOUR_UPPER_SNAKE_CASE, not <angle> or [square] brackets, in inline code and non-JS fences
let fenceLang = null
for (let i = 0; i < lines.length; i++) {
  const fm2 = lines[i].match(/^\s*(```|~~~)\s*([\w-]*)/)
  if (fm2) { fenceLang = fenceLang === null ? fm2[2] : null; continue }
  const scan = fenceLang === null ? (lines[i].match(/`[^`]*`/g) ?? []).join(' ') : /^(bash|sh|shell|text|env|dotenv|sql|http|)$/.test(fenceLang) ? lines[i] : ''
  for (const m of scan.matchAll(/<[A-Za-z][\w-]*>|\[[a-z][a-z0-9_-]*\]/g)) push('placeholder-format', '02-elements#write-a-placeholder-in-uppercase-with-a-your_-prefix', i + 1 + OFF, m[0])
}
// Frontmatter: description present; title not a gerund
const description = (fm.match(/^description:\s*['"]?(.*?)['"]?\s*$/m) ?? [])[1]
if (!description) push('frontmatter-description', '03-page-structure#description', 2, '(missing)')
if (title && /^\w+ing\b/.test(title.replace(/^Tutorial:\s*/, ''))) push('title-gerund', '03-page-structure#title', 2, title)
// Tutorial template conformance
if (title && /^Tutorial:/.test(title)) {
  const T = 'templates/tutorial.md'
  if (!/^timeEstimate:/m.test(fm)) push('tutorial-template', T, 2, 'missing timeEstimate')
  if (description && (description.length < 150 || description.length > 160)) push('tutorial-template', T, 2, `description is ${description.length} chars`)
  const firstHeading = lines.findIndex((l) => /^##\s/.test(l))
  if (!/Learn how to:/.test(lines.slice(0, firstHeading).join('\n'))) push('tutorial-template', T, 0, 'no "Learn how to:" list before the first heading')
  const h2 = lines.filter((l) => /^##\s/.test(l))
  const phases = h2.filter((l) => /^##\s+\d+\.\s.+\[#[\w-]+\]\s*$/.test(l))
  if (phases.length < 2 || phases.length > 6) push('tutorial-template', T, 0, `${phases.length} numbered phases with IDs (want 2 to 6)`)
  for (const need of ['Result', 'Next steps']) if (!h2.some((l) => new RegExp(`^##\\s+${need}\\s*$`).test(l))) push('tutorial-template', T, 0, `missing ## ${need}`)
}

const v3 = checkV3(src, prose)
findings.push(...v3.findings)

const V1 = ['filler', 'marketing', 'first-person', 'concise', 'abbreviations', 'timeless', 'position', 'link-origin', 'bare-url-link', 'link-text', 'no-blockquote', 'image-alt', 'sentence-case', 'text-under-heading', 'single-item-list', 'lowercase-sql', 'diagram-a11y', 'title-length', 'prerequisites-heading']
const V2 = ['present-tense', 'exclamation', 'filler-phrase', 'long-parenthetical', 'second-person', 'placeholder-heading', 'list-lead-in', 'table-lead-in', 'placeholder-format', 'frontmatter-description', 'title-gerund', 'tutorial-template']
const ALL = [...V1, ...V2, ...V3]
const byRule = Object.fromEntries(ALL.map((r) => [r, findings.filter((f) => f.rule === r).length]))
const passed = (set) => `${set.filter((r) => byRule[r] === 0).length}/${set.length}`
const summary = { file, type: v3.type, violations: findings.length, rulesPassed: passed(ALL), v1Passed: passed(V1), v2Passed: passed(V2), v3Passed: passed(V3), byRule }
return { summary, findings }
}

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
const { summary, findings } = checkSource(readFileSync(process.argv[2], 'utf8'), process.argv[2])
const asJson = process.argv.includes('--json')
if (asJson) console.log(JSON.stringify({ summary, findings }, null, 2))
else {
  for (const f of findings) console.log(`${f.line}\t${f.rule}\t${f.match}`)
  console.log(JSON.stringify(summary))
}
}
