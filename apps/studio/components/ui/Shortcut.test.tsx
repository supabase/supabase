import { HotkeyManager } from '@tanstack/react-hotkeys'
import { fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { Shortcut } from './Shortcut'
import { getAppHotkeyRegistration, getRegistrations } from '@/tests/lib/hotkeys'

const { mockShortcutTooltip } = vi.hoisted(() => ({
  mockShortcutTooltip: vi.fn((props: any) => (
    <div data-testid="shortcut-tooltip">{props.children}</div>
  )),
}))

afterEach(() => {
  HotkeyManager.resetInstance()
})

vi.mock('./ShortcutTooltip', () => ({
  ShortcutTooltip: mockShortcutTooltip,
}))

describe('Shortcut', () => {
  describe('rendering', () => {
    it('wraps the child in ShortcutTooltip', () => {
      render(
        <Shortcut id={'command-menu.open'} onTrigger={() => {}}>
          <button tabIndex={0}>Open</button>
        </Shortcut>
      )
      const tooltip = screen.getByTestId('shortcut-tooltip')
      expect(tooltip).toContainElement(screen.getByRole('button', { name: 'Open' }))
    })
  })

  describe('hotkey registration', () => {
    it('registers the app hotkey and runs onTrigger', () => {
      const handler = vi.fn()
      render(
        <Shortcut id={'action-bar.save'} onTrigger={handler}>
          <button tabIndex={0}>Save</button>
        </Shortcut>
      )
      getAppHotkeyRegistration('action-bar.save')?.trigger()
      expect(handler).toHaveBeenCalledOnce()
    })

    it('passes options to the registration', () => {
      const { rerender } = render(
        <Shortcut id={'action-bar.save'} onTrigger={vi.fn()} options={{ enabled: false }}>
          <button tabIndex={0}>Save</button>
        </Shortcut>
      )
      expect(getAppHotkeyRegistration('action-bar.save')?.status).toBe('disabled')

      rerender(
        <Shortcut id={'action-bar.save'} onTrigger={vi.fn()} options={{ enabled: true }}>
          <button tabIndex={0}>Save</button>
        </Shortcut>
      )
      expect(getAppHotkeyRegistration('action-bar.save')?.status).toBe('active')
    })

    it('names the registration with label', () => {
      render(
        <Shortcut id={'list-page.focus-search'} onTrigger={vi.fn()} label="Search tables">
          <input />
        </Shortcut>
      )
      expect(getAppHotkeyRegistration('list-page.focus-search')?.options.meta?.name).toBe(
        'Search tables'
      )
    })

    it('moves the registration when the id changes', () => {
      const { rerender } = render(
        <Shortcut id={'nav.home'} onTrigger={vi.fn()}>
          <button tabIndex={0}>Go</button>
        </Shortcut>
      )
      rerender(
        <Shortcut id={'nav.table-editor'} onTrigger={vi.fn()}>
          <button tabIndex={0}>Go</button>
        </Shortcut>
      )
      expect(getRegistrations().map((registration) => registration.options.appHotkeyId)).toEqual([
        'nav.table-editor',
      ])
    })
  })

  describe('ShortcutTooltip wiring', () => {
    it('forwards shortcutId to ShortcutTooltip', () => {
      render(
        <Shortcut id={'nav.home'} onTrigger={() => {}}>
          <button tabIndex={0}>Home</button>
        </Shortcut>
      )
      expect(mockShortcutTooltip).toHaveBeenCalled()
      expect(mockShortcutTooltip.mock.calls.at(-1)![0].shortcutId).toBe('nav.home')
    })

    it('forwards tooltip positioning props', () => {
      render(
        <Shortcut
          id={'nav.home'}
          onTrigger={() => {}}
          side="right"
          align="start"
          sideOffset={8}
          delayDuration={100}
        >
          <button tabIndex={0}>Home</button>
        </Shortcut>
      )
      const props = mockShortcutTooltip.mock.calls.at(-1)![0]
      expect(props.side).toBe('right')
      expect(props.align).toBe('start')
      expect(props.sideOffset).toBe(8)
      expect(props.delayDuration).toBe(100)
    })

    it('forwards label override to ShortcutTooltip', () => {
      render(
        <Shortcut id={'nav.home'} onTrigger={() => {}} label="Go home">
          <button tabIndex={0}>Home</button>
        </Shortcut>
      )
      expect(mockShortcutTooltip.mock.calls.at(-1)![0].label).toBe('Go home')
    })
  })

  describe('child interactivity', () => {
    it('does not intercept clicks on the wrapped child', () => {
      const onClick = vi.fn()
      const onTrigger = vi.fn()
      render(
        <Shortcut id={'command-menu.open'} onTrigger={onTrigger}>
          <button tabIndex={0} onClick={onClick}>
            Open
          </button>
        </Shortcut>
      )

      fireEvent.click(screen.getByRole('button', { name: 'Open' }))
      expect(onClick).toHaveBeenCalledTimes(1)
      expect(onTrigger).not.toHaveBeenCalled()
    })
  })
})
