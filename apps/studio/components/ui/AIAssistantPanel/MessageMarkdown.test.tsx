import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, test } from 'vitest'

import { wrapPlaceholderUrls } from './Message.utils'
import { MessageMarkdown, OrderedList } from './MessageMarkdown'
import { customRender } from '@/tests/lib/custom-render'

describe('wrapPlaceholderUrls', () => {
  test('wraps a bare URL containing a placeholder in backticks', () => {
    expect(wrapPlaceholderUrls('https://<project-ref>.supabase.co/auth/v1/oauth/authorize')).toBe(
      '`https://<project-ref>.supabase.co/auth/v1/oauth/authorize`'
    )
  })

  test('leaves an already-wrapped URL unchanged', () => {
    const input = '`https://<project-ref>.supabase.co`'
    expect(wrapPlaceholderUrls(input)).toBe(input)
  })

  test('leaves URLs without placeholders unchanged', () => {
    expect(wrapPlaceholderUrls('https://supabase.com/dashboard')).toBe(
      'https://supabase.com/dashboard'
    )
  })

  test('wraps bare URL but preserves surrounding text', () => {
    expect(
      wrapPlaceholderUrls(
        'Authorization endpoint: https://<project-ref>.supabase.co/auth/v1/oauth/authorize'
      )
    ).toBe('Authorization endpoint: `https://<project-ref>.supabase.co/auth/v1/oauth/authorize`')
  })

  test('skips URLs inside markdown link destinations', () => {
    const input = '[OAuth docs](https://<project-ref>.supabase.co/auth/v1/oauth/authorize)'
    expect(wrapPlaceholderUrls(input)).toBe(input)
  })

  test('wraps placeholder URL used as markdown link text', () => {
    expect(
      wrapPlaceholderUrls('[https://<project-ref>.supabase.co](https://supabase.com/dashboard)')
    ).toBe('[`https://<project-ref>.supabase.co`](https://supabase.com/dashboard)')
  })

  test('wraps bare URL but skips linked URL when both appear in the same string', () => {
    expect(
      wrapPlaceholderUrls(
        'Use [link](https://<project-ref>.supabase.co) or https://<project-ref>.supabase.co/raw'
      )
    ).toBe(
      'Use [link](https://<project-ref>.supabase.co) or `https://<project-ref>.supabase.co/raw`'
    )
  })

  test('leaves placeholder URLs inside fenced code blocks unchanged', () => {
    const input = '```\nhttps://<project-ref>.supabase.co\n```'
    expect(wrapPlaceholderUrls(input)).toBe(input)
  })

  test('strips trailing prose punctuation before wrapping', () => {
    expect(wrapPlaceholderUrls('See https://<project-ref>.supabase.co/auth, then proceed.')).toBe(
      'See `https://<project-ref>.supabase.co/auth`, then proceed.'
    )
  })

  test('wraps URLs whose angle-bracket segment has no hyphen', () => {
    expect(wrapPlaceholderUrls('https://example.com/path?id=<ref>')).toBe(
      '`https://example.com/path?id=<ref>`'
    )
  })
})

describe('OrderedList', () => {
  test('sets counter-reset based on start prop for split lists', () => {
    const { container } = render(
      <OrderedList start={3}>
        <li>Third item</li>
      </OrderedList>
    )
    const ol = container.querySelector('ol')
    expect(ol).toBeInTheDocument()
    expect(ol).toHaveAttribute('start', '3')
    expect(ol).toHaveStyle({ counterReset: 'item 2' })
  })
})

