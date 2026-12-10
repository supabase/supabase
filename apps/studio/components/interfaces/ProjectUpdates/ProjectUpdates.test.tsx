import { act, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'

import { useUpdatePreview } from './preview'
import { ProjectUpdates } from './ProjectUpdates'
import { customRender, customRenderHook } from '@/tests/lib/custom-render'

describe('ProjectUpdates', () => {
  it('collapses all expanded history rows together', async () => {
    const user = userEvent.setup()
    customRender(<ProjectUpdates projectRef="preview-collapse" />)

    expect(screen.queryByRole('button', { name: 'Collapse all rows' })).not.toBeInTheDocument()

    const firstRun = screen.getByRole('button', {
      name: 'Details for Operating system security patches',
    })
    const secondRun = screen.getByRole('button', { name: 'Details for Postgres minor update' })
    await user.click(firstRun)
    await user.click(secondRun)
    expect(firstRun).toHaveAttribute('aria-expanded', 'true')
    expect(secondRun).toHaveAttribute('aria-expanded', 'true')

    await user.click(screen.getByRole('button', { name: 'Collapse all rows' }))
    expect(firstRun).toHaveAttribute('aria-expanded', 'false')
    expect(secondRun).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByRole('button', { name: 'Collapse all rows' })).not.toBeInTheDocument()
  })

  it('restores a project’s prototype choices with a fresh cache', async () => {
    const ref = 'preview-persistence'
    const preview = customRenderHook(() => useUpdatePreview(ref))
    act(() => {
      preview.result.current.setScenario('deferred')
      preview.result.current.patch({ history: 'urgent', schedule: { day: 2, start: '14:00' } })
    })
    preview.unmount()

    const restored = customRender(<ProjectUpdates projectRef={ref} />)
    expect(await screen.findByText('Deferred', { exact: true })).toBeVisible()
    expect(screen.getByText('Emergency host replacement')).toBeVisible()
    expect(screen.queryByText('Postgres upgrade attempt')).not.toBeInTheDocument()
    expect(screen.getByRole('combobox', { name: 'Day of week' })).toHaveTextContent('Tuesday')
    expect(screen.getByRole('combobox', { name: 'Start time in UTC' })).toHaveTextContent(
      '14:00 UTC'
    )
    restored.unmount()

    customRender(<ProjectUpdates projectRef="preview-other-project" />)
    expect(screen.getByText('Scheduled', { exact: true })).toBeVisible()
    expect(screen.getAllByRole('cell', { name: 'Completed', exact: true }).length).toBeGreaterThan(
      1
    )
    const failedRun = await screen.findByRole('row', { name: /Postgres upgrade attempt/ })
    expect(within(failedRun).getByRole('cell', { name: 'Failed' })).toBeVisible()
  })

  it('shows the retry on the failed run and the next window when no update is scheduled', async () => {
    const user = userEvent.setup()
    const projectRef = 'preview-retry'

    function ScenarioControls() {
      const preview = useUpdatePreview(projectRef)
      return (
        <>
          <button type="button" tabIndex={0} onClick={() => preview.setScenario('retry')}>
            Simulate retry
          </button>
          <button type="button" tabIndex={0} onClick={() => preview.setScenario('empty')}>
            Clear upcoming update
          </button>
          <ProjectUpdates projectRef={projectRef} />
        </>
      )
    }

    customRender(<ScenarioControls />)
    await user.click(screen.getByRole('button', { name: 'Simulate retry' }))
    await user.click(
      screen.getByRole('button', { name: 'Details for Postgres and operating system updates' })
    )
    expect(screen.getByText(/connections recovered/)).toBeVisible()
    expect(screen.getByText('Next retry')).toBeVisible()
    expect(screen.getAllByText('Nov 22, 2026 at 06:00 UTC')).toHaveLength(2)

    await user.click(screen.getByRole('button', { name: 'Clear upcoming update' }))
    expect(screen.getByText(/Next weekly window.*06:00 to 06:30 UTC/)).toBeVisible()
  })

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
    expect(screen.getByText(/Expected duration is about 10 minutes/)).toBeVisible()
  })

  it('opens history details from the row and keeps the timestamp separate', async () => {
    const user = userEvent.setup()
    customRender(<ProjectUpdates projectRef="preview-history" />)

    const row = screen.getByRole('row', { name: /Operating system security patches/ })
    const timestamp = within(row).getByText('Nov 8, 06:13')
    const toggle = within(row).getByRole('button', { name: /Details for/ })
    await user.click(timestamp)
    expect(toggle).toHaveAttribute('aria-expanded', 'false')

    toggle.focus()
    await user.keyboard(' ')
    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByText('41 seconds')).toBeVisible()
    const ended = screen.getByText('Nov 8, 2026 at 06:23 UTC')
    expect(ended).toBeVisible()
    await user.click(ended)
    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByText('Installed operating system security patches.')).toBeVisible()
    expect(screen.getByText('Notes', { exact: true })).toBeVisible()
    expect(screen.getByText('Nov 8, 2026 at 06:00 to 06:30 UTC')).toBeVisible()

    await user.click(screen.getByText('Installed operating system security patches.'))
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    await user.click(toggle)
    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    await user.click(toggle)
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByText('41 seconds')).not.toBeInTheDocument()
    expect(
      screen.queryByText('Installed operating system security patches.')
    ).not.toBeInTheDocument()
  })

  it('keeps the announced update when saving the weekly schedule and moves it only on defer', async () => {
    const user = userEvent.setup()
    customRender(<ProjectUpdates projectRef="preview-b" />)

    const day = screen.getByRole('combobox', { name: 'Day of week' })
    const save = screen.getByRole('button', { name: 'Save changes' })
    expect(day).toHaveTextContent('Sunday')
    expect(save).toBeDisabled()
    await user.click(day)
    await user.click(within(screen.getByRole('listbox')).getByRole('option', { name: 'Monday' }))
    await user.click(screen.getByRole('button', { name: 'Cancel' }))
    expect(day).toHaveTextContent('Sunday')
    expect(save).toBeDisabled()

    await user.click(day)
    await user.click(within(screen.getByRole('listbox')).getByRole('option', { name: 'Tuesday' }))
    expect(save).toBeEnabled()
    await user.click(save)

    expect(day).toHaveTextContent('Tuesday')
    expect(save).toBeDisabled()
    expect(screen.getByText('Nov 15, 2026 at 06:20 UTC')).toBeVisible()

    await user.click(screen.getByRole('button', { name: 'Defer update' }))
    const dialog = await screen.findByRole('alertdialog', { name: 'Defer update' })
    await user.click(within(dialog).getByRole('button', { name: 'Defer update' }))

    expect(screen.getByText('Nov 17, 2026 at 06:00 UTC')).toBeVisible()
    expect(day).toHaveTextContent('Tuesday')
  })
})
