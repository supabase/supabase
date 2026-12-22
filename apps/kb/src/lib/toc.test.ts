import { describe, expect, it } from 'vitest'

import { tocFromHeadings } from './toc'

describe('tocFromHeadings', () => {
  it('keeps h2 and h3 headings as anchor links', () => {
    const toc = tocFromHeadings([
      { depth: 1, slug: 'title', text: 'Title' },
      { depth: 2, slug: 'why-it-happens', text: 'Why it happens' },
      { depth: 3, slug: 'check-the-logs', text: 'Check the logs' },
      { depth: 4, slug: 'details', text: 'Details' },
    ])

    expect(toc).toEqual([
      { title: 'Why it happens', url: '#why-it-happens', depth: 2 },
      { title: 'Check the logs', url: '#check-the-logs', depth: 3 },
    ])
  })

  it('returns no entries for an article without headings', () => {
    expect(tocFromHeadings([])).toEqual([])
  })
})
