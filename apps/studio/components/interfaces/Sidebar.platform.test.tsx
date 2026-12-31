import { QueryClient } from '@tanstack/react-query'
import { act, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ReactElement } from 'react'
import { Sheet, SheetContent, SidebarProvider } from 'ui'
import { beforeEach, describe, expect, it } from 'vitest'

import { SidebarContent } from './Sidebar'
import { MobileMenuContent } from '@/components/layouts/ProjectLayout/LayoutHeader/MobileMenuContent'
import { projectKeys } from '@/data/projects/keys'
import { customRender } from '@/tests/lib/custom-render'
import { addAPIMock } from '@/tests/lib/msw'
import { mockProjectGrantContext } from '@/tests/lib/project-grant-mocks'

const desktopMenu = (
  <SidebarProvider>
    <SidebarContent />
  </SidebarProvider>
)
const mobileMenu = (
  <Sheet open>
    <SheetContent aria-describedby={undefined}>
      <MobileMenuContent currentProductMenu={null} currentProduct="" currentSectionKey={null} />
    </SheetContent>
  </Sheet>
)

const renderMenu = (menu: ReactElement, isQuarantined: boolean) => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false, staleTime: Infinity } },
  })
  if (isQuarantined) queryClient.setQueryData(projectKeys.quarantine('default'), true)
  customRender(menu, { queryClient, initialUrl: '/project/default' })
  return queryClient
}

describe.each([
  ['desktop', desktopMenu],
  ['mobile', mobileMenu],
])('%s project menu', (_, menu) => {
  beforeEach(() => {
    mockProjectGrantContext({ ref: 'default' })
    addAPIMock({ method: 'get', path: '/platform/projects/:ref/run-lints', response: [] })
  })

  it('only links to the project overview during a quarantine', async () => {
    renderMenu(menu, true)

    expect(await screen.findByRole('link', { name: 'Project Overview' })).toBeInTheDocument()
    expect(screen.getAllByRole('link')).toHaveLength(1)
    for (const name of ['Database', 'Logs', 'Project Settings']) {
      expect(screen.getByRole('button', { name })).toBeDisabled()
    }
  })

  it('keeps the other items usable without a quarantine', async () => {
    renderMenu(menu, false)

    const [item] = await screen.findAllByText('Project Settings')
    expect(item.closest('a, button')).toBeEnabled()
  })
})

it('closes an open mobile submenu when a quarantine is detected', async () => {
  mockProjectGrantContext({ ref: 'default' })
  addAPIMock({ method: 'get', path: '/platform/projects/:ref/run-lints', response: [] })
  const queryClient = renderMenu(mobileMenu, false)

  await userEvent.click(await screen.findByRole('button', { name: 'Database' }))
  expect(await screen.findByRole('button', { name: 'Back to menu' })).toBeInTheDocument()

  act(() => {
    queryClient.setQueryData(projectKeys.quarantine('default'), true)
  })

  expect(await screen.findByRole('button', { name: 'Database' })).toBeDisabled()
  expect(screen.queryByRole('button', { name: 'Back to menu' })).not.toBeInTheDocument()
})
