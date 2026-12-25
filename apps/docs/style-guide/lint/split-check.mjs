// PROTOTYPE (DOCS-1942): score a page edit that may split one page into several.
// Usage: node split-check.mjs <outDir> <original.mdx> <parent path under content/guides>
// outDir holds every page the run produced, at its path under content/guides, plus NAV.md.
import { readFileSync, readdirSync, existsSync } from 'node:fs'
import { join, relative } from 'node:path'
import { checkSource } from './check.mjs'
import { parsePage, plain } from './structure.mjs'
import { crossTerms } from './rules-v3.mjs'

const [outDir, originalPath, parentRel] = process.argv.slice(2)
const files = []
const walk = (d) => readdirSync(d, { withFileTypes: true }).forEach((e) => (e.isDirectory() ? walk(join(d, e.name)) : e.name.endsWith('.mdx') && files.push(join(d, e.name))))
walk(outDir)
const rel = (f) => relative(outDir, f)
const url = (r) => '/guides/' + r.replace(/\.mdx$/, '')
const pages = files.map((f) => ({ rel: rel(f), src: readFileSync(f, 'utf8') }))
const parent = pages.find((p) => p.rel === parentRel)
const added = pages.filter((p) => p.rel !== parentRel)
const nav = existsSync(join(outDir, 'NAV.md')) ? readFileSync(join(outDir, 'NAV.md'), 'utf8') : ''
const linksTo = (src, r) => new RegExp(`\\(/docs${url(r).replace(/[/.-]/g, '\\$&')}(#[^)]*)?\\)|\\(${url(r).replace(/[/.-]/g, '\\$&')}(#[^)]*)?\\)|\\(\\.{0,2}/?${r.split('/').pop().replace('.mdx', '')}(#[^)]*)?\\)`).test(src)

const checks = pages.map((p) => ({ ...p, ...checkSource(p.src, p.rel) }))
const fails = []
const rule = (id, ok, why) => { if (!ok) fails.push({ rule: id, why }) }

rule('split-performed', added.length > 0, 'no new page')
rule('split-parent-kept', !!parent, `${parentRel} missing, so its inbound links break`)
rule('split-crosslinks', added.length > 0, 'no new page to link')
rule('split-nav', added.length > 0, 'no new page to add to navigation')
for (const a of added) {
  rule('split-crosslinks', parent && linksTo(parent.src, a.rel), `parent does not link to ${a.rel}`)
  rule('split-crosslinks', pages.some((p) => p !== a && linksTo(a.src, p.rel)), `${a.rel} links to no sibling or parent`)
  rule('split-nav', nav.includes(url(a.rel)), `NAV.md has no entry for ${url(a.rel)}`)
}
// Content retention: distinct content words and code tokens of the original that appear on some output page
const STOP = new Set('about above after again against because before being below between could doesn during either every first further having other their there these thing those through under until where which while would should using users'.split(' '))
const vocab = (src) => {
  const pg = parsePage(src)
  const t = pg.blocks.filter((b) => b.type !== 'jsx').map((b) => (b.type === 'list' ? b.items.join(' ') : b.text ?? '')).join(' ')
  const words = plain(t).toLowerCase().match(/[a-z][a-z-]{4,}/g) ?? []
  const code = src.match(/`[^`\n]+`/g) ?? []
  return new Set([...words.filter((w) => !STOP.has(w)), ...code])
}
const orig = vocab(readFileSync(originalPath, 'utf8'))
const union = new Set(pages.flatMap((p) => [...vocab(p.src)]))
const kept = [...orig].filter((w) => union.has(w)).length / orig.size
// Duplication: the same paragraph on two pages
const paras = pages.flatMap((p) => parsePage(p.src).blocks.filter((b) => b.type === 'para').map((b) => ({ rel: p.rel, w: new Set(plain(b.text).toLowerCase().match(/\w+/g) ?? []) })).filter((x) => x.w.size >= 20))
for (let i = 0; i < paras.length; i++) for (let j = i + 1; j < paras.length; j++) {
  if (paras[i].rel === paras[j].rel) continue
  const inter = [...paras[i].w].filter((w) => paras[j].w.has(w)).length
  if (inter / (paras[i].w.size + paras[j].w.size - inter) >= 0.7) rule('split-no-duplication', false, `${paras[i].rel} and ${paras[j].rel} repeat a paragraph`)
}
const allText = pages.map((p) => parsePage(p.src)).map((pg) => [pg.title, pg.description ?? '', ...pg.blocks.filter((b) => b.type !== 'jsx').map((b) => (b.type === 'list' ? b.items.join('\n') : b.text ?? ''))].join('\n')).join('\n')
for (const f of crossTerms(plain(allText.replace(/\*\*[^*]+\*\*/g, ' ')))) rule('split-term-consistency', false, f)
for (const c of checks) {
  rule('split-single-type', c.summary.byRule['type-mix'] === 0, `${c.rel} (${c.summary.type}) mixes types`)
  rule('split-templates', c.summary.byRule.template === 0, `${c.rel} (${c.summary.type}) misses its template`)
}

// Retention is reported, not scored: a good edit drops sample names and pseudo-headings on purpose.
const SPLIT = ['split-performed', 'split-parent-kept', 'split-crosslinks', 'split-nav', 'split-no-duplication', 'split-term-consistency', 'split-single-type', 'split-templates']
const pct = (s) => { const [a, b] = s.split('/').map(Number); return a / b }
const mean = (xs) => xs.reduce((a, b) => a + b, 0) / xs.length
const summary = {
  pages: pages.length,
  added: added.map((a) => a.rel),
  types: Object.fromEntries(checks.map((c) => [c.rel, c.summary.type])),
  retention: +kept.toFixed(2),
  splitPassed: `${SPLIT.filter((r) => !fails.some((f) => f.rule === r)).length}/${SPLIT.length}`,
  pageRules: +mean(checks.map((c) => pct(c.summary.rulesPassed))).toFixed(3),
  pageV3: +mean(checks.map((c) => pct(c.summary.v3Passed))).toFixed(3),
  byRule: Object.fromEntries(Object.keys(checks[0]?.summary.byRule ?? {}).map((r) => [r, checks.reduce((a, c) => a + c.summary.byRule[r], 0)])),
}
for (const f of fails) console.log(`${f.rule}\t${f.why}`)
for (const c of checks) console.log(`page\t${c.rel}\t${c.summary.type}\t${c.summary.rulesPassed}\tv3 ${c.summary.v3Passed}`)
console.log(JSON.stringify(summary))
