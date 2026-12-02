import { fromDocsMarkdown } from '~/features/directives/utils.server'
import { headingAnchor } from '~/lib/mdx/headingAnchor.utils'
import type { Heading, Root } from 'mdast'
import { visit } from 'unist-util-visit'

/**
 * Returns the heading anchors that appear in more than one of the sources, such
 * as headings every database advisor shares.
 */
export function repeatedHeadingAnchors(sources: string[]) {
  const counts = new Map<string, number>()
  for (const source of sources) {
    const anchors = new Set<string>()
    visit(fromDocsMarkdown(source), 'heading', (node: Heading) => {
      const anchor = headingAnchor(node)
      if (anchor) anchors.add(anchor)
    })
    anchors.forEach((anchor) => counts.set(anchor, (counts.get(anchor) ?? 0) + 1))
  }
  return new Set([...counts].filter(([, count]) => count > 1).map(([anchor]) => anchor))
}

/**
 * Prefixes the ids of headings in `repeated`, so content rendered several times
 * on one page doesn't repeat them. Other headings keep their usual anchor.
 */
export function remarkPrefixHeadingIds({
  prefix,
  repeated,
}: {
  prefix: string
  repeated: ReadonlySet<string>
}) {
  return (tree: Root) => {
    visit(tree, 'heading', (node: Heading) => {
      const anchor = headingAnchor(node)
      if (!anchor || !repeated.has(anchor)) return

      const hProperties = (node.data?.hProperties ?? {}) as Record<string, unknown>
      node.data = { ...node.data, hProperties: { ...hProperties, id: `${prefix}-${anchor}` } }
    })
  }
}
