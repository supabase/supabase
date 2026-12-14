import { fireEvent, screen } from '@testing-library/react'
import { useState } from 'react'
import { expect, it, vi } from 'vitest'

import { MaintenanceTrack } from './MaintenanceTrack'
import { UpdateWindowPicker } from './UpdateWindowPicker'
import { customRender } from '@/tests/lib/custom-render'

it('keeps the grip grey while dragging even when pointer capture removes hover', () => {
  customRender(<MaintenanceTrack start="06:00" onChange={vi.fn()} />)
  const slider = screen.getByRole('slider', { name: 'Maintenance start time' })
  Object.defineProperty(slider, 'setPointerCapture', { value: vi.fn() })
  const window = slider.querySelector('[data-maintenance-window]')!
  expect(window.querySelector('svg')).toHaveClass('text-primary-solid-foreground')
  fireEvent(window, new MouseEvent('pointerdown', { bubbles: true, button: 0 }))
  expect(window.querySelector('svg')).toHaveClass('text-foreground-muted', 'opacity-50')
  fireEvent(slider, new MouseEvent('pointerup', { bubbles: true }))
  expect(window.querySelector('svg')).toHaveClass('text-primary-solid-foreground', 'opacity-30')
})

it('discards a cancelled drag preview without committing it', () => {
  const onChange = vi.fn()
  const onPreviewChange = vi.fn()
  customRender(
    <MaintenanceTrack start="06:00" onChange={onChange} onPreviewChange={onPreviewChange} />
  )
  const slider = screen.getByRole('slider', { name: 'Maintenance start time' })
  Object.defineProperty(slider, 'setPointerCapture', { value: vi.fn() })
  vi.spyOn(slider, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 1440, 40))
  fireEvent(
    slider.querySelector('[data-maintenance-window]')!,
    new MouseEvent('pointerdown', { bubbles: true, button: 0, clientX: 100 })
  )
  fireEvent(slider, new MouseEvent('pointermove', { bubbles: true, clientX: 160 }))
  expect(onPreviewChange).toHaveBeenLastCalledWith('07:00')
  expect(onChange).not.toHaveBeenCalled()
  fireEvent(slider, new MouseEvent('pointercancel', { bubbles: true }))
  fireEvent(slider, new MouseEvent('lostpointercapture', { bubbles: true }))
  expect(onPreviewChange).toHaveBeenLastCalledWith(null)
  expect(onChange).not.toHaveBeenCalled()
})

it('retains the dragged time when pointer capture ends before pointerup', () => {
  function SchedulePicker() {
    const [schedule, setSchedule] = useState({ day: 0, start: '06:00' })
    return <UpdateWindowPicker value={schedule} onChange={setSchedule} />
  }
  customRender(<SchedulePicker />)
  const slider = screen.getByRole('slider', { name: 'Maintenance start time' })
  Object.defineProperty(slider, 'setPointerCapture', { value: vi.fn() })
  vi.spyOn(slider, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 1440, 40))
  fireEvent(
    slider.querySelector('[data-maintenance-window]')!,
    new MouseEvent('pointerdown', { bubbles: true, button: 0, clientX: 100 })
  )
  fireEvent(slider, new MouseEvent('pointermove', { bubbles: true, clientX: 160 }))
  expect(slider).toHaveAttribute('aria-valuetext', '07:00 UTC, three-hour window')
  fireEvent(slider, new MouseEvent('lostpointercapture', { bubbles: true }))
  expect(slider).toHaveAttribute('aria-valuetext', '07:00 UTC, three-hour window')
})

it('prevents dragging or stepping before the earliest deferred start', () => {
  const onChange = vi.fn()
  customRender(<MaintenanceTrack start="07:00" minimumStart={390} onChange={onChange} />)
  const slider = screen.getByRole('slider', { name: 'Maintenance start time' })
  Object.defineProperty(slider, 'setPointerCapture', { value: vi.fn() })
  vi.spyOn(slider, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 1440, 40))
  fireEvent(
    slider.querySelector('[data-maintenance-window]')!,
    new MouseEvent('pointerdown', { bubbles: true, button: 0, clientX: 100 })
  )
  fireEvent(slider, new MouseEvent('pointermove', { bubbles: true, clientX: 40 }))
  fireEvent(slider, new MouseEvent('pointerup', { bubbles: true }))
  fireEvent.keyDown(slider, { key: 'ArrowLeft' })
  expect(onChange).not.toHaveBeenCalled()
  fireEvent.keyDown(slider, { key: 'ArrowRight' })
  expect(onChange).toHaveBeenLastCalledWith('08:00')
})
