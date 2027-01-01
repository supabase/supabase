// PROTOTYPE (DOCS-1942): join tokens, the split check, and judge scores for the page-split task.
import { execFileSync } from 'node:child_process'
import { readFileSync, existsSync } from 'node:fs'

const P = new URL('.', import.meta.url).pathname
const LINT = new URL('../../lint', import.meta.url).pathname
const runs = readFileSync(`${P}/agents.txt`, 'utf8').trim().split('\n').map((l) => l.split(' ')[0])
const tokens = existsSync(`${P}/tokens.txt`) ? Object.fromEntries(readFileSync(`${P}/tokens.txt`, 'utf8').trim().split('\n').map((l) => { const i = l.indexOf(' '); return [l.slice(0, i), JSON.parse(l.slice(i + 1))] })) : {}
const split = (dir) => {
  const out = execFileSync('node', [`${LINT}/split-check.mjs`, dir, `${P}/original.mdx`, 'platform/sso/multiple-providers.mdx']).toString().trim().split('\n')
  return { ...JSON.parse(out.pop()), fails: out.filter((l) => !l.startsWith('page\t')) }
}
const judge = {}
if (existsSync(`${P}/judge/KEY.txt`)) {
  const key = readFileSync(`${P}/judge/KEY.txt`, 'utf8').trim().split('\n').map((l) => l.split(' '))
  for (const model of ['opus', 'sonnet']) for (const batch of ['A', 'B']) {
    const f = `${P}/judge/scores-${batch}-${model}.json`
    if (!existsSync(f)) continue
    const s = JSON.parse(readFileSync(f, 'utf8'))
    for (const [id, run] of key.filter(([k]) => k.startsWith(batch + '/'))) {
      const r = s[id.split('/')[1]]
      ;((judge[run] ??= {})[model] ??= []).push({ batch, total: Object.values(r).reduce((a, x) => a + x.score, 0), rules: Object.fromEntries(Object.entries(r).map(([k, v]) => [k, v.score])) })
    }
  }
}
const mean = (xs) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : NaN)
const variant = (r) => r.replace(/-\d$/, '')
const rows = {}
for (const r of [...runs, 'original']) {
  const dir = r === 'original' ? `${P}/orig-out` : `${P}/out/${r}`
  if (!existsSync(dir)) continue
  const s = split(dir)
  const v = variant(r)
  ;(rows[v] ??= []).push({ r, s, t: tokens[r], j: judge[r] })
}
const table = Object.entries(rows).map(([v, xs]) => ({
  variant: v,
  runs: xs.length,
  pages: xs.map((x) => x.s.pages).join(','),
  guideTokens: Math.round(mean(xs.filter((x) => x.t).map((x) => x.t.guideTokens + x.t.lintTokens))) || '',
  context: Math.round(mean(xs.filter((x) => x.t).map((x) => x.t.finalContextTokens))) || '',
  pageRules: (100 * mean(xs.map((x) => x.s.pageRules))).toFixed(0) + '%',
  pageV3: (100 * mean(xs.map((x) => x.s.pageV3))).toFixed(0) + '%',
  split: mean(xs.map((x) => +x.s.splitPassed.split('/')[0])).toFixed(1) + '/8',
  retention: mean(xs.map((x) => x.s.retention)).toFixed(2),
  opus: mean(xs.flatMap((x) => (x.j?.opus ?? []).map((y) => y.total))).toFixed(1),
  sonnet: mean(xs.flatMap((x) => (x.j?.sonnet ?? []).map((y) => y.total))).toFixed(1),
}))
console.table(table)
for (const [v, xs] of Object.entries(rows)) for (const x of xs) console.log(x.r, JSON.stringify(x.s.types), x.s.fails.join(' | ').slice(0, 400))
const rules = Array.from({ length: 15 }, (_, i) => `J${i + 1}`)
const per = Object.fromEntries(Object.entries(rows).map(([v, xs]) => [v, Object.fromEntries(rules.map((k) => [k, mean(xs.flatMap((x) => [...(x.j?.opus ?? []), ...(x.j?.sonnet ?? [])].map((y) => y.rules[k]))).toFixed(1)]))]))
console.table(per)
