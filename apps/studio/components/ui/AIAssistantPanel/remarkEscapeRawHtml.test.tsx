import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, test } from 'vitest'

import { MessageMarkdown } from './MessageMarkdown'
import { customRender } from '@/tests/lib/custom-render'

// Streamdown's own table and code block controls render lucide icons
const RAW_ELEMENT_SELECTOR =
  'iframe, script, style, object, embed, img, svg:not(.lucide), details, summary'
const STRONG_SELECTOR = '[data-streamdown="strong"]'

async function renderMessage(source: string) {
  const { container } = customRender(
    <MessageMarkdown id="message-1" isLoading={false} readOnly>
      {source}
    </MessageMarkdown>
  )
  // Streamdown is lazy-loaded behind Suspense with a null fallback
  await waitFor(() => expect(container).not.toBeEmptyDOMElement())
  return container
}

function expectNoRawHtml(container: HTMLElement) {
  expect(container.querySelector(RAW_ELEMENT_SELECTOR)).toBeNull()
  expect(container.querySelector('a[href^="javascript:" i]')).toBeNull()

  const eventHandlerAttributes = Array.from(container.querySelectorAll('*')).flatMap((element) =>
    Array.from(element.attributes)
      .map((attribute) => attribute.name)
      .filter((name) => name.toLowerCase().startsWith('on'))
  )
  expect(eventHandlerAttributes).toEqual([])
}

describe('MessageMarkdown raw HTML handling', () => {
  test('renders a block-level iframe as literal text', async () => {
    const container = await renderMessage('<iframe srcdoc="<script>alert(1)</script>"></iframe>')

    expectNoRawHtml(container)
    expect(container).toHaveTextContent('<iframe srcdoc="<script>alert(1)</script>"></iframe>')
  })

  test('renders an inline iframe inside a paragraph as literal text', async () => {
    const container = await renderMessage(
      "**Message:** GET | 401 | Mozilla/5.0 <iframe srcdoc='<script>x</script>'></iframe>"
    )

    expectNoRawHtml(container)
    expect(container.querySelector(STRONG_SELECTOR)).toHaveTextContent('Message:')
    expect(container).toHaveTextContent("<iframe srcdoc='<script>x</script>'></iframe>")
  })

  test.each([
    ['img with event handler', '<img src=x onerror=alert(1)>'],
    ['javascript: anchor', '<a href="javascript:alert(1)">x</a>'],
    ['svg with event handler', '<svg onload=alert(1)>'],
    ['details', '<details><summary>s</summary>b</details>'],
    ['style', '<style>*{display:none}</style>'],
    ['list item', '- item <svg onload=alert(1)>\n- <details><summary>s</summary>b</details>'],
    ['blockquote', '> <img src=x onerror=alert(1)>\n>\n> <details open>b</details>'],
    [
      'table cell',
      '| a | b |\n| - | - |\n| <img src=x onerror=alert(1)> | <svg onload=alert(1)> |',
    ],
    ['link text', '[<img src=x onerror=alert(1)>](https://example.com)'],
    ['tag split across lines', '<iframe srcdoc="\nx"></iframe>'],
    ['unclosed tag', 'text <iframe srcdoc="\nx">'],
    ['comment', 'before <!-- x --> after\n\n<!-- block -->'],
  ])('renders %s as inert text', async (_, source) => {
    const container = await renderMessage(source)

    expectNoRawHtml(container)
    expect(container.textContent).toContain('<')
  })

  test('still renders regular Markdown', async () => {
    const container = await renderMessage(
      [
        '**bold** and `<iframe>`',
        '',
        '| a | b |',
        '| - | - |',
        '| 1 | 2 |',
        '',
        '```js',
        'const answer = 42',
        '```',
        '',
        '[a link](https://example.com/docs)',
      ].join('\n')
    )

    expect(container.querySelector(STRONG_SELECTOR)).toHaveTextContent('bold')
    expect(container.querySelector('table')).toBeInTheDocument()
    expect(container).toHaveTextContent('const answer = 42')
    expect(screen.getByText('<iframe>').tagName).toBe('CODE')
    expectNoRawHtml(container)

    await userEvent.click(screen.getByText('a link'))
    expect(await screen.findByRole('link', { name: 'Head to link' })).toHaveAttribute(
      'href',
      'https://example.com/docs'
    )
  })
})
