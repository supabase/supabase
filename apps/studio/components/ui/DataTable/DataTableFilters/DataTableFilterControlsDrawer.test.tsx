import { HotkeyManager } from '@tanstack/react-hotkeys'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { DataTableFilterControlsDrawer } from './DataTableFilterControlsDrawer'
import { customRender } from '@/tests/lib/custom-render'
import { getAppHotkeyRegistration } from '@/tests/lib/hotkeys'

vi.mock('./DataTableFilterControls', () => ({ DataTableFilterControls: () => null }))
vi.mock('@/components/interfaces/UnifiedLogs/components/UserLogFilterControl', () => ({
  UserLogFilterControl: () => null,
}))

afterEach(() => {
  HotkeyManager.resetInstance()
})

function mockViewport({ mobile }: { mobile: boolean }) {
  vi.mocked(window.matchMedia).mockImplementation((query) => ({
    matches: mobile,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  }))
}

describe('DataTableFilterControlsDrawer', () => {
  // On desktop, UnifiedLogs owns this hotkey and its command menu entry. An
  // enabled drawer registration would win the entry and do nothing.
  it('leaves the filter toggle to the sidebar on desktop', () => {
    mockViewport({ mobile: false })
    customRender(<DataTableFilterControlsDrawer />)
    expect(getAppHotkeyRegistration('data-table.toggle-filters')?.status).toBe('disabled')
  })

  it('opens the drawer with the filter toggle on mobile', () => {
    mockViewport({ mobile: true })
    customRender(<DataTableFilterControlsDrawer />)
    expect(getAppHotkeyRegistration('data-table.toggle-filters')?.status).not.toBe('disabled')
  })
})
