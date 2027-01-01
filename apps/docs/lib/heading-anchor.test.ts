import { fromDocsMarkdown } from '~/features/directives/utils.server'
import type { Heading } from 'mdast'
import { describe, expect, it } from 'vitest'

import { getHeadingAnchor, getHeadingTitle } from './heading-anchor'

const parse = (markdown: string) => fromDocsMarkdown(markdown).children[0] as Heading

describe('heading anchors', () => {
  it('reads a string literal expression as the text the page renders', () => {
    expect(getHeadingAnchor(parse("## Use {'CLI'}"))).toBe('use-cli')
    expect(getHeadingAnchor(parse('## Use {"CLI"}'))).toBe('use-cli')
    expect(getHeadingTitle(parse("## Use {'CLI'}"))).toBe('Use CLI')
  })

  it('ignores an expression it cannot read without running the page', () => {
    expect(getHeadingAnchor(parse('## Use {name}'))).toBe('use-')
    expect(getHeadingAnchor(parse('## Use {`a${b}`}'))).toBe('use-')
  })

  it('uses a custom anchor and keeps it out of the title', () => {
    const heading = parse('## Rate limits [#limits]')
    expect(getHeadingAnchor(heading)).toBe('limits')
    expect(getHeadingTitle(heading)).toBe('Rate limits')
  })
})
