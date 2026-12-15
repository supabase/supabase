import { act, fireEvent, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, onTestFinished, vi } from 'vitest'

import { useUpdatePreview } from './preview'
import { ProjectUpdates } from './ProjectUpdates'
import { UpdateSchedule } from './UpdateSchedule'
import { customRender, customRenderHook } from '@/tests/lib/custom-render'

const scheduleView = () => within(screen.getByRole('region', { name: 'Update schedule' }))

describe('ProjectUpdates', () => {
  it.each(['free', 'read-only'] as const)(
    'shows the schedule without edit affordances for %s access',
    async (access) => {
      const { result } = customRenderHook(() => useUpdatePreview('locked-' + access))
      act(() => result.current.patch({ access }))
      await waitFor(() => expect(result.current.access).toBe(access))
      customRender(<UpdateSchedule preview={result.current} />)
      const diagram = screen.getByRole('img', { name: 'Weekly update window, 06:00 to 09:00 UTC' })
      expect(diagram).not.toHaveAttribute('tabindex')
      expect(screen.queryByRole('slider')).not.toBeInTheDocument()
      expect(screen.queryByText(/Your upcoming update/)).not.toBeInTheDocument()
      expect(screen.queryByRole('combobox')).not.toBeInTheDocument()
      expect(screen.queryByRole('button', { name: 'Next day' })).not.toBeInTheDocument()
      expect(screen.queryByRole('button', { name: 'Save' })).not.toBeInTheDocument()
      expect(screen.getByText('Sunday')).toBeVisible()
      if (access === 'free')
        expect(screen.queryByText('Weekly update window')).not.toBeInTheDocument()
      fireEvent.keyDown(diagram, { key: 'ArrowRight' })
      fireEvent.pointerDown(diagram, { button: 0 })
      expect(result.current.schedule.start).toBe('06:00')
      expect(screen.queryByText('Daily backup') !== null).toBe(access !== 'free')
    }
  )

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
    expect(scheduleView().getByRole('combobox', { name: 'Day of week' })).toHaveTextContent(
      'Tuesday'
    )
    expect(scheduleView().getByRole('combobox', { name: 'Start time in UTC' })).toHaveTextContent(
      '14:00 to 17:00 UTC'
    )
    restored.unmount()

    customRender(<ProjectUpdates projectRef="preview-other-project" />)
    expect(screen.getByText('Scheduled', { exact: true })).toBeVisible()
    expect(screen.getAllByRole('cell', { name: 'Completed' }).length).toBeGreaterThan(1)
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
    expect(screen.getByText(/at 06:00 to 09:00 UTC/)).toBeVisible()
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
    expect(screen.getByText('Started', { exact: true })).toBeVisible()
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

  it.each(['cutoff', 'race'] as const)(
    'saves the weekly window but keeps a locked pending update in %s mode',
    async (mode) => {
      vi.setSystemTime(new Date('2026-11-13T12:00:00Z'))
      onTestFinished(() => {
        vi.useRealTimers()
      })
      const user = userEvent.setup()
      function CutoffPreview() {
        const preview = useUpdatePreview(`preview-${mode}`)
        return (
          <>
            <button type="button" tabIndex={0} onClick={() => preview.setScheduleChangeMode(mode)}>
              Simulate cutoff
            </button>
            <ProjectUpdates projectRef={`preview-${mode}`} />
          </>
        )
      }
      customRender(<CutoffPreview />)
      await user.click(screen.getByRole('button', { name: 'Simulate cutoff' }))
      const pendingTime = mode === 'cutoff' ? '12:05' : '12:15'
      expect(screen.getAllByText(`Nov 13, 2026 at ${pendingTime} UTC`).length).toBeGreaterThan(0)
      expect(screen.queryByText(/The upcoming update is being prepared/) !== null).toBe(
        mode === 'cutoff'
      )
      await user.click(scheduleView().getByRole('button', { name: 'Next day' }))
      await user.click(scheduleView().getByRole('button', { name: 'Save' }))
      expect(scheduleView().getByRole('combobox', { name: 'Day of week' })).toHaveTextContent(
        'Monday'
      )
      expect(screen.getByText(/The upcoming update is being prepared/)).toBeVisible()
      expect(screen.getAllByText(`Nov 13, 2026 at ${pendingTime} UTC`).length).toBeGreaterThan(0)
      expect(screen.getByRole('button', { name: 'Defer update' })).toHaveAttribute(
        'aria-disabled',
        'true'
      )
      expect(scheduleView().getByText('Nov 16, 2026 at 06:00 UTC')).toBeVisible()
    }
  )

  it('rejects a deferral if the cutoff passes while the dialog is open', async () => {
    const now = Date.parse('2026-11-13T12:00:00Z')
    vi.setSystemTime(now)
    onTestFinished(() => {
      vi.useRealTimers()
    })
    const user = userEvent.setup()
    function DeferCutoffPreview() {
      const preview = useUpdatePreview('preview-defer-cutoff')
      return (
        <>
          <button
            type="button"
            tabIndex={0}
            onClick={() => preview.patch({ pendingUpdateAt: '2026-11-13T12:11:00Z' })}
          >
            Set pending update
          </button>
          <ProjectUpdates projectRef="preview-defer-cutoff" />
        </>
      )
    }
    customRender(<DeferCutoffPreview />)
    await user.click(screen.getByRole('button', { name: 'Set pending update' }))
    await user.click(screen.getByRole('button', { name: 'Defer update' }))
    const dialog = within(await screen.findByRole('dialog', { name: 'Defer update' }))
    vi.setSystemTime(now + 2 * 60_000)
    await user.click(dialog.getByRole('button', { name: 'Defer update' }))
    expect(
      dialog.getByText('This update is being prepared and can no longer be deferred.')
    ).toBeVisible()
    expect(dialog.getByRole('button', { name: 'Defer update' })).toBeDisabled()
    await user.click(dialog.getByRole('button', { name: 'Cancel' }))
    expect(screen.getAllByText('Nov 13, 2026 at 12:11 UTC').length).toBeGreaterThan(0)
  })

  it.each([
    { minutesUntilStart: 11, shouldKeepPending: false },
    { minutesUntilStart: 10, shouldKeepPending: true },
    { minutesUntilStart: -1, shouldKeepPending: true },
  ])(
    'checks the latest cutoff when saving with $minutesUntilStart minutes left',
    async ({ minutesUntilStart, shouldKeepPending }) => {
      const now = Date.parse('2026-11-13T12:00:00Z')
      vi.setSystemTime(now)
      onTestFinished(() => {
        vi.useRealTimers()
      })
      const { result } = customRenderHook(() =>
        useUpdatePreview(`cutoff-boundary-${minutesUntilStart}`)
      )
      const pendingTime = new Date(now + 11 * 60_000).toISOString()
      act(() => result.current.patch({ pendingUpdateAt: pendingTime }))
      await waitFor(() => expect(result.current.pendingUpdate?.time).toBe(pendingTime))
      expect(result.current.isPendingUpdateLocked).toBe(false)
      vi.setSystemTime(now + (11 - minutesUntilStart) * 60_000)
      act(() => result.current.saveSchedule({ day: 1, start: '15:00' }))
      await waitFor(() => expect(result.current.schedule.start).toBe('15:00'))
      expect(result.current.pendingUpdate?.time === pendingTime).toBe(shouldKeepPending)
      expect(result.current.isPendingUpdateLocked).toBe(shouldKeepPending)
    }
  )

  it('reschedules the pending update with the weekly window and keeps deferral separate', async ({
    onTestFinished,
  }) => {
    vi.setSystemTime(new Date('2026-11-13T12:00:00Z'))
    onTestFinished(() => {
      vi.useRealTimers()
    })
    const user = userEvent.setup()
    customRender(<ProjectUpdates projectRef="preview-b" />)

    const day = scheduleView().getByRole('combobox', { name: 'Day of week' })
    const chooseDay = async (name: string) => {
      await user.click(day)
      await user.click(within(await screen.findByRole('listbox')).getByRole('option', { name }))
    }
    const save = scheduleView().getByRole('button', { name: 'Save' })
    expect(day).toHaveTextContent('Sunday')
    expect(scheduleView().getByText('Next weekly window:')).toBeVisible()
    expect(scheduleView().getByText('Nov 15, 2026 at 06:00 UTC')).toBeVisible()
    expect(save).toBeDisabled()
    const dragTrack = scheduleView().getByRole('slider', { name: 'Maintenance start time' })
    Object.defineProperty(dragTrack, 'setPointerCapture', { value: vi.fn() })
    vi.spyOn(dragTrack, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 1440, 40))
    const dragWindow = dragTrack.querySelector('[data-maintenance-window]')!
    fireEvent(dragWindow, new MouseEvent('pointerdown', { bubbles: true, button: 0, clientX: 100 }))
    fireEvent(dragTrack, new MouseEvent('pointermove', { bubbles: true, clientX: 160 }))
    expect(dragTrack).toHaveAttribute('aria-valuetext', '07:00 UTC, three-hour window')
    expect(save).toBeDisabled()
    expect(scheduleView().queryByText('Previous window')).not.toBeInTheDocument()
    expect(scheduleView().getByText('Weekly update window')).toBeVisible()
    fireEvent(dragTrack, new MouseEvent('pointerup', { bubbles: true }))
    expect(scheduleView().getByText('Previous window')).toBeVisible()
    expect(scheduleView().getByText('Proposed window')).toBeVisible()
    expect(save).toBeEnabled()
    expect(scheduleView().getByText('Next weekly window:')).toBeVisible()
    expect(scheduleView().getByText('Nov 15, 2026 at 07:00 UTC')).toBeVisible()
    await user.click(scheduleView().getByRole('button', { name: 'Cancel' }))
    expect(save).toBeDisabled()
    await chooseDay('Monday')
    await user.click(scheduleView().getByRole('button', { name: 'Cancel' }))
    expect(day).toHaveTextContent('Sunday')
    expect(save).toBeDisabled()

    await chooseDay('Tuesday')
    await user.click(scheduleView().getByRole('combobox', { name: 'Start time in UTC' }))
    expect(
      within(await screen.findByRole('listbox')).getByRole('option', {
        name: '00:00 UTC',
      })
    ).toHaveAttribute('aria-disabled', 'true')
    await user.click(within(screen.getByRole('listbox')).getByRole('option', { name: '06:00 UTC' }))
    await user.click(save)
    expect(day).toHaveTextContent('Tuesday')
    expect(save).toBeDisabled()
    const scheduleTrack = scheduleView().getByRole('slider', { name: 'Maintenance start time' })
    await user.click(
      scheduleView().getByRole('button', { name: 'Move maintenance one hour later' })
    )
    expect(scheduleTrack.querySelector('[data-saved-window]')).toBeInTheDocument()
    await user.click(scheduleView().getByRole('button', { name: 'Cancel' }))
    expect(scheduleTrack.querySelector('[data-saved-window]')).not.toBeInTheDocument()
    expect(scheduleView().queryByText('Previous window')).not.toBeInTheDocument()
    expect(screen.getAllByText('Nov 17, 2026 at 06:20 UTC').length).toBeGreaterThan(0)
    expect(screen.queryByText('Nov 15, 2026 at 06:20 UTC')).not.toBeInTheDocument()
    expect(save).toBeDisabled()

    await user.click(screen.getByRole('button', { name: 'Defer update' }))
    const dialogElement = await screen.findByRole('dialog', { name: 'Defer update' })
    await waitFor(() => expect(dialogElement).toHaveFocus())
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument()
    const dialog = within(dialogElement)
    expect(dialog.getByText('Nov 17, 2026 at 10:00 UTC')).toBeVisible()
    expect(dialog.getByText('Original time')).toBeVisible()
    expect(dialogElement.querySelector('[data-saved-window]')).toBeInTheDocument()
    await user.click(dialog.getByRole('combobox', { name: 'Start time in UTC' }))
    expect(
      within(await screen.findByRole('listbox')).getByRole('option', { name: '06:00 UTC' })
    ).toHaveAttribute('aria-disabled', 'true')
    await user.click(within(screen.getByRole('listbox')).getByRole('option', { name: '10:30 UTC' }))
    expect(dialog.getByText('Nov 17, 2026 at 10:30 UTC')).toBeVisible()
    await user.click(dialog.getByRole('combobox', { name: 'Day of week' }))
    await user.click(
      within(await screen.findByRole('listbox')).getByRole('option', { name: 'Wednesday, Nov 18' })
    )
    expect(dialog.queryByText('Original time')).not.toBeInTheDocument()
    expect(dialogElement.querySelector('[data-saved-window]')).not.toBeInTheDocument()
    expect(dialog.getByText('Proposed time')).toBeVisible()
    await user.click(dialog.getByRole('combobox', { name: 'Start time in UTC' }))
    const times = within(await screen.findByRole('listbox'))
    expect(times.getByRole('option', { name: '00:00 UTC' })).toHaveAttribute(
      'aria-disabled',
      'true'
    )
    await user.click(times.getByRole('option', { name: '02:30 UTC' }))
    const timeline = dialog.getByRole('slider', { name: 'Maintenance start time' })
    timeline.focus()
    await user.keyboard('{ArrowLeft}')
    expect(timeline).toHaveAttribute('aria-valuetext', '02:30 UTC, three-hour window')
    await user.keyboard('{ArrowRight}')
    expect(timeline).toHaveAttribute('aria-valuetext', '03:30 UTC, three-hour window')
    await user.click(dialog.getByRole('button', { name: 'Move maintenance one hour earlier' }))
    await user.click(dialog.getByRole('button', { name: 'Next day' }))
    expect(dialog.getByRole('combobox', { name: 'Day of week' })).toHaveTextContent('Thursday')
    await user.click(dialog.getByRole('button', { name: 'Previous day' }))
    expect(dialog.getByRole('combobox', { name: 'Start time in UTC' })).toHaveTextContent(
      '02:30 to 05:30 UTC'
    )
    await user.click(dialog.getByRole('button', { name: 'Defer update' }))
    expect(screen.getAllByText('Nov 18, 2026 at 02:30 UTC').length).toBeGreaterThan(0)
    expect(day).toHaveTextContent('Tuesday')
    expect(scheduleView().getByRole('combobox', { name: 'Start time in UTC' })).toHaveTextContent(
      '06:00 to 09:00 UTC'
    )
    await chooseDay('Monday')
    await user.click(save)
    expect(screen.getAllByText('Nov 16, 2026 at 06:20 UTC').length).toBeGreaterThan(0)
    expect(screen.queryByText('Nov 18, 2026 at 02:30 UTC')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Defer update' })).toBeVisible()
  })
})
