// PROTOTYPE (DOCS-1942): v3 rules. Word-list consistency, per-template structure, chunking, and type mixing.
import { STRICT, CONDITIONAL, FAMILIES, PAIR_OK } from './wordlist.mjs'
import { parsePage, detectType, sentences, plain, VERBS, SPECIAL_H2 } from './structure.mjs'

const SQL_WORDS = new Set('SELECT INSERT UPDATE DELETE CREATE ALTER DROP FROM WHERE AND OR NOT NULL TABLE GRANT REVOKE POLICY FUNCTION RETURNS BEGIN END SHOW SET IS IN AS ON TO ALL ARE PARAMETER TRIGGER INDEX VIEW SCHEMA ROLE USER WITH CASCADE TRUE FALSE DEFAULT GET POST PUT PATCH HEAD OPTIONS'.split(' '))

export const V3 = ['wordlist-terms', 'wordlist-conditional', 'term-consistency', 'placeholder-consistency', 'template', 'chunk-sections', 'chunk-subsections', 'chunk-steps', 'chunk-list', 'chunk-paragraph', 'chunk-prose-run', 'heading-depth', 'type-mix']

export function checkV3(src, prose) {
  const page = parsePage(src)
  const type = detectType(page)
  const out = []
  const push = (rule, cite, line, match) => out.push({ rule, cite, line, match })
  const proseLines = [{ n: 2, text: page.title }, { n: 3, text: page.description ?? '' }, ...prose].map((p) => ({ ...p, text: p.text.replace(/\[#[^\]]*\]|\{#[^}]*\}/g, ' ') }))

  // Word list
  const unlabeled = proseLines.map((p) => ({ ...p, text: p.text.replace(/\*\*[^*]+\*\*/g, ' ') }))
  for (const [rule, list] of [['wordlist-terms', STRICT], ['wordlist-conditional', CONDITIONAL]]) {
    for (const [anchor, re, instead] of list) {
      for (const { n, text } of unlabeled) for (const m of text.matchAll(re)) push(rule, `WORD_LIST#${anchor}`, n, `${m[0].trim()} -> ${instead}`)
    }
  }

  // Term consistency: one form per term on a page
  const blockText = (b) => (b.type === 'list' ? b.items.join('\n') : b.type === 'heading' ? b.text : b.text ?? '')
  const text = [page.title, page.description ?? '', ...page.blocks.filter((b) => ['para', 'list', 'heading', 'table'].includes(b.type)).map(blockText)]
    .map((t) => plain(t.replace(/\*\*[^*]+\*\*/g, ' ')).replace(/\bCODE\b/g, ' ').replace(/\S*[/=@]\S*/g, ' '))
    .join('\n')
  for (const fam of FAMILIES) {
    const forms = new Set([...text.matchAll(new RegExp(`\\b${fam}\\b`, 'gi'))].map((m) => m[0].replace(/s$/, '')))
    if (new Set([...forms].map((f) => f.slice(1))).size > 1) push('term-consistency', 'WORD_LIST', 0, [...forms].join(' / '))
  }
  // Acronym and camel-case casing: IdP vs IDP, GitHub vs Github
  const tokens = new Map()
  for (const line of text.split('\n')) {
    const ws = line.split(/\s+/)
    ws.forEach((w, k) => {
      const t = w.replace(/^[^\w]+|[^\w]+$/g, '')
      if (t.length < 2 || !/[A-Za-z]/.test(t) || /\d/.test(t)) return
      if (k === 0 || /[.!?:]$/.test(ws[k - 1] ?? '') || /^#/.test(ws[0])) return
      if (/^[a-z]+[A-Z]/.test(t)) return
      const base = t.replace(/(?<=[A-Za-z])s$/, '')
      const key = base.toLowerCase()
      ;(tokens.get(key) ?? tokens.set(key, new Set()).get(key)).add(base)
    })
  }
  for (const [, forms] of tokens) {
    const f = [...forms]
    const cased = f.filter((x) => /[A-Z]/.test(x) && !SQL_WORDS.has(x))
    if (cased.length > 1 && cased.some((x) => /[a-z][A-Z]|^[A-Z]{2,}$|^[A-Z][a-z]*[A-Z]/.test(x))) push('term-consistency', 'WORD_LIST', 0, f.join(' / '))
  }
  // Open vs closed forms of the same term, such as web hook and webhook
  const lower = text.toLowerCase()
  const seen = new Set()
  for (const m of lower.matchAll(/\b([a-z]{2,})[- ]([a-z]{2,})\b/g)) {
    const [a, b] = [m[1], m[2]]
    const closed = a + b
    if (seen.has(closed) || closed.length < 6 || PAIR_OK.has(`${a} ${b}`)) continue
    seen.add(closed)
    if (new RegExp(`\\b${closed}\\b`).test(lower)) push('term-consistency', 'WORD_LIST', 0, `${m[0]} / ${closed}`)
  }
  for (const f of crossTerms(text)) push('term-consistency', 'WORD_LIST', 0, f)
  // Placeholders: one name per value
  const ph = [...new Set(src.match(/\bYOUR_[A-Z0-9_]+\b/g) ?? [])]
  for (const a of ph) for (const b of ph) if (a !== b && b.startsWith(a) && /^[A-Z]/.test(b.slice(a.length))) push('placeholder-consistency', '02-elements#write-a-placeholder-in-uppercase-with-a-your_-prefix', 0, `${a} / ${b}`)

  // Template structure
  const T = (msg) => push('template', `templates/${type}.md`, 0, `${type}: ${msg}`)
  const h2 = page.headings.filter((h) => h.level === 2)
  const h2t = h2.map((h) => h.text)
  const idx = (name) => h2t.findIndex((t) => t.toLowerCase() === name.toLowerCase())
  const firstWord = page.title.replace(/^Tutorial:\s*/, '').split(/\s+/)[0]?.toLowerCase() ?? ''
  const introParas = page.intro.filter((b) => b.type === 'para')
  const linkItemsHaveReasons = (name) => {
    const sec = h2.find((h) => h.text.toLowerCase() === name.toLowerCase())
    if (!sec) return
    const items = sec.blocks.filter((b) => b.type === 'list').flatMap((b) => b.items)
    for (const it of items) {
      const rest = plain(it.replace(/\[[^\]]*\]\([^)]*\)/, '')).replace(/^[-*+\d.\s]+/, '').trim()
      if (/\]\(/.test(it) && rest.replace(/^[:—–-]\s*/, '').length < 10) T(`${name} link without a reason: ${it.trim().slice(0, 50)}`)
    }
    return items
  }
  const relatedLast = () => {
    const r = idx('Related resources')
    if (r !== -1 && r !== h2.length - 1) T('Related resources is not last')
  }
  const ordered = (b) => b.type === 'list' && b.ordered
  const d = page.description ?? ''
  if (type !== 'quickstart' && (d.length < 150 || d.length > 160)) T(`description is ${d.length} characters (want 150 to 160)`)
  if (type === 'how-to') {
    if (!VERBS.has(firstWord)) T(`title does not start with an imperative verb: ${page.title}`)
    if (!introParas.length) T('no value statement before the first heading')
    if (!h2.some((h) => !SPECIAL_H2.test(h.text) && h.blocks.some((b) => ordered(b) && b.items.length >= 2))) T('no task section with a numbered procedure')
    const ns = idx('Next steps')
    if (ns === -1) T('missing ## Next steps')
    else {
      const items = linkItemsHaveReasons('Next steps') ?? []
      if (items.length < 2 || items.length > 4) T(`Next steps has ${items.length} links (want 2 to 4)`)
    }
    linkItemsHaveReasons('Related resources')
    relatedLast()
    const order = ['Overview', 'Prerequisites', 'Verify', 'Next steps', 'Related resources'].map(idx).filter((k) => k !== -1)
    if (order.some((k, j) => j > 0 && k < order[j - 1])) T('optional sections out of order')
    const v = h2.find((h) => h.text === 'Verify')
    if (v && !v.blocks.some((b) => ordered(b) && b.items.length >= 2)) T('Verify is not a numbered procedure of two or more steps')
  }
  if (type === 'explainer' || type === 'reference') {
    if (VERBS.has(firstWord) || /ing$/.test(firstWord) || /\?$/.test(page.title)) T(`title is not a noun phrase: ${page.title}`)
    if (!introParas.length) T('no value statement or intro before the first heading')
    if (page.blocks.some((b) => ordered(b) && b.items.length > 2)) T('a procedure past two steps')
    if (idx('Related resources') === -1) T('missing ## Related resources')
    linkItemsHaveReasons('Related resources')
    relatedLast()
  }
  if (type === 'explainer') {
    if (introParas.length && sentences(introParas.map((p) => p.text).join(' ')).length > 2) T('value statement is longer than two sentences')
    if (page.intro.some((b) => ['list', 'code', 'table'].includes(b.type))) T('a list, code block, or table before the first heading')
    for (const h of page.headings) if (/^How .+ differs from /i.test(h.text)) T(`comparison heading should be X vs Y: ${h.text}`)
  }
  if (type === 'reference') {
    const entries = page.headings.filter((h) => h.level >= 3 && h.text !== 'Related resources')
    if (entries.length > 10) T(`${entries.length} headed entries (split past 10)`)
    for (const h of h2) if (h.children.length > 6 && !h.children.some((c) => c.children.length)) T(`${h.text} has ${h.children.length} H3 entries without H4 grouping`)
  }
  if (type === 'troubleshooting') {
    if (/^Troubleshoot/i.test(page.title)) T('title names the feature, not the symptom')
    if (!/topics:[\s\S]*?troubleshooting/i.test(page.fm)) T('topics does not include Troubleshooting')
    const n = sentences(introParas.map((p) => p.text).join(' ')).length
    if (n < 2 || n > 4) T(`opening has ${n} sentences (want 2 to 4)`)
    const errorsPage = idx('Errors') !== -1
    const need = errorsPage ? ['Errors', 'Related resources'] : ['Diagnose', 'Fix', 'Verify', 'Related resources']
    const pos = need.map(idx)
    for (const [k, name] of need.entries()) if (pos[k] === -1) T(`missing ## ${name}`)
    if (pos.filter((k) => k !== -1).some((k, j, a) => j > 0 && k < a[j - 1])) T('required sections out of order')
    const dg = h2.find((h) => h.text === 'Diagnose')
    if (dg && dg.children.length > 1 && !dg.children.some((c) => c.text === 'Read the result' && c.blocks.some((b) => b.type === 'table'))) T('Diagnose has no ### Read the result table')
    const vf = h2.find((h) => h.text === 'Verify')
    if (vf && !vf.blocks.some((b) => ordered(b) && b.items.length >= 2)) T('Verify is not a numbered procedure')
    for (const h of page.headings) if (/^Step \d/i.test(h.text)) T(`heading named Step: ${h.text}`)
    relatedLast()
  }
  if (type === 'tutorial') {
    if (!/^timeEstimate:\s*\d+/m.test(page.fm)) T('missing numeric timeEstimate')
    const li = page.intro.findIndex((b) => b.type === 'para' && /Learn how to:/.test(b.text))
    const list = page.intro[li + 1]
    if (li === -1) T('no Learn how to: before the first heading')
    else if (!list || list.type !== 'list' || list.items.length < 3 || list.items.length > 5) T('Learn how to: list does not have 3 to 5 items')
    const phases = h2.filter((h) => /^\d+\.\s/.test(h.text))
    if (phases.length < 2 || phases.length > 6) T(`${phases.length} numbered phases (want 2 to 6)`)
    if (phases.some((h) => !/\[#[\w-]+\]\s*$/.test(h.raw))) T('a numbered phase has no fixed ID')
    for (const need of ['Result', 'Next steps']) if (idx(need) === -1) T(`missing ## ${need}`)
    linkItemsHaveReasons('Next steps')
    if (page.blocks.some((b) => b.type === 'jsx' && /<Tabs\b/.test(b.text))) T('tabs offer more than one path')
    if (/\bYOUR_[A-Z_]+/.test(page.body.replace(/YOUR_[A-Z_]*(KEY|TOKEN|SECRET|PASSWORD|URL|REF)\w*/g, ''))) T('non-credential placeholder in a tutorial')
  }

  // Chunking
  const lookup = type === 'reference'
  const counted = h2.filter((h) => !SPECIAL_H2.test(h.text))
  if (!lookup && counted.length > 6) push('chunk-sections', '03-page-structure#chunking', 0, `${counted.length} top-level sections (want 6 or fewer)`)
  for (const h of page.headings) {
    if (!lookup && h.children.length > 6 && !(type === 'troubleshooting' && h.text === 'Errors')) push('chunk-subsections', '03-page-structure#chunking', h.line, `${h.text} has ${h.children.length} subsections`)
  }
  for (const b of page.blocks) {
    if (b.type !== 'list') continue
    if (b.ordered && b.items.length > 6) push('chunk-steps', '03-page-structure#chunking', b.line, `${b.items.length} steps`)
    if (!b.ordered && b.items.length > 6 && !lookup) push('chunk-list', '03-page-structure#chunking', b.line, `${b.items.length} items`)
  }
  let run = 0
  let runStart = 0
  for (const b of [...page.blocks, { type: 'end' }]) {
    if (b.type === 'para') {
      const s = sentences(b.text).length
      if (s > 4) push('chunk-paragraph', '03-page-structure#look-again-at-a-long-paragraph', b.line, `${s} sentences`)
      if (!run) runStart = b.line
      run += plain(b.text).split(/\s+/).length
    } else {
      if (run > 250) push('chunk-prose-run', '03-page-structure#chunking', runStart, `${run} words of prose without a heading, list, table, or code`)
      run = 0
    }
  }
  for (const h of page.headings) {
    if (h.level >= 5 || (h.level === 4 && ['how-to', 'explainer', 'tutorial', 'quickstart'].includes(type))) push('heading-depth', `templates/${type}.md`, h.line, `H${h.level} ${h.text}`)
  }

  // Information types that belong on another page
  for (const h of page.headings) {
    if (type !== 'troubleshooting' && /^(Symptoms?|Causes?|Solutions?|Remediation|Troubleshoot(ing)?)\b/i.test(h.text)) push('type-mix', '03-page-structure#topic-size', h.line, `troubleshooting content on a ${type} page: ${h.text}`)
    if (type === 'how-to' && h.level === 2 && /^(why|how .+ works|key concepts?|concepts?|understanding|background|about|use cases?\b)/i.test(h.text)) push('type-mix', 'templates/how-to-guide.md', h.line, `background on a how-to page: ${h.text}`)
  }
  if (type === 'explainer' || type === 'reference') {
    for (const b of page.blocks) if (b.type === 'list' && b.ordered && b.items.length > 2) push('type-mix', '03-page-structure#document-types', b.line, `procedure of ${b.items.length} steps on a ${type} page`)
  }
  if (type === 'how-to') {
    const tasks = h2.filter((h) => !SPECIAL_H2.test(h.text) && h.blocks.some((b) => ordered(b) && b.items.length >= 2))
    const prereqSecs = page.headings.filter((h) => /^Prerequisites$/i.test(h.text))
    if (prereqSecs.length > 1) push('type-mix', 'templates/how-to-guide.md#branch-procedures-by-what-differs', 0, 'more than one Prerequisites section: a second unit of work')
    if (tasks.length > 3) push('type-mix', '03-page-structure#one-unit-per-page', 0, `${tasks.length} procedure sections: likely more than one task`)
  }
  return { type, findings: out }
}

// Short and long forms of one name, and an abbreviation spelled out again after its definition.
// Runs on one page here and across all of a run's pages in split-check.
const SHORT_LONG = [['dev', 'development'], ['prod', 'production'], ['org', 'organization'], ['env', 'environment'], ['repo', 'repository'], ['config', 'configuration'], ['admin', 'administrator'], ['info', 'information'], ['docs', 'documentation']]
export function crossTerms(text) {
  const out = []
  const lower = text.toLowerCase()
  for (const [a, b] of SHORT_LONG) {
    const has = (w) => new RegExp(`(^|[^\\w-])${w}s?(?![\\w-])`).test(lower)
    if (has(a) && has(b)) out.push(`${a} / ${b}`)
  }
  for (const m of text.matchAll(/((?:[A-Za-z][\w-]* ){1,4})\(([A-Z][A-Za-z]{1,6})\)/g)) {
    const caps = m[2].replace(/[a-z]/g, '').length
    const long = m[1].trim().split(/\s+/).slice(-caps).join(' ')
    if (long.length < 4 || long.split(' ').map((w) => w[0].toUpperCase()).join('') !== m[2].replace(/[a-z]/g, '')) continue
    const after = text.slice(m.index + m[0].length)
    const n = (after.match(new RegExp(`\\b${long}s?\\b(?! \\()`, 'gi')) ?? []).length
    if (n) out.push(`${long} spelled out ${n} times after defining ${m[2]}`)
  }
  return out
}
