import assert from 'node:assert/strict'
import test from 'node:test'

import { sitemapGuidePaths, splitByProduction } from './production-pages.ts'

test('reads guide paths from the sitemap, including tags the formatter wrapped', () => {
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>https://supabase.com/docs/guides/ai</loc>
  </url>
  <url>
    <loc
      >https://supabase.com/docs/guides/integrations/build-a-supabase-oauth-integration/oauth-scopes</loc
    >
  </url>
  <url>
    <loc>https://supabase.com/docs/guides/auth/</loc>
  </url>
  <url>
    <loc>https://supabase.com/docs/reference/javascript/select</loc>
  </url>
  <url>
    <loc>not a url</loc>
  </url>
</urlset>`

  assert.deepEqual(
    [...sitemapGuidePaths(xml)],
    [
      '/docs/guides/ai',
      '/docs/guides/integrations/build-a-supabase-oauth-integration/oauth-scopes',
      '/docs/guides/auth',
    ]
  )
})

test('skips a page that is on master but not yet on production', () => {
  const pages = Array.from({ length: 20 }, (_, index) => `/docs/guides/page-${index}`)
  const production = new Set(pages.slice(1))
  assert.deepEqual(splitByProduction(pages, production), {
    live: pages.slice(1),
    notOnProduction: ['/docs/guides/page-0'],
  })
})

test('fails when too many pages are missing for the sitemap to be complete', () => {
  const pages = Array.from({ length: 20 }, (_, index) => `/docs/guides/page-${index}`)
  const production = new Set(pages.slice(3))
  assert.throws(() => splitByProduction(pages, production), /3 of 20 guides are missing/)
})
