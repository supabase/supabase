import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  Link as TanStackLink,
  Outlet,
  RouterContextProvider,
  RouterProvider,
  useChildMatches,
  useRouter as useTanStackRouter,
  useRouterState,
  type AnyRoute,
  type AnyRouter,
} from '@tanstack/react-router'
import { render, renderHook, type RenderOptions } from '@testing-library/react'
import {
  AuthContext,
  AuthContext as AuthContextType,
  DefaultFrameworkImage,
  DefaultFrameworkLink,
  FrameworkProvider,
  resolveStaticImageSrc,
  type FrameworkContextValue,
  type FrameworkImageProps,
  type FrameworkLinkProps,
} from 'common'
import { NuqsTestingAdapter } from 'nuqs/adapters/testing'
import {
  createContext,
  forwardRef,
  useContext,
  useEffect,
  useMemo,
  type ForwardedRef,
  type ReactNode,
} from 'react'
import { TooltipProvider } from 'ui'
import { CommandProvider } from 'ui-patterns/CommandMenu'

// End of third-party imports

import { applyBasePath, isAbsoluteUrl, splitInternalUrl, toRoutePattern } from '@/lib/internal-url'
import { navigateToUrl } from '@/lib/navigation'
import { ProfileContext, type ProfileContextType } from '@/lib/profile'
import { parseSearch, stringifySearch } from '@/lib/router-search-params'

type AdapterProps = Partial<Parameters<typeof NuqsTestingAdapter>[0]>
type TestSearchValidator = AnyRoute['options']['validateSearch']
type TestSearchMiddlewares = NonNullable<AnyRoute['options']['search']>['middlewares']

export type RouteSearchOptions = Pick<AnyRoute['options'], 'validateSearch' | 'search'>

type RouteNode = { id: string } | { path: string }
type RouteNodeSpec = RouteNode & {
  searchOptions?: RouteSearchOptions
}

interface TestRouterOptions {
  routeId?: string
  validateSearch?: TestSearchValidator
  search?: AnyRoute['options']['search']
}

const DEFAULT_INITIAL_URL = '/project/default'

const AUTO_SPLIT_ANCESTORS = new Set([
  '/project/$ref',
  '/project/$ref/functions/$functionSlug',
  '/_app/org/$slug',
])

const SYNTHETIC_FALLBACK_ROUTE_IDS = new Set([
  '__root__',
  '/$',
  '/project/$ref/$',
  '/project/$ref/functions/$functionSlug/$',
  '/_app/org/$slug/$',
  '/new/$slug/$',
])

// `/_app/org/$slug/general` → [{ id: '_app' }, { path: 'org/$slug' }, { path: 'general' }]
// `/project/$ref/` → [{ path: 'project/$ref' }, { path: '/' }]
// Auto-splits layout param ancestors so native `useParams({ from })` resolves, and splits
// any `parentSearch` ancestor so intermediate routes carry their `validateSearch`/`search`.
export function toRouteNodes(
  routeId: string,
  parentSearch?: Record<string, RouteSearchOptions>
): RouteNodeSpec[] {
  const segments = routeId.split('/').slice(1).filter(Boolean)
  const isIndexRoute = routeId.endsWith('/')
  const nodes: RouteNodeSpec[] = []
  let pending: string[] = []
  let prefix = ''

  for (let i = 0; i < segments.length; i++) {
    const segment = segments[i]
    prefix += `/${segment}`
    const isLastSegment = i === segments.length - 1
    const isPathless = segment.startsWith('_') && segment.length > 1

    if (isPathless) {
      if (pending.length) {
        nodes.push({ path: pending.join('/') })
        pending = []
      }
      nodes.push({ id: segment, searchOptions: parentSearch?.[prefix] })
      continue
    }

    pending.push(segment)
    const hasChild = !isLastSegment || isIndexRoute
    if (hasChild && (parentSearch?.[prefix] || AUTO_SPLIT_ANCESTORS.has(prefix))) {
      nodes.push({ path: pending.join('/'), searchOptions: parentSearch?.[prefix] })
      pending = []
    }
  }

  if (pending.length) nodes.push({ path: pending.join('/') })
  if (isIndexRoute) nodes.push({ path: '/' })
  return nodes
}

const TestChildrenContext = createContext<ReactNode>(null)

function TestRouteOutletOrChildren() {
  const hasChildMatch = useChildMatches({ select: (matches) => matches.length > 0 })
  const children = useContext(TestChildrenContext)
  return hasChildMatch ? <Outlet /> : <>{children}</>
}

