import type { Heading, Root } from 'mdast'
import { toString } from 'mdast-util-to-string'
import { getAnchor } from 'ui'
import { visit } from 'unist-util-visit'

/**
 * Prefixes heading ids, so content rendered several times on one page, such as
 * one tab per database advisor, doesn't repeat them.
 */
export function remarkPrefixHeadingIds({ prefix }: { prefix: string }) {
  return (tree: Root) => {
    visit(tree, 'heading', (node: Heading) => {
      // Same shape as the MDX children `Heading` receives, so the slug matches its default anchor
      const children = node.children.map((child) =>
        child.type === 'text' ? child.value : { props: { children: toString(child) } }
      )
      const anchor = getAnchor(children.length === 1 ? children[0] : children)
      if (!anchor) return

      const hProperties = (node.data?.hProperties ?? {}) as Record<string, unknown>
      node.data = { ...node.data, hProperties: { ...hProperties, id: `${prefix}-${anchor}` } }
    })
  }
}
