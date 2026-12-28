import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  Outlet,
  RouterProvider,
  type AnyRoute,
} from '@tanstack/react-router'
import { act, render, type RenderOptions } from '@testing-library/react'

import { CustomWrapper, toRouteNodes, type RouteSearchOptions } from './custom-render'
import { RenderedRouteContext } from './route-aware-hooks'
import { StudioFrameworkProvider } from '@/components/interfaces/App/StudioFrameworkProvider'
import { parseSearch, stringifySearch } from '@/lib/router-search-params'

type RenderRouteOptions = Omit<
  Parameters<typeof CustomWrapper>[0],
  'children' | 'router' | 'initialUrl' | 'renderRouter'
> & {
  routeId: string
  url: string
  renderOptions?: RenderOptions
  /**
   * Search validator / middlewares keyed by ancestor routeId (including `'__root__'`,
   * `'/project/$ref/logs'`, `'/_app/org'`). Matching ancestor prefixes are split into real
   * intermediate routes so `Route.useSearch()` and `search.middlewares` inherit them faithfully.
   */
  parentSearch?: Record<string, RouteSearchOptions>
}

const RenderedRouteRoot = () => (
  <RenderedRouteContext.Provider value={true}>
    <StudioFrameworkProvider>
      <Outlet />
    </StudioFrameworkProvider>
  </RenderedRouteContext.Provider>
)

// Mounts the real file route under a bare root, rebuilding its id chain the way
// routeTree.gen.ts does, so `Route.useParams()`, `useParams({ from })`, and
// `getRouteApi(...)` resolve without loading the app's real layouts.
function buildRouteTree(
  route: AnyRoute,
  routeId: string,
  parentSearch?: Record<string, RouteSearchOptions>
) {
  const rootSearch = parentSearch?.['__root__']
  const rootRoute = createRootRoute({
    component: RenderedRouteRoot,
    validateSearch: rootSearch?.validateSearch,
    search: rootSearch?.search,
  })
  const nodes = toRouteNodes(routeId, parentSearch)
  const parents = nodes.slice(0, -1).reduce<AnyRoute[]>((acc, { searchOptions, ...node }) => {
    const parent = acc.at(-1) ?? rootRoute
    return [
      ...acc,
      createRoute({
        getParentRoute: () => parent,
        ...node,
        validateSearch: searchOptions?.validateSearch,
        search: searchOptions?.search,
      }),
    ]
  }, [])
  const leafParent = parents.at(-1) ?? rootRoute
  const { searchOptions: _leafSearch, ...leafNode } = nodes.at(-1)!
  Object.assign(route.options, { getParentRoute: () => leafParent, ...leafNode })
  ;[...parents, route].reduceRight<AnyRoute | undefined>((child, parent) => {
    if (child) parent.addChildren([child])
    return parent
  }, undefined)
  return rootRoute.addChildren([parents[0] ?? route])
}

/**
 * Renders a file route at `url` inside a memory router, wrapped in the same providers as
 * `customRender`. `routeId` is the id passed to `createFileRoute`. Returns the router so
 * tests can assert on navigation.
 */
export async function renderRoute(
  route: AnyRoute,
  { routeId, url, renderOptions, parentSearch, ...wrapper }: RenderRouteOptions
) {
  const router = createRouter({
    routeTree: buildRouteTree(route, routeId, parentSearch),
    history: createMemoryHistory({ initialEntries: [url] }),
    parseSearch,
    stringifySearch,
    defaultNotFoundComponent: () => null,
  })
  await act(() => router.load())
  const result = render(<RouterProvider router={router} />, {
    wrapper: ({ children }) => (
      <CustomWrapper {...wrapper} router={router} renderRouter={false}>
        {children}
      </CustomWrapper>
    ),
    ...renderOptions,
  })
  return { ...result, router }
}
