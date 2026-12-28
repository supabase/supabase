import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { LOCAL_STORAGE_KEYS } from 'common'
import { beforeEach, describe, expect, it } from 'vitest'

import { BannerStackProvider } from '../BannerStackProvider'
import { BannerTermsDpaUpdate } from './BannerTermsDpaUpdate'

const renderNotice = () =>
  render(
    <QueryClientProvider
      client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
    >
      <BannerStackProvider>
        <BannerTermsDpaUpdate />
      </BannerStackProvider>
    </QueryClientProvider>
  )

describe('BannerTermsDpaUpdate', () => {
  beforeEach(() => localStorage.clear())

  it('reveals the legal text and summary of changes only after Learn more', async () => {
    const user = userEvent.setup()
    renderNotice()
    expect(screen.queryByText('What’s new in our ToS')).not.toBeInTheDocument()
    expect(screen.queryByText(/Version 5 - December 7, 2026/)).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Learn more' }))
    expect(screen.getByText(/Version 5 - December 7, 2026/)).toBeInTheDocument()
    expect(screen.getByRole('dialog')).toHaveAccessibleDescription(
      expect.stringContaining('January 1, 2027')
    )
    expect(screen.queryByText('Turso is covered.')).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'What’s new in our ToS' }))
    expect(screen.getByText('Turso is covered.')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'What’s new in our DPA' }))
    expect(screen.getByText('Clear deletion timelines.')).toBeInTheDocument()
    expect(localStorage.getItem(LOCAL_STORAGE_KEYS.TERMS_DPA_UPDATE_2026_12)).toBeNull()
    await user.click(screen.getByRole('button', { name: 'Got it' }))
    await waitFor(() =>
      expect(localStorage.getItem(LOCAL_STORAGE_KEYS.TERMS_DPA_UPDATE_2026_12)).toBe('true')
    )
  })

  it('remembers dismissal from the compact notice', async () => {
    const user = userEvent.setup()
    renderNotice()
    await user.click(screen.getByRole('button', { name: 'Close banner' }))
    await waitFor(() =>
      expect(localStorage.getItem(LOCAL_STORAGE_KEYS.TERMS_DPA_UPDATE_2026_12)).toBe('true')
    )
  })

  it('does not acknowledge the notice when the dialog is closed', async () => {
    const user = userEvent.setup()
    renderNotice()
    await user.click(screen.getByRole('button', { name: 'Learn more' }))
    await user.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(localStorage.getItem(LOCAL_STORAGE_KEYS.TERMS_DPA_UPDATE_2026_12)).toBeNull()
  })
})
