import 'server-only'

import { fromMarkdown } from 'mdast-util-from-markdown'
import { gfmFromMarkdown } from 'mdast-util-gfm'
import { mdxFromMarkdown } from 'mdast-util-mdx'
import { gfm } from 'micromark-extension-gfm'
import { mdxjs } from 'micromark-extension-mdxjs'
import { getHeadingAnchor, getHeadingTitle, type MdastNode } from './heading-anchor'

interface GuideTocItem {
  title: string
  url: string
  depth: number
}

// tab content depends on which tab is shown, so the browser adds those headings once it renders them
const forEachHeading = (node: MdastNode, onHeading: (heading: MdastNode) => void) => {
  if (node.type === 'heading') return onHeading(node)
  if (node.type.startsWith('mdxJsx') && node.name === 'TabPanel') return
  for (const child of node.children ?? []) forEachHeading(child, onHeading)
}

/**
 * The h2 and h3 headings of a guide with the anchors the page gives them, so the table of contents
 * can render on the server. It parses the MDX the way the page compiles it, because JSX blocks with
 * blank lines inside swallow the headings after them when read as plain markdown. Headings that only
 * exist after rendering, such as ones in tabs, are not found, and the browser reconciles those.
 * A page with MDX this parser rejects gets an empty list rather than an error.
 */
const getGuideToc = (content: string): GuideTocItem[] => {
  const toc: GuideTocItem[] = []

  let tree: ReturnType<typeof fromMarkdown>
  try {
    tree = fromMarkdown(content, 'utf-8', {
      extensions: [gfm(), mdxjs()],
      mdastExtensions: [gfmFromMarkdown(), mdxFromMarkdown()],
    })
  } catch {
    return toc
  }

  forEachHeading(tree as MdastNode, (heading) => {
    if (heading.depth !== 2 && heading.depth !== 3) return
    const id = getHeadingAnchor(heading)
    const title = getHeadingTitle(heading)
    if (id && title) toc.push({ title, url: `#${id}`, depth: heading.depth })
  })

  return toc
}

export { getGuideToc }
export type { GuideTocItem }