// Parameterized default route tree matching `/project/$ref/...`, `/org/$slug/...` (under
// pathless `/_app` so its routeId is `/_app/org/$slug`), `/new/$slug/...`, and root `$`
// fallback. Each parameterized branch uses a single `$` splat child so exact and nested
// paths stay on one stable routeId without remounting or colliding with real index routes.
// When `routeId` is provided, mounts that exact route chain so strict `getRouteApi(routeId)`
// hooks work directly in `customRender`.
function createDefaultTestRouteTree(options?: TestRouterOptions): AnyRoute {
  const hasSpecificRoute = Boolean(options?.routeId && options.routeId !== '__root__')
  const rootRoute = createRootRoute(
    hasSpecificRoute
      ? { component: Outlet }
      : {
          validateSearch: options?.validateSearch,
          search: options?.search,
        }
  )
  const rootSplatRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '$',
    // Navigating away from an explicit `routeId` should unmount the route's component rather
    // than re-rendering it on the fallback splat where strict `getRouteApi(routeId)` throws.
    ...(hasSpecificRoute ? { component: () => null } : undefined),
  })

  if (hasSpecificRoute && options?.routeId) {
    const nodes = toRouteNodes(options.routeId)
    const routes = nodes.reduce<AnyRoute[]>(
      (acc, { searchOptions: _searchOptions, ...node }, index) => {
        const parent = acc.at(-1) ?? rootRoute
        const isLeaf = index === nodes.length - 1
        return [
          ...acc,
          createRoute({
            getParentRoute: () => parent,
            ...node,
            ...(isLeaf
              ? { validateSearch: options.validateSearch, search: options.search }
              : { component: Outlet }),
          }),
        ]
      },
      []
    )
    if (AUTO_SPLIT_ANCESTORS.has(options.routeId)) {
      const leaf = routes.at(-1)!
      routes.push(createRoute({ getParentRoute: () => leaf, path: '$' }))
    }
    routes.reduceRight<AnyRoute | undefined>((child, parent) => {
      if (child) parent.addChildren([child])
      return parent
    }, undefined)
    return rootRoute.addChildren([routes[0], rootSplatRoute])
  }

  const projectRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: 'project/$ref',
  })
  const projectSplatRoute = createRoute({
    getParentRoute: () => projectRoute,
    path: '$',
  })

  const appLayoutRoute = createRoute({
    getParentRoute: () => rootRoute,
    id: '_app',
  })
  const orgRoute = createRoute({
    getParentRoute: () => appLayoutRoute,
    path: 'org/$slug',
  })
  const orgSplatRoute = createRoute({
    getParentRoute: () => orgRoute,
    path: '$',
  })

  const newOrgRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: 'new/$slug',
  })
  const newOrgSplatRoute = createRoute({
    getParentRoute: () => newOrgRoute,
    path: '$',
  })

  return rootRoute.addChildren([
    projectRoute.addChildren([projectSplatRoute]),
    appLayoutRoute.addChildren([orgRoute.addChildren([orgSplatRoute])]),
    newOrgRoute.addChildren([newOrgSplatRoute]),
    rootSplatRoute,
  ])
}

// Synchronously populate initial matches and `resolvedLocation` so `useSearch` /
// `useMatch` / `useParams` work on the very first synchronous render of `customRender`
// without awaiting `router.load()`. Routes with pending loaders or search/params validation
// errors return early so `Transitioner` runs the normal mount-time `router.load()` and
// surfaces loader data or error boundaries instead of seeding a stale `'success'` match.
// Note: touches TanStack Router internals (`_committed`, `stores`) — re-verify on router upgrades.
function seedRouterMatches(router: AnyRouter) {
  if (router.stores.matches.get().length > 0) return
  const matches = router.matchRoutes(router.state.location)
  if (
    matches.some(
      (match) =>
        match.status === 'pending' ||
        match.searchError !== undefined ||
        match.paramsError !== undefined
    )
  ) {
    return
  }
  router._committed = matches
  router.stores.setMatches(matches)
  router.stores.resolvedLocation.set(router.state.location)
}

function stringifyParamValue(value: unknown): string {
  return typeof value === 'object' && value !== null ? JSON.stringify(value) : String(value)
}

function normalizeParams(
  search: Record<string, unknown> | undefined,
  params: Record<string, unknown> | undefined
): Record<string, string | string[] | undefined> {
  // Overwriting a key preserves its insertion order. Insert path keys last so a
  // search alias like "function-slug" cannot win when common.useParams camel-cases it.
  const searchOnly = { ...search }
  for (const key of Object.keys(params ?? {})) delete searchOnly[key]
  const merged = { ...searchOnly, ...params }
  const normalized: Record<string, string | string[] | undefined> = {}
  for (const [key, value] of Object.entries(merged)) {
    if (typeof value === 'string') {
      normalized[key] = value
    } else if (Array.isArray(value)) {
      normalized[key] = value.map(stringifyParamValue)
    } else if (value !== undefined && value !== null) {
      normalized[key] = stringifyParamValue(value)
    }
  }
  return normalized
}

