import { fromDocsMarkdown, getAttributeValue } from '~/features/directives/utils.server'
import { filterContentListingItems, getContentListingById } from '~/lib/content-listings.utils'
import type { Heading } from 'mdast'
import { toString } from 'mdast-util-to-string'
import {
  getAnchor,
  removeAnchor,
} from 'ui/src/components/CustomHTMLElements/CustomHTMLElements.utils'
import type { TOCItemType } from 'ui-patterns/Toc/server/get-toc'
import { SKIP, visit } from 'unist-util-visit'

interface MdxTocItem extends TOCItemType {
  title: string
}

// the same id that the heading component gets from the children that mdx gives it
export const headingAnchor = (node: Heading): string | undefined => {
  const children = node.children.map((child) =>
    child.type === 'text' ? child.value : { props: { children: toString(child) } }
  )
  return getAnchor(children.length === 1 ? children[0] : children)
}

export const getMdxToc = (content: string): MdxTocItem[] => {
  const toc: MdxTocItem[] = []

  visit(fromDocsMarkdown(content), (node, _index, parent) => {
    // a closed tab panel stays in the page but is hidden, so the toc skips its headings
    if (
      node.type === 'mdxJsxFlowElement' &&
      node.name === 'TabPanel' &&
      parent?.type === 'mdxJsxFlowElement' &&
      parent.name === 'Tabs'
    ) {
      const openId =
        getAttributeValue(parent, 'activeId') ??
        getAttributeValue(parent, 'defaultActiveId') ??
        parent.children.flatMap((tab) =>
          tab.type === 'mdxJsxFlowElement' && tab.name === 'TabPanel'
            ? [getAttributeValue(tab, 'id')]
            : []
        )[0]
      return getAttributeValue(node, 'id') === openId ? undefined : SKIP
    }

    // a content listing renders its heading from data, so the toc reads the heading from the same data
    if (node.type === 'mdxJsxFlowElement' && node.name === 'ContentListings') {
      const group = getContentListingById(String(getAttributeValue(node, 'id')))
      const level = group?.headingLevel ?? 'h2'
      if (
        group?.heading &&
        group.type !== 'progression' &&
        level !== 'h4' &&
        filterContentListingItems(group.items).length > 0
      ) {
        toc.push({
          title: group.heading,
          url: `#${group.headingAnchor ?? getAnchor(group.heading)}`,
          depth: level === 'h2' ? 2 : 3,
        })
      }
      return
    }

    if (node.type !== 'heading' || (node.depth !== 2 && node.depth !== 3)) return
    // a component in a heading renders text that the source does not hold, so the dom scan adds that heading
    if (node.children.some((child) => child.type === 'mdxJsxTextElement')) return
    const anchor = headingAnchor(node)
    if (anchor) {
      toc.push({ title: removeAnchor(toString(node)), url: `#${anchor}`, depth: node.depth })
    }
  })

  return toc
}
