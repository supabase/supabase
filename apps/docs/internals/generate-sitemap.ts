/*
 * kudos to leerob from vercel
 * https://leerob.io/blog/nextjs-sitemap-robots
 */

import { createClient } from '@supabase/supabase-js'
import fs from 'fs'
import { format } from 'oxfmt'
import { fetchGuidePageDates } from '~/lib/last-changed.utils'
import { type Database } from '~/lib/supabase'

import { getSitemapPages } from './files/sitemap-pages'

const LOOKUP_TIMEOUT_MS = 30_000

/**
 * Loads each guide's last content change from the `last_changed` table, the
 * same source as the "Last updated" date on guide pages. Returns an empty map
 * when credentials are missing or the read fails, so the sitemap still builds
 * (without `<lastmod>`) in local and preview environments.
 */
async function loadGuideDates(): Promise<Map<string, string>> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SECRET_KEY

  if (!url || !key) {
    console.warn('Supabase credentials not set, so the sitemap omits last-modified dates')
    return new Map()
  }

  try {
    return await fetchGuidePageDates(
      createClient<Database>(url, key),
      AbortSignal.timeout(LOOKUP_TIMEOUT_MS)
    )
  } catch (error) {
    console.warn('Failed to load last-modified dates, so the sitemap omits them:', error)
    return new Map()
  }
}

async function generate() {
  const [pages, guideDates] = await Promise.all([getSitemapPages(), loadGuideDates()])
  const allPages = pages.map((page) => {
    const lastUpdated = guideDates.get(`/content/${page.link}.mdx`)
    return { ...page, lastmod: lastUpdated ? new Date(lastUpdated).toISOString() : undefined }
  })

  const sitemap = `
    <?xml version="1.0" encoding="UTF-8"?>
    <urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
        ${allPages
          .map(({ link, priority, lastmod }) => {
            const finalPriority = priority ?? 0.8
            return `
              <url>
                  <loc>${`https://supabase.com/docs/${link}`}</loc>${lastmod ? `\n<lastmod>${lastmod}</lastmod>` : ''}
                  <changefreq>weekly</changefreq>
                  <priority>${finalPriority}</priority>
              </url>
            `
          })
          .join('')}
    </urlset>
    `

  const { code: formatted, errors } = await format('sitemap.html', sitemap, {
    tabWidth: 2,
    printWidth: 100,
    endOfLine: 'lf',
  })
  if (errors.length > 0) {
    throw new Error(`Failed to format docs sitemap: ${errors.map((e) => e.message).join('; ')}`)
  }

  const sitemapFilePath = `public/sitemap.xml`
  const datedCount = allPages.filter((page) => page.lastmod).length
  console.log(
    `Total of ${allPages.length} pages in sitemap (${datedCount} with last-modified dates), located at /apps/docs/${sitemapFilePath}`
  )

  fs.writeFileSync(sitemapFilePath, formatted)
}

generate()
