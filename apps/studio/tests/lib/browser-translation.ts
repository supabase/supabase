const SKIPPED_PARENTS = new Set(['FONT', 'SCRIPT', 'STYLE', 'TEXTAREA'])

/**
 * Rewrites the DOM the way Chrome's page translation does: every visible text node is replaced
 * with `<font><font>text</font></font>`. React still holds the original (now detached) text
 * node, so an update that removes it or inserts before it throws `NotFoundError`, the same as in
 * a translated browser (facebook/react#11538).
 */
export function translatePage(root: Node = document.body) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
  const textNodes: Text[] = []
  while (walker.nextNode()) textNodes.push(walker.currentNode as Text)

  for (const textNode of textNodes) {
    const parent = textNode.parentNode
    if (parent === null || !textNode.nodeValue?.trim()) continue
    if (SKIPPED_PARENTS.has(parent.nodeName)) continue

    const outer = document.createElement('font')
    outer.style.verticalAlign = 'inherit'
    const inner = document.createElement('font')
    inner.style.verticalAlign = 'inherit'
    inner.textContent = textNode.nodeValue
    outer.appendChild(inner)
    parent.replaceChild(outer, textNode)
  }
}
