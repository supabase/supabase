import { QueryClient } from '@tanstack/react-query'
import { act, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ReactElement } from 'react'
import { Sheet, SheetContent, SidebarProvider } from 'ui'
import { describe, expect, it } from 'vitest'

import { SidebarContent } from './Sidebar'
import { MobileMenuContent } from '@/components/layouts/ProjectLayout/LayoutHeader/MobileMenuContent'
import { projectKeys } from '@/data/projects/keys'
import type { Project } from '@/data/projects/project-detail-query'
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
  mockProjectGrantContext({ ref: 'default', isQuarantined })
  addAPIMock({ method: 'get', path: '/platform/projects/:ref/run-lints', response: [] })
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false, staleTime: Infinity } },
  })
  customRender(menu, { queryClient, initialUrl: '/project/default' })
  return queryClient
}

describe.each([
  ['desktop', desktopMenu],
  ['mobile', mobileMenu],
])('%s project menu', (_, menu) => {
  it('only links to the project overview during a quarantine', async () => {
    renderMenu(menu, true)

    expect(await screen.findByRole('link', { name: 'Project Overview' })).toBeInTheDocument()
    await waitFor(() => expect(screen.getAllByRole('link')).toHaveLength(1))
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
  const queryClient = renderMenu(mobileMenu, false)

  await userEvent.click(await screen.findByRole('button', { name: 'Database' }))
  expect(await screen.findByRole('button', { name: 'Back to menu' })).toBeInTheDocument()

  act(() => {
    queryClient.setQueryData<Project>(
      projectKeys.detail('default'),
      (old) => old && { ...old, is_quarantined: true }
    )
  })

  expect(await screen.findByRole('button', { name: 'Database' })).toBeDisabled()
  expect(screen.queryByRole('button', { name: 'Back to menu' })).not.toBeInTheDocument()
})
