#!/usr/bin/env node
// Generates the Vercel bulk redirects file for apps/docs from lib/redirects/static-redirects.json.
//
// Every /docs/guides/ entry also gets a `.md` variant. Destinations under /docs/ or /kb/ get
// `.md` appended, because those pages are served as markdown too. Other destinations (external
// sites, /features, /partners, ...) have no `.md` form, so they keep the same URL. The
// output is sorted by base path, with each base entry directly before its `.md` variant.
//
// Usage:
//   pnpm run redirects:generate
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const redirectsDir = join(dirname(fileURLToPath(import.meta.url)), '..', 'lib', 'redirects')
const SOURCE_PATH = join(redirectsDir, 'static-redirects.json')
const OUTPUT_PATH = join(redirectsDir, 'generated', 'static-redirects-md-variants.json')

const source = JSON.parse(readFileSync(SOURCE_PATH, 'utf8'))
for (const redirect of source) {
  if (typeof redirect.source !== 'string' || typeof redirect.destination !== 'string') {
    throw new Error(`Invalid entry in static-redirects.json: ${JSON.stringify(redirect)}`)
  }
  if (/[:*()]/.test(redirect.source) || 'has' in redirect || 'missing' in redirect) {
    throw new Error(`${redirect.source} is not static. Move it to dynamic-redirects.js.`)
  }
}
const sources = new Set(source.map((redirect) => redirect.source))
if (sources.size !== source.length) {
  throw new Error('Duplicate source in static-redirects.json')
}

// Insert `.md` before any query string or fragment: `/a?b=c` becomes `/a.md?b=c`.
const withMd = (destination) => {
  const i = destination.search(/[?#]/)
  const path = (i === -1 ? destination : destination.slice(0, i)).replace(/\/$/, '')
  return `${path}.md${i === -1 ? '' : destination.slice(i)}`
}

const variants = source
  .filter((r) => r.source.startsWith('/docs/guides/'))
  .map((r) => ({
    source: `${r.source}.md`,
    destination:
      r.destination.startsWith('/docs/') || r.destination.startsWith('/kb/')
        ? withMd(r.destination)
        : r.destination,
    permanent: r.permanent,
  }))
for (const variant of variants) {
  if (sources.has(variant.source)) {
    throw new Error(`Remove the hand-written ${variant.source} entry. It is generated.`)
  }
}

const base = (path) => path.replace(/\.md$/, '')
const isMd = (path) => path.endsWith('.md')
const compareBase = (a, b) => (base(a) < base(b) ? -1 : base(a) > base(b) ? 1 : 0)
// Next.js redirects kept the incoming query string. Bulk redirects drop it unless this is set.
const output = [...source, ...variants]
  .map((r) => ({ ...r, preserveQueryParams: true }))
  .sort(
    (a, b) => compareBase(a.source, b.source) || Number(isMd(a.source)) - Number(isMd(b.source))
  )
const json = JSON.stringify(output, null, 2) + '\n'

mkdirSync(dirname(OUTPUT_PATH), { recursive: true })
writeFileSync(OUTPUT_PATH, json)
console.log(`Wrote ${OUTPUT_PATH}`)
