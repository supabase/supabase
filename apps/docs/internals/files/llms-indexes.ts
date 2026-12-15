import { withDocsBasePath } from '../internal-links'
import type { SitemapPage } from './sitemap-pages'

export type IndexedPage = Pick<SitemapPage, 'link' | 'title' | 'version' | 'parentTitle'>

export interface LlmsIndex {
  /** Path of the index under /docs/llms, without `.txt`, such as `guides/auth`. */
  path: string
  title: string
  content: string
}

export interface LlmsIndexOptions {
  /** Origin to prefix links with, such as `https://supabase.com`. Empty keeps links root-relative. */
  baseUrl: string
  areaTitles: Record<string, string>
  /** Guide slugs, relative to `guides/`, that have a markdown version. */
  markdownGuides: Set<string>
}

function sectionOf(page: IndexedPage) {
  return page.link.split('/').slice(0, 2).join('/')
}

function areaOf(page: IndexedPage) {
  const section = sectionOf(page)
  return page.version ? `${section}/${page.version}` : section
}

function pageUrl(page: IndexedPage, { baseUrl, markdownGuides }: LlmsIndexOptions) {
  const url = `${baseUrl}${withDocsBasePath(`/${page.link}`)}`
  const guideSlug = page.link.replace(/^guides\//, '')
  return markdownGuides.has(guideSlug) ? `${url}.md` : url
}

function buildIndex(path: string, pages: Array<IndexedPage>, options: LlmsIndexOptions): LlmsIndex {
  const section = sectionOf(pages[0])
  const version = pages[0].version
  const isGuide = section.startsWith('guides/')
  const slug = section.split('/')[1]
  const label = (
    options.areaTitles[section] ??
    pages.find((page) => page.link === section)?.title ??
    `${slug[0].toUpperCase()}${slug.slice(1)}`
  ).replace(/^Supabase /, '')
  const title = isGuide
    ? `Supabase ${label} guides`
    : `Supabase ${label} reference${version ? ` ${version}` : ''}`
  const summary = isGuide ? `Every page in the ${title}.` : `Every section of the ${title}.`

  const content = [
    `# ${title}`,
    '',
    `> ${summary}`,
    '',
    '## Pages',
    '',
    ...pages.map((page) => {
      const text = page.parentTitle ? `${page.parentTitle}: ${page.title}` : page.title
      return `- [${text}](${pageUrl(page, options)})`
    }),
    '',
  ].join('\n')

  return { path, title, content }
}

/** One index per docs area, each listing every page in that area. */
export function buildLlmsIndexes(
  pages: Array<IndexedPage>,
  options: LlmsIndexOptions
): Array<LlmsIndex> {
  const areas = new Map<string, Array<IndexedPage>>()
  for (const page of pages) {
    const path = areaOf(page)
    areas.set(path, [...(areas.get(path) ?? []), page])
  }

  return Array.from(areas, ([path, areaPages]) => buildIndex(path, areaPages, options))
}

export interface ReferenceFile {
  title: string
  url: string
}

/**
 * The docs root index, served at /docs/markdown/sitemap.md and embedded in the site-wide
 * /llms.txt. Links one index per area, so it stays small however many pages the docs have.
 */
export function buildDocsIndex(
  indexes: Array<LlmsIndex>,
  referenceFiles: Array<ReferenceFile>,
  baseUrl: string
): string {
  const withoutHeading = indexes.filter(
    (index) => !index.path.startsWith('guides/') && !index.path.startsWith('reference/')
  )
  if (withoutHeading.length > 0) {
    throw new Error(
      `No docs index heading for indexes: ${withoutHeading.map((index) => index.path).join(', ')}`
    )
  }

  // AFDocs walks .txt links one level down as nested indexes, so these must stay .txt.
  const indexLinks = (prefix: string) =>
    indexes
      .filter((index) => index.path.startsWith(prefix))
      .sort((a, b) => (a.path < b.path ? -1 : a.path > b.path ? 1 : 0))
      .map(
        (index) => `- [${index.title}](${baseUrl}${withDocsBasePath(`/llms/${index.path}.txt`)})`
      )

  return [
    '# Supabase Documentation',
    '',
    '> Supabase is a Postgres development platform. Each index below lists every page in one area of the docs: a guide section, an SDK, the CLI, or the Management API.',
    '',
    'For the complete documentation in a single file, see [Full Documentation](https://supabase.com/llms-full.txt).',
    '',
    '## Guides',
    '',
    ...indexLinks('guides/'),
    '',
    '## Reference',
    '',
    ...indexLinks('reference/'),
    '',
    '## Reference markdown',
    '',
    'Each file holds one whole reference as markdown.',
    '',
    ...referenceFiles.map((file) => `- [${file.title}](${file.url})`),
    '',
  ].join('\n')
}
