import type { Root } from 'mdast'

interface MdastNode {
  type: string
  children?: MdastNode[]
}

function escapeHtmlNodes(node: MdastNode) {
  if (node.type === 'html') {
    // `html` and `text` nodes share the same `{ value }` shape
    node.type = 'text'
    return
  }
  node.children?.forEach(escapeHtmlNodes)
}

/**
 * Streamdown always runs rehype-raw and offers no option to disable it, so raw
 * HTML in assistant messages would otherwise mount as real DOM. Turning `html`
 * nodes into `text` before remark-rehype renders them as literal text instead.
 */
export function remarkEscapeRawHtml() {
  return (tree: Root) => escapeHtmlNodes(tree)
}

const renderNothing = () => null

/** Fallback in case a future Streamdown version reorders its plugins. */
export const blockedHtmlComponents = {
  iframe: renderNothing,
  script: renderNothing,
  style: renderNothing,
  object: renderNothing,
  embed: renderNothing,
}
