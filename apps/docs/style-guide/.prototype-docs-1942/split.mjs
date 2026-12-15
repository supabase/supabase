// PROTOTYPE (DOCS-1942): replace the body of each linter-covered section with a one-line pointer.
// Usage: node split.mjs <file.md>  (in place)
import { readFileSync, writeFileSync } from 'node:fs'
const COVERED = {
  "Don't refer to the position of something on the page": 'position',
  'Format headings in sentence case': 'sentence-case',
  'Put at least one sentence under every heading': 'text-under-heading',
  'Prefer a paragraph to a single-item list': 'single-item-list',
  'Blockquotes': 'no-blockquote',
  'Prefer lowercase for SQL': 'lowercase-sql',
  'Every diagram needs `accTitle` and `accDescr`': 'diagram-a11y',
  'Every image needs an `alt` attribute': 'image-alt',
  'Never use a bare URL as link text': 'bare-url-link',
  "Don't include the `https://supabase.com` origin": 'link-origin',
  'Avoid words that anchor a sentence to a point in time': 'timeless',
  'Group: Filler': 'filler',
  'Group: Marketing language': 'marketing',
  'Group: Apologies': 'filler',
  'Group: First person': 'first-person',
  'Group: Gender-neutral pronouns': 'first-person',
  'Group: Inclusive language': 'concise',
  'Group: Abbreviations': 'abbreviations',
  'Group: Powered by': 'concise',
  'Group: Preferred usage': 'concise',
  'Group: Direct, concise language': 'concise',
  'Group: Internet slang': 'filler',
}
const f = process.argv[2]
const lines = readFileSync(f, 'utf8').split('\n')
const out = []
let skipping = false
let fence = false
for (const l of lines) {
  if (/^\s*(```|~~~)/.test(l)) fence = !fence
  const h = !fence && l.match(/^#{1,6}\s+(.*)$/)
  if (h) {
    skipping = false
    out.push(l)
    if (COVERED[h[1].trim()]) {
      out.push('', `_Linted: \`${COVERED[h[1].trim()]}\`. See [Lint the page](./README.md#lint-the-page)._`, '')
      skipping = true
    }
    continue
  }
  if (!skipping) out.push(l)
}
writeFileSync(f, out.join('\n'))
