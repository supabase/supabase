import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import mdxComponents from './mdxComponents'

const { p: Paragraph, img: MarkdownImage } = mdxComponents('blog')

// html cannot nest a figure in a p, so the server markup must not do it
describe('mdx paragraph with an image', () => {
  it('drops the p around a linked image', () => {
    const html = renderToStaticMarkup(
      <Paragraph>
        <a href="https://github.com/supabase">
          <MarkdownImage src="/images/a.png" alt="A" />
        </a>
      </Paragraph>
    )
    expect(html).not.toContain('<p')
    expect(html).toContain('<figure')
  })

  it('puts a line of text with an image in a div', () => {
    const html = renderToStaticMarkup(
      <Paragraph>
        <MarkdownImage src="/images/a.png" alt="A" /> by a user
      </Paragraph>
    )
    expect(html).toMatch(/^<div>/)
  })

  it('keeps a p for a line of text', () => {
    const html = renderToStaticMarkup(<Paragraph>text only</Paragraph>)
    expect(html).toBe('<p>text only</p>')
  })
})
