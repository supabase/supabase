import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  Outlet,
  RouterProvider,
} from '@tanstack/react-router'
import { fireEvent, render, screen } from '@testing-library/react'
import { createRef } from 'react'
import { describe, expect, it, vi } from 'vitest'

import { DynamicLink } from './DynamicLink'
import { parseSearch, stringifySearch } from '@/lib/router-search-params'

async function renderWithRouter(ui: React.ReactNode) {
  const rootRoute = createRootRoute({ component: Outlet })
  const home = createRoute({
    getParentRoute: () => rootRoute,
    path: '/',
    component: () => <>{ui}</>,
  })
  const project = createRoute({
    getParentRoute: () => rootRoute,
    path: '/project/$ref/logs',
    component: () => <div>Logs page</div>,
  })
  const router = createRouter({
    routeTree: rootRoute.addChildren([home, project]),
    history: createMemoryHistory({ initialEntries: ['/'] }),
    parseSearch,
    stringifySearch,
    isServer: false,
  })
  await router.load()
  const view = render(<RouterProvider router={router} />)
  return { router, view }
}

describe('DynamicLink', () => {
  it('navigates internally with split path, search, and hash', async () => {
    const ref = createRef<HTMLAnchorElement>()
    const { router, view } = await renderWithRouter(
      <DynamicLink ref={ref} href="/project/abc/logs?q=hello%0Aworld#top">
        View logs
      </DynamicLink>
    )
    try {
      const link = screen.getByRole('link', { name: 'View logs' })
      expect(ref.current).toBe(link)
      expect(link).toHaveAttribute('href', '/project/abc/logs?q=hello%0Aworld#top')

      const navigate = vi.spyOn(router, 'navigate')
      fireEvent.click(link)
      expect(navigate).toHaveBeenCalledWith(
        expect.objectContaining({
          to: '/project/abc/logs',
          search: { q: 'hello\nworld' },
          hash: 'top',
        })
      )
    } finally {
      view.unmount()
    }
  })

  it.each([
    ['cross-origin https URL', 'https://supabase.com/docs#install'],
    ['protocol-relative URL', '//supabase.com/docs'],
    ['mailto URL', 'mailto:support@supabase.com'],
  ])('renders a plain anchor for a %s without router navigation', async (_, href) => {
    const ref = createRef<HTMLAnchorElement>()
    const { router, view } = await renderWithRouter(
      <DynamicLink ref={ref} href={href} replace preload={false} target="_blank" rel="noreferrer">
        External
      </DynamicLink>
    )
    try {
      const link = screen.getByRole('link', { name: 'External' })
      expect(ref.current).toBe(link)
      expect(link).toHaveAttribute('href', href)
      expect(link).toHaveAttribute('target', '_blank')
      expect(link).toHaveAttribute('rel', 'noreferrer')
      expect(link).not.toHaveAttribute('replace')
      expect(link).not.toHaveAttribute('preload')

      const navigate = vi.spyOn(router, 'navigate')
      fireEvent.click(link)
      expect(navigate).not.toHaveBeenCalled()
    } finally {
      view.unmount()
    }
  })
})
