// PROTOTYPE (DOCS-1942): estimate the style-guide tokens a subagent run read, from its transcript.
// A tool-result line counts as guide content if it matches a line of the full or trimmed guide,
// however the agent read it (cat, sed, grep, Read). Linter output counts separately.
// Tokens are estimated as chars / 4. Usage: node tokens.mjs <agent.jsonl>
import { execSync } from 'node:child_process'
import { readFileSync, readdirSync } from 'node:fs'

const REPO = new URL('../../../../', import.meta.url).pathname
const guideLines = new Set()
const add = (txt) => txt.split('\n').map((l) => l.trim()).filter((l) => l.length >= 25).forEach((l) => guideLines.add(l))
const files = execSync(`git -C ${REPO} ls-tree -r --name-only 6cc00c57bb apps/docs/style-guide`).toString().trim().split('\n')
for (const f of files) add(execSync(`git -C ${REPO} show 6cc00c57bb:${f}`).toString())
// Every variant branch, plus any extra guide directory named in GUIDE_DIRS.
const refs = execSync(`git -C ${REPO} for-each-ref '--format=%(refname:short)' refs/heads/docs/style-guide-prototype-*`).toString().trim().split("\n").filter(Boolean)
for (const ref of refs) {
  const fs2 = execSync(`git -C ${REPO} ls-tree -r --name-only ${ref} apps/docs/style-guide`).toString().trim().split("\n").filter((f) => f.endsWith(".md") && !f.includes(".prototype"))
  for (const f of fs2) add(execSync(`git -C ${REPO} show ${ref}:${f}`).toString())
}
for (const d of (process.env.GUIDE_DIRS ?? "").split(":").filter(Boolean)) {
  const walk = (p) => readdirSync(p, { withFileTypes: true }).forEach((e) => e.isDirectory() ? walk(`${p}/${e.name}`) : e.name.endsWith(".md") && add(readFileSync(`${p}/${e.name}`, "utf8")))
  walk(d)
}
for (const f of execSync(`git -C ${REPO} ls-tree -r --name-only 85131918a9 apps/docs/style-guide`).toString().trim().split('\n').filter((f) => f.endsWith('.md'))) add(execSync(`git -C ${REPO} show 85131918a9:${f}`).toString())

const rows = readFileSync(process.argv[2], 'utf8').trim().split('\n').map((l) => JSON.parse(l))
const text = (c) => (typeof c === 'string' ? c : Array.isArray(c) ? c.map((x) => x.text ?? '').join('') : '')
const uses = new Map()
const seen = new Set()
let guideChars = 0
let lintChars = 0
let lastInput = 0
let output = 0
for (const r of rows) {
  const u = r.message?.usage
  if (u && r.type === 'assistant') {
    lastInput = (u.input_tokens ?? 0) + (u.cache_read_input_tokens ?? 0) + (u.cache_creation_input_tokens ?? 0)
    output += u.output_tokens ?? 0
  }
  const content = r.message?.content
  if (!Array.isArray(content)) continue
  for (const c of content) {
    if (c.type === 'tool_use') uses.set(c.id, c)
    if (c.type !== 'tool_result' || seen.has(c.tool_use_id)) continue
    seen.add(c.tool_use_id)
    const body = text(c.content)
    for (const raw of body.split('\n')) {
      const l = raw.replace(/^\s*\d+[\t→]/, '').trim()
      if (guideLines.has(l)) guideChars += raw.length + 1
      else if (/^(fixed\t|\d+\t[a-z-]+\t|\{"file":)/.test(l)) lintChars += raw.length + 1
    }
  }
}
console.log(JSON.stringify({ guideTokens: Math.round(guideChars / 4), lintTokens: Math.round(lintChars / 4), finalContextTokens: lastInput, outputTokens: output }))
