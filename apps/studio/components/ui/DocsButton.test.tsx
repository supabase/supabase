import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, expect, test, vi } from 'vitest'

import { DocsButton } from './DocsButton'
import { DOCS_URL } from '@/lib/constants'
import { customRender } from '@/tests/lib/custom-render'

const { track } = vi.hoisted(() => ({ track: vi.fn() }))

vi.mock('@/lib/telemetry/track', () => ({ useTrack: () => track }))

beforeEach(() => {
  track.mockClear()
})

test('clicking tracks once with the docs path and never the topic', async () => {
  const user = userEvent.setup()
  customRender(
    <DocsButton href={`${DOCS_URL}/guides/auth?queryGroups=flow#redirect-urls`} topic="Auth" />
  )

  await user.click(screen.getByRole('link', { name: /auth documentation/i }))

  expect(track).toHaveBeenCalledTimes(1)
  expect(track).toHaveBeenCalledWith('studio_docs_link_clicked', {
    docsPath: '/guides/auth#redirect-urls',
  })
})

test('clicking a link to the docs home tracks the root path', async () => {
  const user = userEvent.setup()
  customRender(<DocsButton href={DOCS_URL} />)

  await user.click(screen.getByRole('link', { name: 'Docs' }))

  expect(track).toHaveBeenCalledWith('studio_docs_link_clicked', { docsPath: '/' })
})

test('clicking a link outside the Supabase docs tracks nothing', async () => {
  const user = userEvent.setup()
  customRender(<DocsButton href="https://www.postgresql.org/docs/current/datatype-enum.html" />)

  await user.click(screen.getByRole('link', { name: 'Docs' }))

  expect(track).not.toHaveBeenCalled()
})

test('clicking does not bubble to a clickable parent', async () => {
  const user = userEvent.setup()
  const onParentClick = vi.fn()
  customRender(
    <div onClick={onParentClick}>
      <DocsButton href="https://supabase.com/docs/guides/auth" />
    </div>
  )

  await user.click(screen.getByRole('link', { name: 'Docs' }))

  expect(onParentClick).not.toHaveBeenCalled()
})

test('icon-only keeps the topic in the accessible name and still tracks clicks', async () => {
  const user = userEvent.setup()
  customRender(<DocsButton iconOnly href="https://supabase.com/docs/guides/auth" topic="Auth" />)

  const link = screen.getByRole('link', { name: 'Auth documentation (opens in new tab)' })
  expect(link).not.toHaveTextContent('Docs')

  await user.click(link)

  expect(track).toHaveBeenCalledWith('studio_docs_link_clicked', { docsPath: '/guides/auth' })
})
