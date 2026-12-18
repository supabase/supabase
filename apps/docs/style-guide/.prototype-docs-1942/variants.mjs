// PROTOTYPE (DOCS-1942): build one condensing variant of the style guide, in place.
// Starts from the cut-and-split guide (variant V1) with linter v2.
// Usage: node variants.mjs <variant> <path/to/apps/docs/style-guide>
//   v2-one-liners  every section is its heading plus one sentence
//   v3-rule-sheet  one RULES.md of one-line rules; the numbered files and WORD_LIST become pointers
//   v4-lint-only   no prose rules: the linter, the template table, and the templates
//   v5-none        no guide and no linter (the floor)
//   o1-on-demand   v3's one-line index, with each section's full V1 text one link away
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const [variant, dir] = process.argv.slice(2)
const read = (f) => readFileSync(join(dir, f), 'utf8')
const write = (f, s) => writeFileSync(join(dir, f), s.replace(/\n{3,}/g, '\n\n').trim() + '\n')
const NUMBERED = ['01-voice-and-tone.md', '02-elements.md', '03-page-structure.md']
const slug = (h) => h.toLowerCase().replace(/`/g, '').replace(/[^\w\s-]/g, '').trim().replace(/\s+/g, '-')

// Sections newly covered by linter v2, on top of the 22 the V1 split already points at the linter.
const LINTED_V2 = {
  'Use the present tense': 'present-tense',
  'Address the reader as `you`': 'second-person',
  'Introduce every list with a lead-in sentence': 'list-lead-in',
  'Introduce every table with a lead-in sentence': 'table-lead-in',
  'Write a placeholder in uppercase with a `YOUR_` prefix': 'placeholder-format',
}
// Tables an agent can't work without: picking the page type.
const KEEP_TABLE_UNDER = ['Choose a template', 'Document types']

// Parse markdown into sections: { level, title, blocks: [{t, text}] }
function parse(md) {
  const out = [{ level: 0, title: '', blocks: [] }]
  const lines = md.split('\n')
  let i = 0
  while (i < lines.length) {
    const l = lines[i]
    const h = l.match(/^(#{1,6})\s+(.*)$/)
    if (h) { out.push({ level: h[1].length, title: h[2].trim(), blocks: [] }); i++; continue }
    if (l.trim() === '') { i++; continue }
    const cur = out[out.length - 1]
    if (/^\s*(```|~~~)/.test(l)) {
      const s = i++
      while (i < lines.length && !/^\s*(```|~~~)/.test(lines[i])) i++
      cur.blocks.push({ t: 'code', text: lines.slice(s, ++i).join('\n') })
      continue
    }
    const s = i
    while (i < lines.length && lines[i].trim() !== '' && !/^#{1,6}\s/.test(lines[i]) && !/^\s*(```|~~~)/.test(lines[i])) i++
    const text = lines.slice(s, i).join('\n')
    cur.blocks.push({ t: /^\s*\|/.test(text) ? 'table' : /^\s*([-*]|\d+\.)\s/.test(text) ? 'list' : 'para', text })
  }
  return out
}
const render = (secs) => secs.map((s) => [s.level ? `${'#'.repeat(s.level)} ${s.title}` : '', ...s.blocks.map((b) => b.text)].filter(Boolean).join('\n\n')).join('\n\n')

const firstSentence = (text, ends = '.:') => {
  const flat = text.replace(/\s*\n\s*/g, ' ').trim()
  const m = flat.match(new RegExp(`^(.+?[${ends}])(\\s+(?=[A-Z\`_*[(])|$)`))
  return (m ? m[1] : flat).trim()
}
const linted = (rule) => ({ t: 'para', text: `_Linted: \`${rule}\`. See [Lint the page](./README.md#lint-the-page)._` })

// Every section: heading plus its first sentence (or its linted pointer), plus tables we keep.
function oneLiners(md) {
  return parse(md).map((s) => {
    if (LINTED_V2[s.title]) return { ...s, blocks: [linted(LINTED_V2[s.title])] }
    const pointer = s.blocks.find((b) => b.text.startsWith('_Linted'))
    if (pointer) return { ...s, blocks: [pointer] }
    const first = s.blocks.find((b) => b.t === 'para') ?? s.blocks.find((b) => b.t === 'list')
    const blocks = first ? [{ t: 'para', text: first.t === 'para' ? firstSentence(first.text) : first.text.split('\n').slice(0, 3).join('\n') }] : []
    if (KEEP_TABLE_UNDER.includes(s.title)) blocks.push(...s.blocks.filter((b) => b.t === 'table'))
    return { ...s, blocks }
  })
}

// One-line rule bullets, grouped under each file's level-2 headings.
function ruleSheet(md, file, linkTo) {
  const out = []
  for (const s of oneLiners(md)) {
    if (s.level <= 1) continue
    const line = s.blocks.find((b) => b.t === 'para')?.text ?? ''
    if (s.level === 2) { out.push(`\n### ${s.title}\n`); if (line) out.push(line, ''); continue }
    const link = linkTo ? ` ([more](${linkTo(file, s)}))` : ''
    out.push(`- **${s.title.replace(/\*\*/g, '')}**: ${line.replace(/^_Linted: (`[\w-]+`).*$/, 'linted, $1.')}${link}`)
    for (const t of s.blocks.filter((b) => b.t === 'table')) out.push('', t.text, '')
  }
  return out.join('\n')
}

