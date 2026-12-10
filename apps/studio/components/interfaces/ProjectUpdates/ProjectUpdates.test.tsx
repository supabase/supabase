import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'

import { ProjectUpdates } from './ProjectUpdates'
import { customRender } from '@/tests/lib/custom-render'

describe('ProjectUpdates', () => {
  it('starts an immediate update only after confirming', async () => {
    const user = userEvent.setup()
    customRender(<ProjectUpdates projectRef="preview-apply" />)

    const trigger = screen.getByRole('button', { name: 'Apply now' })
    await user.click(trigger)
    const firstDialog = await screen.findByRole('alertdialog', { name: 'Apply update now' })
    await user.click(within(firstDialog).getByRole('button', { name: 'Cancel' }))
    expect(screen.getByText('Scheduled', { exact: true })).toBeVisible()
    await waitFor(() => expect(trigger).toHaveFocus())

    await user.click(trigger)
    const dialog = await screen.findByRole('alertdialog', { name: 'Apply update now' })
    await user.click(within(dialog).getByRole('button', { name: 'Apply now' }))
    expect(screen.getByText('In progress', { exact: true })).toBeVisible()
  })

  it('opens history details from the row and keeps the timestamp separate', async () => {
    const user = userEvent.setup()
    customRender(<ProjectUpdates projectRef="preview-history" />)

    const row = screen.getByRole('row', { name: /Operating system security patches/ })
    const timestamp = within(row).getByText('Nov 8, 06:13')
    await user.click(timestamp)
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()

    row.focus()
    await user.keyboard(' ')
    const dialog = await screen.findByRole('dialog', { name: 'Operating system security patches' })
    expect(within(dialog).getByText('41 seconds')).toBeVisible()
    expect(within(dialog).getByText('Nov 8, 2026 at 06:23 UTC')).toBeVisible()
    expect(within(dialog).getByText('Installed operating system security patches.')).toBeVisible()
    expect(within(dialog).getByText('Nov 8, 2026 at 06:00 to 06:30 UTC')).toBeVisible()
    expect(within(dialog).getByText('Completed')).toBeVisible()

    await user.keyboard('{Escape}')
    await waitFor(() => expect(row).toHaveFocus())

    await user.click(within(row).getByText('Operating system security patches'))
    expect(
      await screen.findByRole('dialog', { name: 'Operating system security patches' })
    ).toBeVisible()
  })

  it('keeps the announced update when saving the weekly schedule and moves it only on defer', async () => {
    const user = userEvent.setup()
    customRender(<ProjectUpdates projectRef="preview-b" />)

    await user.click(screen.getByRole('button', { name: 'Change schedule' }))
    await user.click(screen.getByRole('combobox', { name: 'Day of week' }))
    await user.click(within(screen.getByRole('listbox')).getByRole('option', { name: 'Tuesday' }))
    await user.click(screen.getByRole('button', { name: 'Save schedule' }))

    expect(screen.getByText('Tuesday at 06:00 UTC')).toBeVisible()
    expect(screen.getByText('Nov 15, 2026 at 06:20 UTC')).toBeVisible()

    await user.click(screen.getByRole('button', { name: 'Defer update' }))
    const dialog = await screen.findByRole('alertdialog', { name: 'Defer update' })
    await user.click(within(dialog).getByRole('button', { name: 'Defer update' }))

    expect(screen.getByText('Nov 17, 2026 at 06:00 UTC')).toBeVisible()
    expect(screen.getByText('Tuesday at 06:00 UTC')).toBeVisible()
  })
})
