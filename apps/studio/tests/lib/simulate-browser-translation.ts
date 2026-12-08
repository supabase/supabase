const SKIPPED_PARENTS = new Set(['FONT', 'SCRIPT', 'STYLE', 'TEXTAREA', 'NOSCRIPT'])

function translateTextNode(node: Text) {
  const parent = node.parentNode
  if (!parent || !node.nodeValue?.trim()) return
  if (parent.nodeType === Node.ELEMENT_NODE && SKIPPED_PARENTS.has((parent as Element).tagName)) {
    return
  }

  const outer = document.createElement('font')
  const inner = document.createElement('font')
  inner.textContent = node.nodeValue
  outer.appendChild(inner)
  parent.replaceChild(outer, node)
}

function translateTree(root: Node) {
  if (root.nodeType === Node.TEXT_NODE) {
    translateTextNode(root as Text)
    return
  }
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
  const textNodes: Text[] = []
  while (walker.nextNode()) textNodes.push(walker.currentNode as Text)
  textNodes.forEach(translateTextNode)
}

/**
 * Mimics how browser page translation (e.g. Chrome's built-in Google Translate) rewrites the DOM:
 * every non-empty text node is swapped for `<font><font>text</font></font>`, both on the initial
 * pass and whenever new text is added. React keeps a reference to the original text node, so any
 * later `removeChild` / `insertBefore` that targets it throws a `NotFoundError`
 * (facebook/react#11538). Returns a function that stops the simulation.
 */
export function simulateBrowserTranslation(root: Node = document.body) {
  translateTree(root)
  const observer = new MutationObserver((records) => {
    records.forEach((record) => record.addedNodes.forEach((node) => translateTree(node)))
  })
  observer.observe(root, { childList: true, subtree: true })
  return () => observer.disconnect()
}
