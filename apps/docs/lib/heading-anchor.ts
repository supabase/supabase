import {
  getAnchor,
  removeAnchor,
} from 'ui/src/components/CustomHTMLElements/CustomHTMLElements.utils'

export interface MdastNode {
  type: string
  name?: string | null
  depth?: number
  value?: string
  children?: MdastNode[]
}

// a string literal is the only expression whose text is known without running the page
const STRING_LITERAL = /^\s*(?:'([^'\\]*)'|"([^"\\]*)"|`([^`\\$]*)`)\s*$/

const isCode = (node: MdastNode) => node.type.includes('Expression') || node.type === 'mdxjsEsm'

const flattenText = (node: MdastNode): string => {
  if (isCode(node)) {
    const literal = node.type.includes('Expression') ? STRING_LITERAL.exec(node.value ?? '') : null
    return literal ? (literal[1] ?? literal[2] ?? literal[3]) : ''
  }
  return typeof node.value === 'string'
    ? node.value
    : (node.children ?? []).map(flattenText).join('')
}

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

/** The id the page renders on a heading, so links to it and its table of contents entry agree. */
export const getHeadingAnchor = (heading: MdastNode) => getAnchor(toHeadingChildren(heading))

/** The heading text as rendered, without a custom `[#id]` anchor. */
export const getHeadingTitle = (heading: MdastNode) =>
  toText(removeAnchor(toHeadingChildren(heading))).trim()
