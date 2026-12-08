// @vitest-environment jsdom
import { act, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { z } from 'zod'

import { useConnectSheetShortcut } from '../useConnectSheetShortcut'
import { PROJECT_STATUS } from '@/lib/constants'
import { searchBoolean } from '@/lib/search-params'
import { SHORTCUT_IDS } from '@/state/shortcuts/registry'
import { customRenderHook } from '@/tests/lib/custom-render'

const showConnectSchema = z.object({
  showConnect: searchBoolean(),
})

const {
  mockSetCommandMenuOpen,
  mockSetConnectSheetSource,
  mockUseSelectedProjectQuery,
  mockUseShortcut,
} = vi.hoisted(() => ({
  mockSetCommandMenuOpen: vi.fn(),
  mockSetConnectSheetSource: vi.fn(),
  mockUseSelectedProjectQuery: vi.fn(),
  mockUseShortcut: vi.fn(),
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

vi.mock('@/state/shortcuts/useShortcut', () => ({
  useShortcut: mockUseShortcut,
}))

describe('useConnectSheetShortcut', () => {
  beforeEach(() => {
    mockSetCommandMenuOpen.mockReset()
    mockSetConnectSheetSource.mockReset()
    mockUseShortcut.mockReset()
    mockUseSelectedProjectQuery.mockReturnValue({
      data: { status: PROJECT_STATUS.ACTIVE_HEALTHY },
    })
  })

  it('registers the Connect sheet shortcut when the selected project can connect', () => {
    customRenderHook(() => useConnectSheetShortcut(), {
      initialUrl: '/project/default',
      searchValidator: showConnectSchema,
    })

    expect(mockUseShortcut).toHaveBeenCalledWith(
      SHORTCUT_IDS.CONNECT_OPEN_SHEET,
      expect.any(Function),
      { enabled: true }
    )
  })

  it('opens the Connect sheet from the keyboard shortcut', async () => {
    const { router } = customRenderHook(() => useConnectSheetShortcut(), {
      initialUrl: '/project/default',
      searchValidator: showConnectSchema,
    })

    const shortcutCallback = mockUseShortcut.mock.calls[0][1]
    act(() => {
      shortcutCallback()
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

    expect(mockUseShortcut).toHaveBeenCalledWith(
      SHORTCUT_IDS.CONNECT_OPEN_SHEET,
      expect.any(Function),
      { enabled: false }
    )
  })
})
