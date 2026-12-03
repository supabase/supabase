import { describe, expect, it } from 'vitest'

import { generateRss } from './rss'

const post = {
  date: '2025-07-18T15:00:00',
  title: 'Top 10 Launches of Launch Week 15',
  path: '/blog/launch-week-15-top-10',
  description: 'Highlights from Launch Week 15',
}

describe('generateRss', () => {
  it('uses UTC RFC 822 dates with an offset that matches the value', () => {
    const xml = generateRss([post])

    expect(xml).toContain('<lastBuildDate>Fri, 18 Jul 2025 00:00:00 +0000</lastBuildDate>')
    expect(xml).toContain('<pubDate>Fri, 18 Jul 2025 15:00:00 +0000</pubDate>')
  })
})
