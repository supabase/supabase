// @vitest-environment jsdom
import { HotkeyManager } from '@tanstack/react-hotkeys'
import { act, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { z } from 'zod'

import { useConnectSheetShortcut } from '../useConnectSheetShortcut'
import { PROJECT_STATUS } from '@/lib/constants'
import { searchBoolean } from '@/lib/search-params'
import { customRenderHook } from '@/tests/lib/custom-render'
import { getAppHotkeyRegistration } from '@/tests/lib/hotkeys'

const showConnectSchema = z.object({
  showConnect: searchBoolean(),
})

const { mockSetCommandMenuOpen, mockSetConnectSheetSource, mockUseSelectedProjectQuery } =
  vi.hoisted(() => ({
    mockSetCommandMenuOpen: vi.fn(),
    mockSetConnectSheetSource: vi.fn(),
    mockUseSelectedProjectQuery: vi.fn(),
  }))

vi.mock('ui-patterns/CommandMenu', async (importOriginal) => {
  const actual = await importOriginal<typeof import('ui-patterns/CommandMenu')>()
  return {
    ...actual,
    useSetCommandMenuOpen: () => mockSetCommandMenuOpen,
  }
})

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
    mockSetCommandMenuOpen.mockReset()
    mockSetConnectSheetSource.mockReset()
    mockUseSelectedProjectQuery.mockReturnValue({
      data: { status: PROJECT_STATUS.ACTIVE_HEALTHY },
    })
  })

  it('registers the Connect sheet shortcut when the selected project can connect', () => {
    customRenderHook(() => useConnectSheetShortcut(), {
      initialUrl: '/project/default',
      searchValidator: showConnectSchema,
    })

    expect(getAppHotkeyRegistration('connect.open-sheet')?.status).toBe('active')
  })

  it('opens the Connect sheet from the keyboard shortcut', async () => {
    const { router } = customRenderHook(() => useConnectSheetShortcut(), {
      initialUrl: '/project/default',
      searchValidator: showConnectSchema,
    })

    act(() => {
      getAppHotkeyRegistration('connect.open-sheet')?.trigger()
    })

    expect(mockSetConnectSheetSource).toHaveBeenCalledWith('keyboard_shortcut')
    expect(mockSetCommandMenuOpen).toHaveBeenCalledWith(false)
    await waitFor(() => {
      expect(router.state.location.href).toBe('/project/default?showConnect=true')
    })
  })

  it('disables the shortcut when the selected project cannot connect', () => {
    mockUseSelectedProjectQuery.mockReturnValue({
      data: { status: PROJECT_STATUS.INACTIVE },
    })

    customRenderHook(() => useConnectSheetShortcut(), {
      initialUrl: '/project/default',
      searchValidator: showConnectSchema,
    })

    expect(getAppHotkeyRegistration('connect.open-sheet')?.status).toBe('disabled')
  })
})
