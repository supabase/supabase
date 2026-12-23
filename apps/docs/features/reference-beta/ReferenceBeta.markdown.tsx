import { MDXRemoteBase } from '~/features/docs/MdxBase'
import { components } from '~/features/docs/MdxBase.shared'
import type { Root, Text } from 'mdast'
import { Admonition } from 'ui-patterns/Admonition'
import { visit } from 'unist-util-visit'

// docs prose shows each line break. library text wraps its lines by hand
const remarkJoinLines = () => (tree: Root) => {
  visit(tree, 'text', (node: Text) => {
    node.value = node.value.replaceAll('\n', ' ')
  })
}

/**
 * Markdown from a library's definition files (descriptions, notes). Rendered
 * with the same components as guides, so code blocks and links look the same,
 * but parsed as plain Markdown: libraries don't write MDX, and a stray `{` or
 * `<` in their text must not break the page. Plain Markdown has no admonition,
 * so libraries write a callout as a blockquote.
 */
export const ReferenceBetaMarkdown = ({ children }: { children: string }) => (
  <MDXRemoteBase
    source={children}
    components={{
      ...components,
      blockquote: ({ children }) => <Admonition className="my-8">{children}</Admonition>,
    }}
    options={{ mdxOptions: { format: 'md', remarkPlugins: [remarkJoinLines] } }}
    customPreprocess={(source) => source}
  />
)

/**
 * A library's `index.md`, which is authored in this repo and so can use the
 * same MDX components as guides (`Tabs`, `Admonition`, ...).
 */
export const ReferenceBetaMdx = ({ children }: { children: string }) => (
  <MDXRemoteBase source={children} />
)