function resolveSearchOrHashOnlyTarget(
  target: string,
  currentPathname: string,
  currentSearch: string
): string {
  if (target.startsWith('?')) {
    return `${currentPathname}${target}`
  }
  if (target.startsWith('#')) {
    return `${currentPathname}${currentSearch}${target}`
  }
  return target
}

const TestFrameworkLink = forwardRef(function TestFrameworkLink(
  props: FrameworkLinkProps,
  ref: ForwardedRef<HTMLAnchorElement>
) {
  const { href, prefetch, replace, scroll: _scroll, shallow: _shallow, children, ...rest } = props
  const currentPathname = useRouterState({
    select: (state) => (state.resolvedLocation ?? state.location).pathname,
  })
  const currentSearch = useRouterState({
    select: (state) => (state.resolvedLocation ?? state.location).searchStr,
  })
  const resolvedHref = resolveSearchOrHashOnlyTarget(href, currentPathname, currentSearch)
  const { to, search, hash } = splitInternalUrl(resolvedHref)

  if (isAbsoluteUrl(to)) {
    return <DefaultFrameworkLink ref={ref} {...props} />
  }

  const preload = prefetch === false ? false : prefetch ? 'intent' : undefined

  return (
    <TanStackLink<AnyRouter, string>
      to={to}
      search={search as never}
      hash={hash}
      replace={replace}
      preload={preload}
      ref={ref}
      {...rest}
    >
      {children}
    </TanStackLink>
  )
})

function TestFrameworkImage({ src, ...props }: FrameworkImageProps) {
  return <DefaultFrameworkImage {...props} src={applyBasePath(resolveStaticImageSrc(src))} />
}

export const createTestRouter = (
  initialUrl = DEFAULT_INITIAL_URL,
  routeTree?: AnyRoute,
  options?: TestRouterOptions
): AnyRouter => {
  const router = createRouter({
    routeTree: routeTree ?? createDefaultTestRouteTree(options),
    history: createMemoryHistory({ initialEntries: [initialUrl] }),
    parseSearch,
    stringifySearch,
    defaultComponent: TestRouteOutletOrChildren,
    defaultNotFoundComponent: TestRouteOutletOrChildren,
    disableGlobalCatchBoundary: true,
  })
  seedRouterMatches(router)
  return router
}

const TestRouterProvider = ({
  children,
  router,
  initialUrl = DEFAULT_INITIAL_URL,
  renderRouter = true,
}: {
  children: React.ReactNode
  router?: AnyRouter
  initialUrl?: string
  renderRouter?: boolean
}) => {
  const activeRouter = useMemo(() => router ?? createTestRouter(initialUrl), [router, initialUrl])
  const defaultStartTransition = useMemo(() => activeRouter.startTransition, [activeRouter])

  useEffect(() => {
    if (!renderRouter) return
    return () => {
      // Transitioner overrides `startTransition` during render to await a `<Matches>` commit and
      // doesn't reset it on unmount; restoring the default lets post-unmount `router.navigate` resolve.
      activeRouter.startTransition = defaultStartTransition
    }
  }, [activeRouter, defaultStartTransition, renderRouter])

  if (!renderRouter) {
    return <RouterContextProvider router={activeRouter}>{children}</RouterContextProvider>
  }

  seedRouterMatches(activeRouter)

  return (
    <TestChildrenContext.Provider value={children}>
      <RouterProvider
        router={activeRouter}
        defaultComponent={activeRouter.options.defaultComponent ?? TestRouteOutletOrChildren}
        defaultNotFoundComponent={
          activeRouter.options.defaultNotFoundComponent ?? TestRouteOutletOrChildren
        }
        disableGlobalCatchBoundary={activeRouter.options.disableGlobalCatchBoundary ?? true}
      />
    </TestChildrenContext.Provider>
  )
}

