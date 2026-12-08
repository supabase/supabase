import { act, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { z } from 'zod'

import { useConnectCommands } from './Connect.Commands'
import { CONNECT_TABS } from '@/components/interfaces/ConnectSheet/Connect.constants'
import { PROJECT_STATUS } from '@/lib/constants'
import { searchBoolean, searchEnum } from '@/lib/search-params'
import { customRenderHook } from '@/tests/lib/custom-render'

const connectCommandsSearchSchema = z.object({
  showConnect: searchBoolean(),
  connectTab: searchEnum(CONNECT_TABS),
})

const { mockSetCommandMenuOpen, mockUseRegisterCommands, mockUseSelectedProjectQuery } = vi.hoisted(
  () => ({
    mockSetCommandMenuOpen: vi.fn(),
    mockUseRegisterCommands: vi.fn(),
    mockUseSelectedProjectQuery: vi.fn(),
  })
)

vi.mock('ui-patterns/CommandMenu', async (importOriginal) => {
  const actual = await importOriginal<typeof import('ui-patterns/CommandMenu')>()
  return {
    ...actual,
    useRegisterCommands: mockUseRegisterCommands,
    useSetCommandMenuOpen: () => mockSetCommandMenuOpen,
  }
})

vi.mock('@/hooks/misc/useSelectedProject', () => ({
  useSelectedProjectQuery: mockUseSelectedProjectQuery,
}))

describe('useConnectCommands', () => {
  beforeEach(() => {
    mockSetCommandMenuOpen.mockReset()
    mockUseRegisterCommands.mockReset()
    mockUseSelectedProjectQuery.mockReturnValue({
      data: { status: PROJECT_STATUS.ACTIVE_HEALTHY },
    })
  })

  it('shows the shortcut badge on the Connect command', () => {
    customRenderHook(() => useConnectCommands(), {
      initialUrl: '/project/default',
      searchValidator: connectCommandsSearchSchema,
    })

    const [, commands, options] = mockUseRegisterCommands.mock.calls[0]

    expect(options.enabled).toBe(true)
    expect(commands[0]).toMatchObject({
      id: 'connect-to-project',
      name: 'Connect to your project',
    })
    expect(commands[0].badge).toBeTypeOf('function')
  })

  it('opens the Connect sheet and MCP tab via atomic search updates', async () => {
    const { router } = customRenderHook(() => useConnectCommands(), {
      initialUrl: '/project/default',
      searchValidator: connectCommandsSearchSchema,
    })

    const [, commands] = mockUseRegisterCommands.mock.calls[0]

    act(() => {
      commands[0].action()
    })

    await waitFor(() => {
      expect(router.state.location.searchStr).toBe('?showConnect=true')
    })
    expect(mockSetCommandMenuOpen).toHaveBeenCalledWith(false)

    act(() => {
      commands[1].action()
    })

    await waitFor(() => {
      expect(router.state.location.searchStr).toBe('?showConnect=true&connectTab=mcp')
      expect(router.state.matches[0]?.search).toEqual({
        showConnect: true,
        connectTab: 'mcp',
      })
    })
  })

  it('disables the commands when the selected project cannot connect', () => {
    mockUseSelectedProjectQuery.mockReturnValue({
      data: { status: PROJECT_STATUS.INACTIVE },
    })

    customRenderHook(() => useConnectCommands(), {
      initialUrl: '/project/default',
      searchValidator: connectCommandsSearchSchema,
    })

    expect(mockUseRegisterCommands.mock.calls[0][2].enabled).toBe(false)
  })
})