function wordSheet(md) {
  const out = []
  for (const s of parse(md)) {
    if (s.level !== 3) continue
    const p = s.blocks.find((b) => b.t === 'para' || b.t === 'list')
    if (!p) continue
    if (p.text.startsWith('_Linted')) continue
    const words = firstSentence(p.text).split(/\s+/)
    out.push(`- **${s.title}**: ${words.slice(0, 15).join(' ')}${words.length > 15 ? ' …' : ''}`)
  }
  return out.join('\n')
}

const LINT_SECTION = `## Lint the page

Run the linter on the page before you edit and again when you finish:

\`\`\`bash
node apps/docs/style-guide/lint/lint.mjs <path-to-page.mdx>
\`\`\`

It applies the fixes that need no judgment in place and prints each one. Then it prints every remaining finding as \`line rule match\`, with a summary. Fix every finding. A rule marked _linted_ is enforced by the linter, so you don't need to apply it by hand.`

function chooseTemplateTable() {
  const s = parse(read('03-page-structure.md')).find((x) => x.title === 'Choose a template')
  return s.blocks.map((b) => b.text.replace(/\]\(\.\/templates/g, '](./templates')).join('\n\n')
}

function condenseTemplate(md) {
  // Keep the outline code blocks and each section's first sentence.
  return render(parse(md).map((s) => {
    // First sentence of the first paragraph, every list cut to one sentence per item, and code outlines.
    const first = s.blocks.find((b) => b.t === 'para')
    const blocks = []
    if (first) blocks.push({ t: 'para', text: firstSentence(first.text) })
    for (const b of s.blocks) {
      if (b.t === 'code') blocks.push(b)
      if (b.t === 'list') blocks.push({ t: 'list', text: b.text.split(/\n(?=\s*(?:[-*]|\d+\.)\s)/).map((item) => firstSentence(item, '.')).join('\n') })
    }
    return { ...s, blocks }
  }))
}

const TEMPLATE_TABLE = chooseTemplateTable()
const README = (nav, extra = '') => `# Supabase documentation style guide

${nav}

${extra}

${LINT_SECTION}
`

if (variant === 'v2-one-liners') {
  for (const f of [...NUMBERED, 'WORD_LIST.md']) write(f, render(oneLiners(read(f))))
} else if (variant === 'v3-rule-sheet' || variant === 'o1-on-demand') {
  const onDemand = variant === 'o1-on-demand'
  const sectionFiles = []
  const linkTo = onDemand ? (file, s) => {
    const name = `${file.replace(/\.md$/, '')}--${slug(s.title)}.md`
    sectionFiles.push({ name, file, title: s.title })
    return `./sections/${name}`
  } : null
  const sheets = NUMBERED.map((f) => `## ${parse(read(f)).find((s) => s.level === 1).title}\n${ruleSheet(read(f), f, linkTo)}`)
  const words = wordSheet(read('WORD_LIST.md'))
  write('RULES.md', `# Style rules

One line per rule.${onDemand ? ' Open a rule\'s _more_ link only when you need its detail to apply it.' : ''} Rules marked _linted_ are enforced by the linter in [README](./README.md#lint-the-page).

${sheets.join('\n\n')}

## Words

Use these terms as described. Phrase groups are linted.

${words}
`)
  if (onDemand) {
    mkdirSync(join(dir, 'sections'), { recursive: true })
    for (const { name, file, title } of sectionFiles) {
      const secs = parse(read(file))
      const idx = secs.findIndex((s) => s.title === title)
      const lvl = secs[idx].level
      let end = idx + 1
      while (end < secs.length && secs[end].level > lvl) end++
      write(join('sections', name), render(secs.slice(idx, end)))
    }
  }
  for (const f of [...NUMBERED, 'WORD_LIST.md']) write(f, `# ${f}\n\nThe rules in this file moved to [RULES.md](./RULES.md).`)
  write('README.md', README('All rules are in [RULES.md](./RULES.md). Page structures are in [templates/](./templates/).', `## Choose a template\n\n${TEMPLATE_TABLE}`))
  if (!onDemand) for (const t of readdirSync(join(dir, 'templates'))) write(join('templates', t), condenseTemplate(read(join('templates', t))))
} else if (variant === 'v4-lint-only') {
  for (const f of [...NUMBERED, 'WORD_LIST.md']) write(f, `# ${f}\n\nThis guide has no prose rules. Run the linter in [README](./README.md#lint-the-page). Where it is silent, follow the Google developer documentation style guide.`)
  write('README.md', README('This guide is a linter and a set of page templates. Where the linter is silent, follow the [Google developer documentation style guide](https://developers.google.com/style).', `## Choose a template\n\n${TEMPLATE_TABLE}`))
} else if (variant === 'v5-none') {
  for (const f of readdirSync(dir)) if (f !== 'README.md' && !f.startsWith('.')) rmSync(join(dir, f), { recursive: true })
  write('README.md', '# Supabase documentation style guide\n\nThere is no Supabase-specific style guide. Use the [Google developer documentation style guide](https://developers.google.com/style) and your judgment.')
} else {
  throw new Error(`unknown variant ${variant}`)
}
