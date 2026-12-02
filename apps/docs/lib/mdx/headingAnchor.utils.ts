import type { Heading } from 'mdast'
import { toString } from 'mdast-util-to-string'
import { getAnchor } from 'ui/src/components/CustomHTMLElements/CustomHTMLElements.utils'

/**
 * Returns the anchor `Heading` renders for an MDX heading node, by passing
 * `getAnchor` the same shape of children it receives at runtime.
 */
export function headingAnchor(node: Heading) {
  const children = node.children.map((child) =>
    child.type === 'text' ? child.value : { props: { children: toString(child) } }
  )
  return getAnchor(children.length === 1 ? children[0] : children)
}
