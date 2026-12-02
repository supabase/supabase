import { fromDocsMarkdown } from '~/features/directives/utils.server'
import type { Heading } from 'mdast'
import { describe, expect, it } from 'vitest'

import { remarkPrefixHeadingIds, repeatedHeadingAnchors } from './remarkPrefixHeadingIds'

function headingIds(markdown: string, prefix: string, repeated: ReadonlySet<string>) {
  const tree = fromDocsMarkdown(markdown)
  remarkPrefixHeadingIds({ prefix, repeated })(tree)
  return tree.children
    .filter((node): node is Heading => node.type === 'heading')
    .map((node) => (node.data?.hProperties as { id?: string } | undefined)?.id)
}

describe('repeatedHeadingAnchors', () => {
  it('returns anchors that appear in more than one source', () => {
    const repeated = repeatedHeadingAnchors([
      '### Rationale\n\n### What is an index',
      '### Rationale\n\n### False positives',
      '### Rationale\n\n### False positives',
    ])

    expect([...repeated].sort()).toEqual(['false-positives', 'rationale'])
  })

  it('counts a heading repeated inside one source once', () => {
    expect(repeatedHeadingAnchors(['### Example\n\n### Example', '### Rationale'])).toEqual(
      new Set()
    )
  })
})

describe('remarkPrefixHeadingIds', () => {
  it('prefixes repeated headings and leaves unique headings alone', () => {
    const repeated = new Set(['rationale'])

    expect(headingIds('### Rationale\n\n### Why index foreign key columns', 'a', repeated)).toEqual(
      ['a-rationale', undefined]
    )
  })

  it('uses the slug Heading renders for inline code', () => {
    const repeated = new Set(['if-you-are-not-using-pggraphql--disable-it'])

    expect(headingIds('### If you are not using `pg_graphql`, disable it', 'b', repeated)).toEqual([
      'b-if-you-are-not-using-pggraphql--disable-it',
    ])
  })
})
