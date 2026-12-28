import type { MarkdownHeading } from 'astro'
import type { TOCItemType } from 'ui-patterns/Toc/types'

/** The article's h2 and h3 headings as table of contents entries. */
export function tocFromHeadings(headings: MarkdownHeading[]): TOCItemType[] {
  return headings
    .filter((heading) => heading.depth === 2 || heading.depth === 3)
    .map((heading) => ({ title: heading.text, url: `#${heading.slug}`, depth: heading.depth }))
}
