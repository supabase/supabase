import { createRootRoute, createRoute } from '@tanstack/react-router'
import { fireEvent, screen, waitFor } from '@testing-library/react'
import { describe, expect, test } from 'vitest'

import { HomePageActions } from '@/components/interfaces/HomePageActions'
import { Route as ProjectProxyRoute } from '@/routes/project.[_]'
import { Route as ProjectProxySplatRoute } from '@/routes/project.[_].$'
import { createTestRouter, customRender } from '@/tests/lib/custom-render'

function createProjectProxyRouter(initialUrl: string) {
  const rootRoute = createRootRoute()
  const proxyRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: 'project/_',
    validateSearch: ProjectProxyRoute.options.validateSearch,
    search: ProjectProxyRoute.options.search,
  })
  const proxySplatRoute = createRoute({
    getParentRoute: () => proxyRoute,
    path: '$',
    validateSearch: ProjectProxySplatRoute.options.validateSearch,
    search: ProjectProxySplatRoute.options.search,
  })
  return createTestRouter(
    initialUrl,
    rootRoute.addChildren([proxyRoute.addChildren([proxySplatRoute])])
  )
}

describe('/project/_/$ proxy route search preservation', () => {
  test('preserves destination sort and status params when filtering and clearing project search', async () => {
    const router = createProjectProxyRouter('/project/_/functions?sort=created_at:desc&status=500')

    customRender(<HomePageActions hideNewProject />, { router })

    const initialParams = new URLSearchParams(router.state.location.searchStr)
    expect(initialParams.get('sort')).toBe('created_at:desc')
    expect(initialParams.get('status')).toBe('500')

    const input = screen.getByPlaceholderText('Search for a project')
    fireEvent.change(input, { target: { value: 'demo' } })

    await waitFor(() => {
      const params = new URLSearchParams(router.state.location.searchStr)
      expect(params.get('search')).toBe('demo')
      expect(params.get('sort')).toBe('created_at:desc')
      expect(params.get('status')).toBe('500')
    })

    fireEvent.change(input, { target: { value: '' } })

    await waitFor(() => {
      const params = new URLSearchParams(router.state.location.searchStr)
      expect(params.has('search')).toBe(false)
      expect(params.get('sort')).toBe('created_at:desc')
      expect(params.get('status')).toBe('500')
    })
  })
})
