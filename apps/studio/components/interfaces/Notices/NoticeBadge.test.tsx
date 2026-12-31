import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it } from 'vitest'

import { NoticeBadge, type Notice } from './NoticeBadge'
import { render } from '@/tests/helpers'

const NOTICE: Notice = {
  id: 'incident',
  variant: 'warning',
  title: 'Deploys are failing',
  description: 'A fix is in progress.',
  action: { label: 'View status', href: 'https://status.supabase.com' },
}

const Badge = ({ hasMaintenance = false }: { hasMaintenance?: boolean }) => {
  const [isDismissed, setIsDismissed] = useState(false)
  const maintenance: Notice = {
    ...NOTICE,
    id: 'maintenance',
    title: 'Maintenance tonight',
    onDismiss: () => setIsDismissed(true),
  }
  return (
    <>
      <input aria-label="Search" />
      <NoticeBadge
        notices={hasMaintenance && !isDismissed ? [NOTICE, maintenance] : [NOTICE]}
        label="System status"
      />
    </>
  )
}

const renderBadge = () => {
  render(<Badge />)
  return screen.getByRole('button', { name: /System status/ })
}

describe('NoticeBadge', () => {
  it('opens on hover, leaves the focus in the field in use, and closes when the pointer leaves', async () => {
    const trigger = renderBadge()
    const search = screen.getByRole('textbox', { name: 'Search' })
    await userEvent.click(search)

    await userEvent.hover(trigger)
    expect(await screen.findByText('A fix is in progress.')).toBeVisible()
    expect(search).toHaveFocus()

    await userEvent.unhover(trigger)
    await waitFor(() => expect(screen.queryByText('A fix is in progress.')).not.toBeInTheDocument())
    expect(search).toHaveFocus()
  })

  it('keeps the list open when a click follows the hover', async () => {
    const trigger = renderBadge()
    await userEvent.hover(trigger)
    await screen.findByText('A fix is in progress.')

    await userEvent.click(trigger)

    expect(screen.getByText('A fix is in progress.')).toBeVisible()
  })

  it('moves the focus into the list when Enter follows the hover', async () => {
    const trigger = renderBadge()
    await userEvent.hover(trigger)
    await screen.findByText('A fix is in progress.')
    trigger.focus()

    await userEvent.keyboard('{Enter}')
    expect(screen.getByRole('dialog', { name: 'Active notices' })).toHaveFocus()

    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(trigger).toHaveFocus())
  })

  it('opens with a tap and closes with the next one', async () => {
    const trigger = renderBadge()
    await userEvent.pointer({ target: trigger, keys: '[TouchA]' })
    expect(await screen.findByText('A fix is in progress.')).toBeVisible()

    await userEvent.pointer({ target: trigger, keys: '[TouchA]' })
    await waitFor(() => expect(screen.queryByText('A fix is in progress.')).not.toBeInTheDocument())
  })

  it('opens from the keyboard and gives the focus back on Escape', async () => {
    const trigger = renderBadge()
    trigger.focus()

    await userEvent.keyboard('{Enter}')
    expect(await screen.findByRole('dialog', { name: 'Active notices' })).toHaveFocus()

    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(trigger).toHaveFocus())
  })

  it('keeps the focus in the list when the notice with the focus is dismissed', async () => {
    render(<Badge hasMaintenance />)
    screen.getByRole('button', { name: /System status/ }).focus()
    await userEvent.keyboard('{Enter}')
    ;(await screen.findByRole('button', { name: 'Dismiss' })).focus()

    await userEvent.keyboard('{Enter}')

    await waitFor(() => expect(screen.queryByText('Maintenance tonight')).not.toBeInTheDocument())
    expect(screen.getByRole('dialog', { name: 'Active notices' })).toHaveFocus()
  })

  it('moves the focus beside the badge when the last notice is dismissed', async () => {
    const LastNotice = () => {
      const [isDismissed, setIsDismissed] = useState(false)
      const notice = { ...NOTICE, onDismiss: () => setIsDismissed(true) }
      return (
        <div>
          <a href="/project/ref">main</a>
          {isDismissed ? null : <NoticeBadge notices={[notice]} label="System status" />}
        </div>
      )
    }
    render(<LastNotice />)
    screen.getByRole('button', { name: /System status/ }).focus()
    await userEvent.keyboard('{Enter}')
    ;(await screen.findByRole('button', { name: 'Dismiss' })).focus()

    await userEvent.keyboard('{Enter}')

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(screen.getByRole('link', { name: 'main' })).toHaveFocus()
  })

  it('opens the status page in a new tab', async () => {
    await userEvent.hover(renderBadge())
    expect(await screen.findByRole('link', { name: 'View status' })).toHaveAttribute(
      'target',
      '_blank'
    )
  })

  it('leaves the focus in the field in use when a notice ends by itself', async () => {
    const { rerender } = render(<Badge hasMaintenance />)
    const search = screen.getByRole('textbox', { name: 'Search' })
    await userEvent.click(search)
    await userEvent.hover(screen.getByRole('button', { name: /System status/ }))
    await screen.findByText('Maintenance tonight')

    rerender(<Badge />)

    await waitFor(() => expect(screen.queryByText('Maintenance tonight')).not.toBeInTheDocument())
    expect(search).toHaveFocus()
  })
})
