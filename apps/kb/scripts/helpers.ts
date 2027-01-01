import { visit } from 'unist-util-visit'

import type { MarkdownTree } from './generate-markdown.ts'

/**
 * Drops the custom anchor from headings like `## My heading [#my-anchor]`. The
 * anchor only matters to the rendered page; left in, it leaks into the exported
 * markdown and from there into search embeddings.
 */
export function stripHeadingCustomIds(tree: MarkdownTree) {
  visit(tree, 'heading', (node) => {
    const last = node.children.at(-1)
    if (last?.type !== 'text') return
    const text = last.value.trimEnd()
    const anchorStart = text.lastIndexOf('[#')
    if (anchorStart === -1 || !text.endsWith(']')) return
    last.value = text.slice(0, anchorStart).trimEnd()
  })
}

/**
 * Prefixes every root-relative link with the given absolute base URL — the AST
 * equivalent of apps/docs' `addBaseUrlPrefix()`.
 *
 * A root-relative link in KB content is relative to the site root, as on the
 * rendered page: `/docs/guides/api` is the docs page, `/kb/guides/foo` is a KB
 * guide. Do not add the KB base path, or links to the docs and the dashboard
 * become `/kb/docs/...` and `/kb/dashboard/...`, which do not exist.
 */
export function addBaseUrlPrefix(tree: MarkdownTree, baseUrl: string) {
  visit(tree, 'link', (node) => {
    if (!node.url.startsWith('/') || node.url.startsWith('//')) return
    node.url = `${baseUrl}${node.url}`
  })
}
