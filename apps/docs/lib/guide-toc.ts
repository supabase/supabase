import 'server-only'

import { fromMarkdown } from 'mdast-util-from-markdown'
import { gfmFromMarkdown } from 'mdast-util-gfm'
import { mdxFromMarkdown } from 'mdast-util-mdx'
import { gfm } from 'micromark-extension-gfm'
import { mdxjs } from 'micromark-extension-mdxjs'
import { getAnchor, removeAnchor } from 'ui'

interface GuideTocItem {
  title: string
  url: string
  depth: number
}

interface MdastNode {
  type: string
  name?: string | null
  depth?: number
  value?: string
  children?: MdastNode[]
}

// expressions and imports have no text of their own in the rendered heading
const isCode = (node: MdastNode) => node.type.includes('Expression') || node.type === 'mdxjsEsm'

const flattenText = (node: MdastNode): string =>
  isCode(node)
    ? ''
    : typeof node.value === 'string'
      ? node.value
      : (node.children ?? []).map(flattenText).join('')

// shaped like the children MDX hands to the Heading component: plain text stays a string and any
// other inline node is an element, so `getAnchor` and `removeAnchor` give the ids the page renders
const toHeadingChildren = (heading: MdastNode): unknown => {
  const pieces = (heading.children ?? []).map((child) =>
    child.type === 'text' ? (child.value ?? '') : { props: { children: flattenText(child) } }
  )
  return pieces.length === 1 ? pieces[0] : pieces
}

const toText = (node: unknown): string =>
  typeof node === 'string'
    ? node
    : Array.isArray(node)
      ? node.map(toText).join('')
      : String((node as { props?: { children?: string } } | undefined)?.props?.children ?? '')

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
    const children = toHeadingChildren(heading)
    const id = getAnchor(children)
    const title = toText(removeAnchor(children)).trim()
    if (id && title) toc.push({ title, url: `#${id}`, depth: heading.depth })
  })

  return toc
}

export { getGuideToc }
export type { GuideTocItem }
