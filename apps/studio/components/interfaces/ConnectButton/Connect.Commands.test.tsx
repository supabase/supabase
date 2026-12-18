import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {
  CommandMenuList,
  CommandWrapper,
  useCommandMenuOpen,
  useSetCommandMenuOpen,
} from 'ui-patterns/CommandMenu'
import { describe, expect, it } from 'vitest'

import { useConnectCommands } from './Connect.Commands'
import { useSelectedProjectQuery } from '@/hooks/misc/useSelectedProject'
import { Route as ProjectRoute } from '@/routes/project/$ref'
import { customRender } from '@/tests/lib/custom-render'
import { mockProjectGrantContext } from '@/tests/lib/project-grant-mocks'

function ConnectMenu() {
  useConnectCommands()
  const { data: project } = useSelectedProjectQuery()
  const open = useCommandMenuOpen()
  const setOpen = useSetCommandMenuOpen()

  if (!project) return null
  if (!open)
    return (
      <button tabIndex={0} onClick={() => setOpen(true)}>
        Open menu
      </button>
    )
  return (
    <CommandWrapper>
      <CommandMenuList />
    </CommandWrapper>
  )
}

async function openMenu(status: 'ACTIVE_HEALTHY' | 'INACTIVE') {
  mockProjectGrantContext({ ref: 'default', status })
  const user = userEvent.setup()
  const { router } = customRender(<ConnectMenu />, {
    initialUrl: '/project/default',
    routeId: '/project/$ref',
    searchValidator: ProjectRoute.options.validateSearch,
  })
  await user.click(await screen.findByRole('button', { name: 'Open menu' }))
  return { user, router }
}

describe('useConnectCommands', () => {
  it('shows the shortcut and opens the Connect sheet', async () => {
    const { user, router } = await openMenu('ACTIVE_HEALTHY')
    const command = await screen.findByRole('option', { name: /Connect to your project/ })
    expect(command).toHaveTextContent(/O\s*then\s*C/i)

    await user.click(command)
    await waitFor(() => expect(router.state.location.searchStr).toBe('?showConnect=true'))
    expect(screen.getByRole('button', { name: 'Open menu' })).toBeInTheDocument()
  })

  it('opens the MCP tab in a single search update', async () => {
    const { user, router } = await openMenu('ACTIVE_HEALTHY')
    const updates: string[] = []
    const unsubscribe = router.history.subscribe(() => updates.push(router.history.location.search))
    await user.click(await screen.findByRole('option', { name: /Connect via MCP/ }))
    await waitFor(() => {
      expect(router.state.location.searchStr).toBe('?showConnect=true&connectTab=mcp')
    })
    unsubscribe()
    expect(updates).toEqual(['?showConnect=true&connectTab=mcp'])
    expect(screen.getByRole('button', { name: 'Open menu' })).toBeInTheDocument()
  })

  it('omits both commands for an inactive project', async () => {
    await openMenu('INACTIVE')
    expect(await screen.findByRole('listbox')).toBeInTheDocument()
    expect(screen.queryByRole('option', { name: /Connect/ })).not.toBeInTheDocument()
  })
})