const TestFrameworkProvider = ({ children }: { children: React.ReactNode }) => {
  const router = useTanStackRouter()
  const location = useRouterState({
    select: (state) => state.resolvedLocation ?? state.location,
  })
  const stateMatches = useRouterState({
    select: (state) => state.matches,
  })

  const value = useMemo<FrameworkContextValue>(() => {
    const matches = stateMatches.length > 0 ? stateMatches : router.matchRoutes(location)
    const leafMatch = matches[matches.length - 1]
    const isSyntheticFallback = !leafMatch || SYNTHETIC_FALLBACK_ROUTE_IDS.has(leafMatch.routeId)
    const leafRouteId = isSyntheticFallback ? location.pathname : leafMatch.routeId
    const pathname = toRoutePattern(leafRouteId)
    const asPath = location.href
    const routeParams = isSyntheticFallback
      ? undefined
      : (leafMatch?.params as Record<string, unknown> | undefined)
    const searchParams =
      (leafMatch?.search as Record<string, unknown> | undefined) ??
      (location.search as Record<string, unknown> | undefined)
    const params = normalizeParams(searchParams, routeParams)

    return {
      Link: TestFrameworkLink,
      Image: TestFrameworkImage,
      pathname,
      asPath,
      isReady: true,
      params,
      push: async (path: string) => {
        await navigateToUrl(
          router.navigate,
          resolveSearchOrHashOnlyTarget(path, location.pathname, location.searchStr)
        )
      },
    }
  }, [location, router, stateMatches])

  return <FrameworkProvider value={value}>{children}</FrameworkProvider>
}

export const CustomWrapper = ({
  children,
  queryClient,
  nuqs,
  profileContext,
  authContext,
  router,
  initialUrl,
  renderRouter = true,
}: {
  children: React.ReactNode
  queryClient?: QueryClient
  nuqs?: AdapterProps
  profileContext?: ProfileContextType
  authContext?: AuthContext
  router?: AnyRouter
  initialUrl?: string
  renderRouter?: boolean
}) => {
  const _queryClient = useMemo(
    () =>
      queryClient ??
      new QueryClient({
        defaultOptions: {
          queries: { retry: false },
          mutations: { retry: false },
        },
      }),
    [queryClient]
  )

  let content = (
    <QueryClientProvider client={_queryClient}>
      <NuqsTestingAdapter {...nuqs}>
        <TooltipProvider>
          <TestRouterProvider router={router} initialUrl={initialUrl} renderRouter={renderRouter}>
            <TestFrameworkProvider>
              <CommandProvider openKey="">{children}</CommandProvider>
            </TestFrameworkProvider>
          </TestRouterProvider>
        </TooltipProvider>
      </NuqsTestingAdapter>
    </QueryClientProvider>
  )

  if (profileContext) {
    content = <ProfileContext.Provider value={profileContext}>{content}</ProfileContext.Provider>
  }

  if (authContext) {
    content = <AuthContext.Provider value={authContext}>{content}</AuthContext.Provider>
  }

  return content
}

type CustomRenderOpts = RenderOptions & {
  queryClient?: QueryClient
  nuqs?: AdapterProps
  profileContext?: ProfileContextType
  authContext?: AuthContextType
  router?: AnyRouter
  initialUrl?: string
  routeId?: string
  searchValidator?: TestSearchValidator
  searchMiddlewares?: TestSearchMiddlewares
}

export const customRender = (component: React.ReactElement, renderOptions?: CustomRenderOpts) => {
  const router =
    renderOptions?.router ??
    createTestRouter(renderOptions?.initialUrl, undefined, {
      routeId: renderOptions?.routeId,
      validateSearch: renderOptions?.searchValidator,
      search: renderOptions?.searchMiddlewares
        ? { middlewares: renderOptions.searchMiddlewares }
        : undefined,
    })
  const result = render(component, {
    wrapper: ({ children }) => (
      <CustomWrapper
        queryClient={renderOptions?.queryClient}
        nuqs={renderOptions?.nuqs}
        profileContext={renderOptions?.profileContext}
        authContext={renderOptions?.authContext}
        router={router}
      >
        {children}
      </CustomWrapper>
    ),
    ...renderOptions,
  })
  return { ...result, router }
}

export const customRenderHook = <T,>(hook: () => T, renderOptions?: CustomRenderOpts) => {
  const router =
    renderOptions?.router ??
    createTestRouter(renderOptions?.initialUrl, undefined, {
      routeId: renderOptions?.routeId,
      validateSearch: renderOptions?.searchValidator,
      search: renderOptions?.searchMiddlewares
        ? { middlewares: renderOptions.searchMiddlewares }
        : undefined,
    })
  const result = renderHook(hook, {
    wrapper: ({ children }) => (
      <CustomWrapper
        queryClient={renderOptions?.queryClient}
        nuqs={renderOptions?.nuqs}
        profileContext={renderOptions?.profileContext}
        authContext={renderOptions?.authContext}
        router={router}
      >
        {children}
      </CustomWrapper>
    ),
    ...renderOptions,
  })
  return { ...result, router }
}
