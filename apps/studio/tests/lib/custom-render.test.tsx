import {
  createRootRoute,
  createRoute,
  getRouteApi,
  Outlet,
  stripSearchParams,
  useLoaderData,
  useSearch,
} from '@tanstack/react-router'
import { act, screen, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { z } from 'zod'

import { createTestRouter, customRender, customRenderHook } from './custom-render'
import { createQueryHooks } from '@/hooks/misc/createQueryHooks'
import {
  useOptionalOrganizationSlug,
  useOptionalProjectRef,
  useOrganizationSlug,
  useProjectRef,
} from '@/hooks/misc/routeParams'
import { searchString } from '@/lib/search-params'

const { useSetQueryStates } = createQueryHooks()

const DemoSearchSchema = z.object({
  next: searchString(),
  access_app: searchString('default-app'),
  buyer_id: searchString('default-buyer'),
})

const demoMiddlewares = [
  stripSearchParams({ access_app: 'default-app', buyer_id: 'default-buyer' }),
]

describe('customRender / customRenderHook router support', () => {
  it('supports synchronous search reads and writes with raw Zod Standard Schema and middlewares', async () => {
    function SearchProbe() {
      const search = useSearch({ strict: false })
      const setAccount = useSetQueryStates(['access_app', 'buyer_id'])
      return (
        <>
          <output aria-label="search">{JSON.stringify(search)}</output>
          <button
            type="button"
            tabIndex={0}
            onClick={() => void setAccount({ access_app: 'app-3', buyer_id: 'buyer-1' })}
          >
            Update
          </button>
          <button
            type="button"
            tabIndex={0}
            onClick={() =>
              void setAccount({ access_app: 'default-app', buyer_id: 'default-buyer' })
            }
          >
            Reset
          </button>
        </>
      )
    }

    const { router } = customRender(<SearchProbe />, {
      initialUrl: '/project/abc/logs?next=hello&access_app=app-2',
      searchValidator: DemoSearchSchema,
      searchMiddlewares: demoMiddlewares,
    })

    // Available on initial synchronous render (no await required).
    expect(JSON.parse(screen.getByLabelText('search').textContent ?? '')).toEqual({
      next: 'hello',
      access_app: 'app-2',
      buyer_id: 'default-buyer',
    })

    await act(() => {
      screen.getByRole('button', { name: 'Update' }).click()
    })

    await waitFor(() => {
      expect(router.state.location.href).toBe(
        '/project/abc/logs?next=hello&access_app=app-3&buyer_id=buyer-1'
      )
      expect(JSON.parse(screen.getByLabelText('search').textContent ?? '')).toEqual({
        next: 'hello',
        access_app: 'app-3',
        buyer_id: 'buyer-1',
      })
    })

    await act(() => {
      screen.getByRole('button', { name: 'Reset' }).click()
    })

    await waitFor(() => {
      expect(router.state.location.href).toBe('/project/abc/logs?next=hello')
    })
  })

  it('reads project and organization params on nested routes and handles the root route', () => {
    // Bare customRenderHook defaults to `/project/default`.
    const { result: defaultProject } = customRenderHook(useProjectRef)
    expect(defaultProject.current).toBe('default')

    // Nested project URL matches `/project/$ref`.
    const { result: nestedProject } = customRenderHook(useProjectRef, {
      initialUrl: '/project/my-proj/auth/users',
    })
    expect(nestedProject.current).toBe('my-proj')

    // Org URL matches `/_app/org/$slug`.
    const { result: orgResult } = customRenderHook(useOrganizationSlug, {
      initialUrl: '/org/acme-inc/team',
    })
    expect(orgResult.current).toBe('acme-inc')

    const { result: rootResult } = customRenderHook(
      () => ({ ref: useOptionalProjectRef(), slug: useOptionalOrganizationSlug() }),
      { initialUrl: '/' }
    )
    expect(rootResult.current).toStrictEqual({ ref: undefined, slug: undefined })
  })

  it('supports optional routeId so strict getRouteApi(routeId).useSearch() works in customRender', () => {
    const orgAppsRoute = getRouteApi('/_app/org/$slug/apps')
    const OrgAppsSearchSchema = z.object({ access_app: searchString() })

    function StrictOrgAppsProbe() {
      const slug = useOrganizationSlug()
      const { access_app } = orgAppsRoute.useSearch()
      return <output aria-label="probe">{JSON.stringify({ slug, access_app })}</output>
    }

    customRender(<StrictOrgAppsProbe />, {
      routeId: '/_app/org/$slug/apps',
      initialUrl: '/org/acme/apps?access_app=oauth-9',
      searchValidator: OrgAppsSearchSchema,
    })

    expect(JSON.parse(screen.getByLabelText('probe').textContent ?? '')).toEqual({
      slug: 'acme',
      access_app: 'oauth-9',
    })
  })

  it('unmounts strict routeId content when navigating away from the matched route', async () => {
    const orgAppsRoute = getRouteApi('/_app/org/$slug/apps')

    function StrictOrgAppsProbe() {
      const { access_app } = orgAppsRoute.useSearch()
      return <output aria-label="probe">{access_app ?? 'none'}</output>
    }

    const { router } = customRender(<StrictOrgAppsProbe />, {
      routeId: '/_app/org/$slug/apps',
      initialUrl: '/org/acme/apps?access_app=oauth-9',
      searchValidator: z.object({ access_app: searchString() }),
    })

    expect(screen.getByLabelText('probe')).toHaveTextContent('oauth-9')

    await act(() => router.navigate({ to: '/org/$slug/team', params: { slug: 'acme' } }))

    await waitFor(() => {
      expect(router.state.location.pathname).toBe('/org/acme/team')
      expect(screen.queryByLabelText('probe')).not.toBeInTheDocument()
    })
  })

  it('unmounts strict routeId content when navigating to an ancestor route', async () => {
    const orgAppsRoute = getRouteApi('/_app/org/$slug/apps')

    function StrictOrgAppsProbe() {
      const { access_app } = orgAppsRoute.useSearch()
      return <output aria-label="probe">{access_app ?? 'none'}</output>
    }

    const { router } = customRender(<StrictOrgAppsProbe />, {
      routeId: '/_app/org/$slug/apps',
      initialUrl: '/org/acme/apps?access_app=oauth-9',
      searchValidator: z.object({ access_app: searchString() }),
    })

    expect(screen.getByLabelText('probe')).toHaveTextContent('oauth-9')

    await act(() => router.navigate({ to: '/org/$slug', params: { slug: 'acme' } }))

    await waitFor(() => {
      expect(router.state.location.pathname).toBe('/org/acme')
      expect(screen.queryByLabelText('probe')).not.toBeInTheDocument()
    })
  })

  it('preserves nested pathname on search-only updates in customRenderHook', async () => {
    const { result, router } = customRenderHook(
      () => ({
        search: useSearch({ strict: false }),
        setAccount: useSetQueryStates(['access_app']),
      }),
      { initialUrl: '/project/abc/editor/99?next=public' }
    )

    expect(result.current.search).toEqual({ next: 'public' })

    await act(() => result.current.setAccount({ access_app: 'definition' }))

    await waitFor(() => {
      expect(router.state.location.pathname).toBe('/project/abc/editor/99')
      expect(router.state.location.search).toEqual({ next: 'public', access_app: 'definition' })
    })
  })

  it('allows routes with loaders to run their initial load automatically on mount', async () => {
    const rootRoute = createRootRoute({
      component: () => <Outlet />,
    })

    function LoadedRouteComponent() {
      const data: unknown = useLoaderData({ strict: false })
      const label =
        typeof data === 'object' && data !== null && 'label' in data ? String(data.label) : ''
      return <div>Loaded: {label}</div>
    }

    const loadedRoute = createRoute({
      getParentRoute: () => rootRoute,
      path: '/project/$ref/loaded',
      loader: async ({ params }) => ({ label: `project-${params.ref}` }),
      component: LoadedRouteComponent,
    })

    const router = createTestRouter('/project/abc/loaded', rootRoute.addChildren([loadedRoute]))
    customRender(<div />, { router })

    expect(await screen.findByText('Loaded: project-abc')).toBeInTheDocument()
  })

  it('surfaces search validation errors instead of seeding a stale success match', async () => {
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    try {
      const rootRoute = createRootRoute({
        component: () => <Outlet />,
      })

      const validatedRoute = createRoute({
        getParentRoute: () => rootRoute,
        path: '/org/$slug/apps',
        validateSearch: z.object({ count: z.coerce.number() }),
        errorComponent: ({ error }) => (
          <div role="alert">
            {`Validation failed: ${error instanceof Error ? error.message : String(error)}`}
          </div>
        ),
        component: () => <div>Rendered route body</div>,
      })

      const router = createTestRouter(
        '/org/acme/apps?count=bad',
        rootRoute.addChildren([validatedRoute])
      )
      customRender(<div />, { router })

      expect(await screen.findByRole('alert')).toHaveTextContent(/Validation failed:/)
      expect(screen.queryByText('Rendered route body')).not.toBeInTheDocument()
    } finally {
      consoleErrorSpy.mockRestore()
    }
  })
})
