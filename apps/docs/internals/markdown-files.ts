import { globby } from 'globby'

export const MARKDOWN_DIR = 'public/markdown'

// Aggregate files written next to the per-page markdown, never part of it themselves.
export const SITEMAP_FILE = 'sitemap.md'
export const FULL_FILE = 'full.md'
// Guide slugs that have a generated markdown page.
export const MANIFEST_FILE = 'manifest.json'

// Sorted paths, relative to MARKDOWN_DIR, of every generated page.
export async function listMarkdownFiles() {
  return (
    await globby(['**/*.md', `!${SITEMAP_FILE}`, `!${FULL_FILE}`], { cwd: MARKDOWN_DIR })
  ).sort()
}
