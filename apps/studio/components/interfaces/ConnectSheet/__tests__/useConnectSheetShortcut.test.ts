// @vitest-environment jsdom
import { HotkeyManager } from '@tanstack/react-hotkeys'
import { renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { useConnectSheetShortcut } from '../useConnectSheetShortcut'
import { PROJECT_STATUS } from '@/lib/constants'
import { getAppHotkeyRegistration } from '@/tests/lib/hotkeys'

const {
  mockSetCommandMenuOpen,
  mockSetConnectSheetSource,
  mockSetShowConnect,
  mockUseSelectedProjectQuery,
} = vi.hoisted(() => ({
  mockSetCommandMenuOpen: vi.fn(),
  mockSetConnectSheetSource: vi.fn(),
  mockSetShowConnect: vi.fn(),
  mockUseSelectedProjectQuery: vi.fn(),
}))

vi.mock('ui-patterns/CommandMenu', () => ({
  useSetCommandMenuOpen: () => mockSetCommandMenuOpen,
}))

vi.mock('nuqs', () => ({
  parseAsBoolean: { withDefault: vi.fn(() => 'showConnectParser') },
  useQueryState: () => [false, mockSetShowConnect],
}))

vi.mock('@/hooks/misc/useSelectedProject', () => ({
  useSelectedProjectQuery: mockUseSelectedProjectQuery,
}))

vi.mock('@/state/app-state', () => ({
  useAppStateSnapshot: () => ({ setConnectSheetSource: mockSetConnectSheetSource }),
}))

afterEach(() => {
  HotkeyManager.resetInstance()
})

describe('useConnectSheetShortcut', () => {
  beforeEach(() => {
    mockUseSelectedProjectQuery.mockReturnValue({
      data: { status: PROJECT_STATUS.ACTIVE_HEALTHY },
    })
  })

  it('registers the Connect sheet shortcut when the selected project can connect', () => {
    renderHook(() => useConnectSheetShortcut())

    expect(getAppHotkeyRegistration('connect.open-sheet')?.status).toBe('active')
  })

  it('opens the Connect sheet from the keyboard shortcut', () => {
    renderHook(() => useConnectSheetShortcut())

    getAppHotkeyRegistration('connect.open-sheet')?.trigger()

    expect(mockSetConnectSheetSource).toHaveBeenCalledWith('keyboard_shortcut')
    expect(mockSetCommandMenuOpen).toHaveBeenCalledWith(false)
    expect(mockSetShowConnect).toHaveBeenCalledWith(true)
  })

  it('disables the shortcut when the selected project cannot connect', () => {
    mockUseSelectedProjectQuery.mockReturnValue({
      data: { status: PROJECT_STATUS.INACTIVE },
    })

    renderHook(() => useConnectSheetShortcut())

    expect(getAppHotkeyRegistration('connect.open-sheet')?.status).toBe('disabled')
  })
})
