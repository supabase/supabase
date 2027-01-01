// PROTOTYPE (DOCS-1942): join tokens, linter scores, and judge scores into one ladder table.
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'

const P = new URL('.', import.meta.url).pathname
const CHECK = new URL('../lint/check.mjs', import.meta.url).pathname
const tokens = Object.fromEntries(readFileSync(`${P}/tokens.txt`, 'utf8').trim().split('\n').map((l) => { const i = l.indexOf(' '); return [l.slice(0, i), JSON.parse(l.slice(i + 1))] }))
const key = readFileSync(`${P}/judge2/KEY.txt`, 'utf8').trim().split('\n').map((l) => l.split(' '))
const judge = {}
for (const model of ['opus', 'sonnet']) {
  for (const batch of ['A', 'B']) {
    const s = JSON.parse(readFileSync(`${P}/judge2/scores-${batch}-${model}.json`, 'utf8'))
    for (const [id, run] of key.filter(([k]) => k.startsWith(batch + '/'))) {
      const page = s[id.split('/')[1]]
      const total = Object.values(page).reduce((a, r) => a + r.score, 0)
      ;((judge[run] ??= {})[model] ??= []).push({ batch, total, rules: Object.fromEntries(Object.entries(page).map(([r, v]) => [r, v.score])) })
    }
  }
}
const variant = (run) => run.replace(/-(\d|[AB])$/, '').replace(/^trimmed$/, 'v1-trimmed')
const mean = (xs) => xs.reduce((a, b) => a + b, 0) / xs.length
const runs = Object.keys(judge)
const groups = {}
for (const run of runs) (groups[variant(run)] ??= []).push(run)

const rows = []
for (const [v, rs] of Object.entries(groups)) {
  const lint = rs.map((r) => JSON.parse(execFileSync('node', [CHECK, `${P}/runs/${r}.mdx`]).toString().trim().split('\n').pop()))
  const tk = rs.filter((r) => tokens[r])
  rows.push({
    variant: v,
    runs: rs.length,
    guideTokens: tk.length ? Math.round(mean(tk.map((r) => tokens[r].guideTokens + tokens[r].lintTokens))) : '',
    context: tk.length ? Math.round(mean(tk.map((r) => tokens[r].finalContextTokens))) : '',
    mech: mean(lint.map((l) => Number(l.rulesPassed.split('/')[0]))).toFixed(1),
    opus: mean(rs.flatMap((r) => judge[r].opus.map((x) => x.total))).toFixed(1),
    sonnet: mean(rs.flatMap((r) => judge[r].sonnet.map((x) => x.total))).toFixed(1),
  })
}
const order = ['original', 'baseline', 'v1-trimmed', 'v2-one-liners', 'v3-rule-sheet', 'o1-on-demand', 'v3d-distilled', 'v4-lint-only', 'v6-micro', 'v5-none']
rows.sort((a, b) => order.indexOf(a.variant) - order.indexOf(b.variant))
console.table(rows)

// Anchors: the same page scored in both batches shows batch drift.
for (const a of ['original', 'baseline-1']) for (const m of ['opus', 'sonnet']) console.log(a, m, judge[a][m].map((x) => `${x.batch}=${x.total}`).join(' '))

// Per-rule means by variant, to see which rules regress.
const RULES = ['J1', 'J2', 'J3', 'J4', 'J5', 'J6', 'J7', 'J8', 'J9', 'J10', 'J11', 'J12']
const perRule = Object.fromEntries(Object.entries(groups).map(([v, rs]) => [v, Object.fromEntries(RULES.map((r) => [r, mean(rs.flatMap((x) => [...judge[x].opus, ...judge[x].sonnet].map((j) => j.rules[r]))).toFixed(1)]))]))
console.table(Object.fromEntries(order.filter((v) => perRule[v]).map((v) => [v, perRule[v]])))

// Judge agreement
let n = 0, exact = 0, maxDiff = 0
for (const r of runs) for (let i = 0; i < judge[r].opus.length; i++) for (const rule of RULES) {
  const d = Math.abs(judge[r].opus[i].rules[rule] - judge[r].sonnet[i].rules[rule]); n++; if (!d) exact++; maxDiff = Math.max(maxDiff, d)
}
console.log({ cells: n, exactPct: Math.round((exact / n) * 100), maxDiff })