describe('MessageMarkdown links and images', () => {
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

  test('renders images as text instead of loading them', async () => {
    const container = await renderMessage('![x](https://example.com/a.png)')

    expect(container.querySelector('img')).toBeNull()
    expect(screen.getByText('[Image: https://example.com/a.png]')).toBeInTheDocument()
  })

  test.each([
    ['Enter', '{Enter}'],
    ['Space', ' '],
  ])('requires confirmation before following links, opened with %s', async (_, key) => {
    await renderMessage('[docs](https://example.com/docs?q=1)')
    expect(document.querySelector('a[href*="example.com"]')).toBeNull()

    screen.getByRole('button', { name: 'docs' }).focus()
    await userEvent.keyboard(key)

    const dialog = await screen.findByRole('dialog', { name: 'Verify the link before navigating' })
    expect(within(dialog).getByText('https://example.com/docs?q=1')).toBeInTheDocument()
    const link = within(dialog).getByRole('link', { name: 'Head to link' })
    expect(link).toHaveAttribute('href', 'https://example.com/docs?q=1')
    expect(link).toHaveAttribute('target', '_blank')
    expect(link.getAttribute('rel')).toContain('noopener')
  })

  test('opens Supabase links directly without confirmation', async () => {
    await renderMessage('[guide](https://supabase.com/docs/guides/auth)')

    const link = screen.getByRole('link', { name: 'guide' })
    expect(link).toHaveAttribute('href', 'https://supabase.com/docs/guides/auth')
    expect(link).toHaveAttribute('target', '_blank')
    expect(link.getAttribute('rel')).toContain('noopener')

    await userEvent.click(link)
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  test('opens relative Studio links in-app without confirmation', async () => {
    await renderMessage('[editor](/project/default/editor)')

    expect(screen.queryByText(/\[blocked\]/)).toBeNull()
    const link = screen.getByRole('link', { name: 'editor' })
    expect(link).toHaveAttribute('href', '/project/default/editor')
    expect(link).not.toHaveAttribute('target')

    await userEvent.click(link)
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  test('opens absolute links to this Studio in-app', async () => {
    await renderMessage(`[editor](${window.location.origin}/project/default/editor?schema=public)`)

    const link = screen.getByRole('link', { name: 'editor' })
    expect(link).toHaveAttribute('href', '/project/default/editor?schema=public')
    expect(link).not.toHaveAttribute('target')
  })

  test('opens hosted dashboard links in a new tab from another deployment', async () => {
    await renderMessage('[new query](https://supabase.com/dashboard/project/_/sql/new)')

    const link = screen.getByRole('link', { name: 'new query' })
    expect(link).toHaveAttribute('href', 'https://supabase.com/dashboard/project/_/sql/new')
    expect(link).toHaveAttribute('target', '_blank')
    expect(link.getAttribute('rel')).toContain('noopener')

    await userEvent.click(link)
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  test.each([
    ['/logout', '/logout'],
    // Streamdown resolves a hash-only link against this Studio's base URL
    ['#h', '/#h'],
  ])('opens %s in-app as %s', async (source, href) => {
    await renderMessage(`[target](${source})`)

    const link = screen.getByRole('link', { name: 'target' })
    expect(link).toHaveAttribute('href', href)
    expect(link).not.toHaveAttribute('target')
  })

  test('keeps protocol-relative links on this Studio', async () => {
    await renderMessage('[path](//evil.example/x)')

    expect(document.querySelector('a[href*="evil.example"]')).toBeNull()
    const link = screen.getByRole('link', { name: 'path' })
    expect(link).toHaveAttribute('href', '/x')
  })

  test('requires confirmation for a Studio URL whose path would become protocol-relative', async () => {
    await renderMessage(`[path](${window.location.origin}//evil.example/x)`)
    expect(document.querySelector('a[href*="evil.example"]')).toBeNull()

    await userEvent.click(screen.getByRole('button', { name: 'path' }))

    const dialog = await screen.findByRole('dialog', { name: 'Verify the link before navigating' })
    expect(within(dialog).getByRole('link', { name: 'Head to link' })).toHaveAttribute(
      'href',
      `${window.location.origin}//evil.example/x`
    )
  })

  test('requires confirmation for look-alike Supabase hosts', async () => {
    await renderMessage('[docs](https://supabase.com.evil.example/x)')
    expect(screen.queryByRole('link', { name: 'docs' })).toBeNull()

    await userEvent.click(screen.getByText('docs'))

    const dialog = await screen.findByRole('dialog', { name: 'Verify the link before navigating' })
    expect(within(dialog).getByRole('link', { name: 'Head to link' })).toHaveAttribute(
      'href',
      'https://supabase.com.evil.example/x'
    )
  })
})
