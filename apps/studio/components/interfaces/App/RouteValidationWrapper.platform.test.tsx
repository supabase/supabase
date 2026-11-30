import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  Outlet,
  RouterProvider,
} from '@tanstack/react-router'
import { act, screen, waitFor } from '@testing-library/react'
import { HttpResponse } from 'msw'
import { describe, expect, test } from 'vitest'

import { RouteValidationWrapper } from './RouteValidationWrapper'
import { StudioFrameworkProvider } from './StudioFrameworkProvider'
import { createMockAuthContext } from '@/tests/lib/auth-helpers'
import { customRender } from '@/tests/lib/custom-render'
import { addAPIMock, type APIErrorBody } from '@/tests/lib/msw'
import { createMockProfileContext } from '@/tests/lib/profile-helpers'
import { RenderedRouteContext } from '@/tests/lib/route-aware-hooks'

describe('RouteValidationWrapper', () => {
  test('replaces a deleted project route so Back returns to the previous page', async () => {
    addAPIMock({
      method: 'get',
      path: '/platform/projects/:ref',
      response: () => HttpResponse.json<APIErrorBody>({ message: 'Not found' }, { status: 404 }),
    })
    addAPIMock({ method: 'get', path: '/platform/organizations', response: [] })

    const rootRoute = createRootRoute({
      component: () => (
        <RenderedRouteContext.Provider value={true}>
          <StudioFrameworkProvider>
            <RouteValidationWrapper>
              <Outlet />
            </RouteValidationWrapper>
          </StudioFrameworkProvider>
        </RenderedRouteContext.Provider>
      ),
    })
    const previousPageRoute = createRoute({
      getParentRoute: () => rootRoute,
      path: '/previous',
      component: () => <h1>Previous page</h1>,
    })
    const projectRoute = createRoute({
      getParentRoute: () => rootRoute,
      path: '/project/$ref/editor',
      component: () => <h1>Deleted project</h1>,
    })
    const organizationsRoute = createRoute({
      getParentRoute: () => rootRoute,
      path: '/organizations',
      component: () => <h1>Organizations</h1>,
    })
    const history = createMemoryHistory({ initialEntries: ['/previous'] })
    const router = createRouter({
      routeTree: rootRoute.addChildren([previousPageRoute, projectRoute, organizationsRoute]),
      history,
    })
    await router.load()
    customRender(<RouterProvider router={router} />, {
      router,
      profileContext: createMockProfileContext(),
      authContext: createMockAuthContext(),
    })

    await act(async () => {
      await router.navigate({ to: '/project/$ref/editor', params: { ref: 'deleted-ref' } })
    })

    await waitFor(() =>
      expect(screen.getByRole('heading', { name: 'Organizations' })).toBeInTheDocument()
    )
    expect(history.location.pathname).toBe('/organizations')

    await act(async () => history.back())

    await waitFor(() => expect(history.location.pathname).toBe('/previous'))
    expect(screen.getByRole('heading', { name: 'Previous page' })).toBeInTheDocument()
  })
})
