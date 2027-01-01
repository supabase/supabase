// PROTOTYPE (DOCS-1942): parse an MDX page into blocks and sections, and guess its template.

export const SPECIAL_H2 = /^(Prerequisites|Next steps|Related resources|Result|What you'll build|Verify|Overview)$/i

export function parsePage(src) {
  const fm = (src.match(/^---\n[\s\S]*?\n---\n/) ?? [''])[0]
  const body = src.slice(fm.length)
  const off = fm.split('\n').length - 1
  const lines = body.split('\n')
  const field = (k) => (fm.match(new RegExp(`^${k}:\\s*['"]?(.*?)['"]?\\s*$`, 'm')) ?? [])[1]
  const blocks = []
  const isItem = (l) => /^([-*+]|\d+\.)\s+\S/.test(l)
  const isCont = (l) => /^\s{2,}\S/.test(l)
  let i = 0
  while (i < lines.length) {
    const l = lines[i]
    const n = i + 1 + off
    if (l.trim() === '') { i++; continue }
    const fence = l.match(/^\s*(```+|~~~+)\s*([\w-]*)/)
    if (fence) {
      let j = i + 1
      while (j < lines.length && !lines[j].trim().startsWith(fence[1])) j++
      blocks.push({ type: 'code', line: n, lang: fence[2], text: lines.slice(i + 1, j).join('\n') })
      i = j + 1
      continue
    }
    const h = l.match(/^(#{1,6})\s+(.*)$/)
    if (h) {
      const raw = h[2].trim()
      const text = raw.replace(/\s*\[#[^\]]*\]\s*$/, '').replace(/\s*\{#[^}]*\}\s*$/, '').trim()
      blocks.push({ type: 'heading', line: n, level: h[1].length, text, raw })
      i++
      continue
    }
    if (/^\s*\|/.test(l)) {
      let j = i
      while (j < lines.length && /^\s*\|/.test(lines[j])) j++
      blocks.push({ type: 'table', line: n, rows: j - i - 2, text: lines.slice(i, j).filter((r) => !/^\s*\|[\s|:-]+\|\s*$/.test(r)).join('\n').replace(/\|/g, ' . ') })
      i = j
      continue
    }
    if (isItem(l)) {
      const ordered = /^\d+\./.test(l)
      const items = []
      let j = i
      while (j < lines.length) {
        const c = lines[j]
        if (isItem(c) && /^\d+\./.test(c) === ordered) items.push(c)
        else if (isItem(c)) break
        else if (isCont(c)) items[items.length - 1] += '\n' + c
        else if (c.trim() === '' && (isItem(lines[j + 1] ?? '') && /^\d+\./.test(lines[j + 1]) === ordered || isCont(lines[j + 1] ?? ''))) {}
        else break
        j++
      }
      blocks.push({ type: 'list', line: n, ordered, items })
      i = j
      continue
    }
    if (/^\s*</.test(l)) {
      blocks.push({ type: 'jsx', line: n, text: l.trim() })
      i++
      continue
    }
    let j = i
    while (j < lines.length && lines[j].trim() !== '' && !/^(#{1,6}\s|\s*\||\s*<|\s*```|\s*~~~)/.test(lines[j]) && !(j > i && isItem(lines[j]))) j++
    blocks.push({ type: 'para', line: n, text: lines.slice(i, j).join(' ') })
    i = j
  }
  // Sections: each heading owns the blocks until the next heading of the same or higher level.
  const headings = blocks.filter((b) => b.type === 'heading')
  for (const hd of headings) {
    const k = blocks.indexOf(hd)
    let e = k + 1
    while (e < blocks.length && !(blocks[e].type === 'heading' && blocks[e].level <= hd.level)) e++
    hd.blocks = blocks.slice(k + 1, e)
    hd.children = hd.blocks.filter((b) => b.type === 'heading' && b.level === hd.level + 1)
  }
  const firstH2 = blocks.findIndex((b) => b.type === 'heading' && b.level === 2)
  const intro = blocks.slice(0, firstH2 === -1 ? blocks.length : firstH2)
  return { fm, body, off, lines, blocks, headings, intro, title: field('title') ?? '', description: field('description'), field }
}

export const plain = (t) => t.replace(/`[^`]*`/g, 'CODE').replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/<[^>]*>/g, ' ').replace(/\*\*/g, '')

export function sentences(text) {
  const t = plain(text).replace(/\b(e\.g|i\.e|etc|vs|approx|e\.g\.,)\./gi, '$1').replace(/\d\.\d/g, '0')
  return t.split(/(?<=[.!?])\s+(?=[A-Z0-9`*_"(])/).filter((s) => /\w/.test(s))
}

export const VERBS = new Set('add allow apply assign back build call change check choose clean configure connect control convert copy create debug delete deploy design disable enable encrypt export find fix generate get grant handle host implement import install integrate invite invoke limit link list load log make manage map migrate monitor move optimize pause plan prepare protect query read receive register remove rename replicate request reset restore restrict resume rotate route run scale schedule search secure self-host send serve set share sign start stop store stream subscribe switch sync test track transcribe transfer trigger turn understand update upgrade upload use validate verify view write'.split(' '))

export function detectType(page) {
  const { title, fm, headings, blocks } = page
  const h2 = headings.filter((h) => h.level === 2).map((h) => h.text)
  if (/^Tutorial:/.test(title)) return 'tutorial'
  if (/^Use Supabase with /.test(title) || /Framework Quickstarts/.test(fm)) return 'quickstart'
  if (/topics:[\s\S]*?troubleshooting/i.test(fm) || (h2.includes('Diagnose') && h2.includes('Fix')) || h2.includes('Errors')) return 'troubleshooting'
  const steps = blocks.filter((b) => b.type === 'list' && b.ordered).map((b) => b.items.length)
  const imperative = VERBS.has(title.split(/\s+/)[0]?.toLowerCase() ?? '')
  if (steps.some((n) => n > 2) || (imperative && steps.some((n) => n >= 2))) return 'how-to'
  if (h2.some((t) => /limits|reference|parameters|codes|settings|values|quotas/i.test(t)) && !headings.some((h) => /^how .* works/i.test(h.text))) return 'reference'
  return 'explainer'
}
