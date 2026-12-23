// @ts-check

/**
 * Fetches the latest agent-skills index.json from supabase/agent-skills and
 * writes it to public/.well-known/agent-skills/index.json.
 *
 * Skill URLs in the published index.json are absolute GitHub Release asset
 * URLs — no rewriting needed on this side.
 *
 * Spec: https://github.com/agentskills/agentskills/pull/254
 * Uses the release download URL instead of the GitHub API, which needs a token
 * to avoid the unauthenticated rate limit shared across Vercel build machines.
 *
 * If the fetch fails outside production, the committed index.json is kept so
 * preview and local builds don't break when GitHub is unavailable.
 */

import { existsSync, promises as fs } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const OUT_DIR = join(__dirname, '..', 'public', '.well-known', 'agent-skills')
const INDEX_URL = 'https://github.com/supabase/agent-skills/releases/latest/download/index.json'

async function fetchJson(url) {
  const res = await fetch(url, { headers: { 'User-Agent': 'supabase-www-build' } })
  if (!res.ok) throw new Error(`GET ${url} → ${res.status}`)
  return res.json()
}

async function main() {
  const index = await fetchJson(INDEX_URL)

  await fs.mkdir(OUT_DIR, { recursive: true })
  await fs.writeFile(join(OUT_DIR, 'index.json'), JSON.stringify(index, null, 2) + '\n')

  for (const skill of index.skills ?? []) {
    console.log(`  ${skill.name}`)
  }
  console.log(`Done — wrote public/.well-known/agent-skills/index.json`)
}

main().catch((err) => {
  console.error(err)
  const canFallBack = process.env.VERCEL_ENV !== 'production'
  const hasPreviousWrite = existsSync(join(OUT_DIR, 'index.json'))

  if (canFallBack && hasPreviousWrite) {
    console.warn('Done — keeping committed public/.well-known/agent-skills/index.json')
    process.exit(0)
  }
  process.exit(1)
})
