import {
  createRootRoute,
  createRoute,
  getRouteApi,
  stripSearchParams,
  useLocation,
  useParams as useTanStackParams,
  useSearch,
} from '@tanstack/react-router'
import { act, screen, waitFor } from '@testing-library/react'
import { useParams } from 'common'
import { expect, it } from 'vitest'
import { z } from 'zod'

import { renderRoute } from './route-render'
import { searchBoolean, searchInt, searchString } from '@/lib/search-params'

function Probe() {
  const params = useParams()
  const location = useLocation()
  return (
    <>
      <output aria-label="params">{JSON.stringify(params)}</output>
      <output aria-label="search">{JSON.stringify(location.search)}</output>
      <output aria-label="href">{location.href}</output>
    </>
  )
}

const ProbeRoute = createRoute({
  getParentRoute: () => createRootRoute(),
  path: 'probe',
  component: Probe,
})

const readOutput = (name: string) => JSON.parse(screen.getByLabelText(name).textContent ?? '')

it('exposes path and search params from the route URL to router hooks', async () => {
  const { router } = await renderRoute(ProbeRoute, {
    routeId: '/project/$ref/probe',
    url: '/project/abc/probe?query-tab=logs&id=1&id=2',
  })

  expect(readOutput('params')).toEqual({ ref: 'abc', queryTab: 'logs', id: '1' })
  expect(readOutput('search')).toEqual({ 'query-tab': 'logs', id: ['1', '2'] })
  expect(screen.getByLabelText('href')).toHaveTextContent(
    '/project/abc/probe?query-tab=logs&id=1&id=2'
  )

  await act(() => router.navigate({ href: '/project/xyz/probe?query-tab=sql' }))

  expect(readOutput('params')).toEqual({ ref: 'xyz', queryTab: 'sql' })
  expect(readOutput('search')).toEqual({ 'query-tab': 'sql' })
  expect(screen.getByLabelText('href')).toHaveTextContent('/project/xyz/probe?query-tab=sql')
})

it('keeps the path slug when camel-case and kebab-case search keys collide', async () => {
  const CodeRoute = createRoute({
    getParentRoute: () => createRootRoute(),
    path: 'code',
    component: Probe,
  })

  await renderRoute(CodeRoute, {
    routeId: '/project/$ref/functions/$functionSlug/code',
    url: '/project/abc/functions/hello/code?functionSlug=first&function-slug=second',
  })

  expect(readOutput('params').functionSlug).toBe('hello')
  expect(readOutput('search')).toEqual({ functionSlug: 'first', 'function-slug': 'second' })
})

it('inherits __root__ and ancestor parentSearch validators and middlewares and auto-splits layout param ancestors', async () => {
  const RootSearchSchema = z.object({ showConnect: searchBoolean(false) })
  const SectionSearchSchema = z.object({ schema: searchString('public') })
  const LeafSearchSchema = z.object({ page: searchInt(1, { min: 1 }) })

  function InheritedProbe() {
    const ref = useTanStackParams({ from: '/project/$ref', select: (p) => p.ref })
    const search = useSearch({ strict: false })
    return (
      <>
        <output aria-label="ref">{ref}</output>
        <output aria-label="inherited-search">{JSON.stringify(search)}</output>
      </>
    )
  }

  const LeafRoute = createRoute({
    getParentRoute: () => createRootRoute(),
    path: '/',
    validateSearch: LeafSearchSchema,
    search: { middlewares: [stripSearchParams({ page: 1 })] },
    component: InheritedProbe,
  })

  const { router } = await renderRoute(LeafRoute, {
    routeId: '/project/$ref/logs/explorer/',
    url: '/project/abc/logs/explorer?showConnect=true&schema=auth&page=3',
    parentSearch: {
      __root__: {
        validateSearch: RootSearchSchema,
        search: { middlewares: [stripSearchParams({ showConnect: false })] },
      },
      '/project/$ref/logs': {
        validateSearch: SectionSearchSchema,
      },
    },
  })

  expect(screen.getByLabelText('ref')).toHaveTextContent('abc')
  expect(readOutput('inherited-search')).toEqual({
    showConnect: true,
    schema: 'auth',
    page: 3,
  })

  await act(() =>
    router.navigate({
      search: (prev: Record<string, unknown>) => ({ ...prev, showConnect: false, page: 1 }),
    } as never)
  )

  await waitFor(() => {
    expect(router.state.location.href).toBe('/project/abc/logs/explorer?schema=auth')
    expect(readOutput('inherited-search')).toEqual({
      showConnect: false,
      schema: 'auth',
      page: 1,
    })
  })
})

it('auto-splits /project/$ref/functions/$functionSlug and /_app/org/$slug ancestors for strict useParams and getRouteApi', async () => {
  function FunctionProbe() {
    const ref = useTanStackParams({ from: '/project/$ref', select: (p) => p.ref })
    const functionSlug = useTanStackParams({
      from: '/project/$ref/functions/$functionSlug',
      select: (p) => p.functionSlug,
    })
    return <output aria-label="fn-params">{JSON.stringify({ ref, functionSlug })}</output>
  }

  const FunctionLogsRoute = createRoute({
    getParentRoute: () => createRootRoute(),
    path: 'logs',
    component: FunctionProbe,
  })

  await renderRoute(FunctionLogsRoute, {
    routeId: '/project/$ref/functions/$functionSlug/logs',
    url: '/project/proj-1/functions/hello-world/logs',
  })

  expect(readOutput('fn-params')).toEqual({ ref: 'proj-1', functionSlug: 'hello-world' })

  const orgAppsRoute = getRouteApi('/_app/org/$slug/apps')
  const OrgAppsSearchSchema = z.object({ access_app: searchString() })

  function OrgAppsProbe() {
    const slug = useTanStackParams({ from: '/_app/org/$slug', select: (p) => p.slug })
    const { access_app } = orgAppsRoute.useSearch()
    return <output aria-label="org-params">{JSON.stringify({ slug, access_app })}</output>
  }

  const OrgAppsRoute = createRoute({
    getParentRoute: () => createRootRoute(),
    path: 'apps',
    validateSearch: OrgAppsSearchSchema,
    component: OrgAppsProbe,
  })

  await renderRoute(OrgAppsRoute, {
    routeId: '/_app/org/$slug/apps',
    url: '/org/acme/apps?access_app=app-42',
  })

  expect(readOutput('org-params')).toEqual({ slug: 'acme', access_app: 'app-42' })
})
