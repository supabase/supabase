import {
  createRootRoute,
  createRoute,
  Outlet,
  stripSearchParams,
  useSearch,
} from '@tanstack/react-router'
import { act, screen, waitFor } from '@testing-library/react'
import { useLayoutEffect } from 'react'
import { describe, expect, it } from 'vitest'
import { z } from 'zod'

import { useUpdateSearch } from './useUpdateSearch'
import { searchString } from '@/lib/search-params'
import { createTestRouter, customRender, customRenderHook } from '@/tests/lib/custom-render'

describe('useUpdateSearch', () => {
  it('merges partial object patches while preserving pathname, hash, and replace semantics by default', async () => {
    const { result, router } = customRenderHook(() => useUpdateSearch(), {
      initialUrl: '/org/acme/apps?next=keep#section',
    })
    const initialHistoryLength = router.history.length

    await act(() => result.current({ access_app: 'oauth-1' }))

    await waitFor(() => {
      expect(router.state.location.pathname).toBe('/org/acme/apps')
      expect(router.state.location.search).toEqual({ next: 'keep', access_app: 'oauth-1' })
      expect(router.state.location.hash).toBe('section')
    })
    expect(router.history.length).toBe(initialHistoryLength)

    // Passing `undefined` removes a single key without touching siblings.
    await act(() => result.current({ access_app: undefined }))

    await waitFor(() => {
      expect(router.state.location.search).toEqual({ next: 'keep' })
      expect(router.state.location.hash).toBe('section')
    })
  })

  it('scopes types by route ID without redirecting away from descendant routes at runtime', async () => {
    const { result, router } = customRenderHook(
      () => ({
        orgApps: useUpdateSearch('/_app/org/$slug/apps'),
        root: useUpdateSearch('__root__'),
        unscoped: useUpdateSearch(),
      }),
      { initialUrl: '/project/abc/editor/42?next=stay#sec' }
    )

    // Type-level checks: route-scoped and unscoped overloads reject foreign/unregistered and
    // wrongly-typed keys, and functional updaters expose closed output schemas.
    const checkTypes = () => {
      void result.current.orgApps({ access_app: 'app-1' })
      void result.current.orgApps({ access_app: undefined })
      void result.current.orgApps((prev) => ({ ...prev, access_app: prev.access_app }))
      // @ts-expect-error — `buyer_id` belongs to `/aws-marketplace-onboarding`, not `/_app/org/$slug/apps`
      void result.current.orgApps({ buyer_id: 'wrong-route' })
      // @ts-expect-error — `buyer_id` belongs to `/aws-marketplace-onboarding`, not `/_app/org/$slug/apps` output
      void result.current.orgApps((prev) => ({ ...prev, access_app: prev.buyer_id }))
      // @ts-expect-error — `access_app` must be `string | undefined`
      void result.current.orgApps({ access_app: 123 })
      // @ts-expect-error — `sidebar` must be a valid sidebar key
      void result.current.root({ sidebar: 'invalid' })
      // @ts-expect-error — unscoped `useUpdateSearch()` rejects unregistered keys
      void result.current.unscoped({ unregisteredKey: 'nope' })
      // @ts-expect-error — unscoped `useUpdateSearch()` rejects wrong value types
      void result.current.unscoped({ next: 123 })
      // @ts-expect-error — unscoped `useUpdateSearch()` functional updater exposes closed output keys
      void result.current.unscoped((prev) => ({ ...prev, sidebar: prev.unregisteredKey }))
    }
    expect(checkTypes).toBeTypeOf('function')

    // Runtime check: passing `'__root__'` must NOT redirect `/project/abc/editor/42` to `/`.
    await act(() => result.current.root({}))

    await waitFor(() => {
      expect(router.state.location.pathname).toBe('/project/abc/editor/42')
      expect(router.state.location.search).toEqual({ next: 'stay' })
      expect(router.state.location.hash).toBe('sec')
    })
  })

  it('supports push history (`replace: false`) and clearing/changing hash', async () => {
    const { result, router } = customRenderHook(
      () => useUpdateSearch('/aws-marketplace-onboarding'),
      {
        initialUrl: '/aws-marketplace-onboarding?buyer_id=old#preview',
      }
    )
    const initialHistoryLength = router.history.length

    await act(() => result.current({ buyer_id: 'new' }, { replace: false, hash: false }))

    await waitFor(() => {
      expect(router.state.location.search).toEqual({ buyer_id: 'new' })
      expect(router.state.location.hash).toBe('')
    })
    expect(router.history.length).toBe(initialHistoryLength + 1)
  })

  it('supports functional updaters receiving the latest search state', async () => {
    const { result, router } = customRenderHook(
      () => ({
        search: useSearch({ strict: false }),
        updateSearch: useUpdateSearch('/_app/org/$slug/apps'),
      }),
      { initialUrl: '/org/acme/apps?access_app=v1' }
    )

    await act(() =>
      result.current.updateSearch((prev) => ({
        ...prev,
        access_app: `${prev.access_app ?? ''}-next`,
      }))
    )

    await waitFor(() => {
      expect(router.state.location.search).toEqual({ access_app: 'v1-next' })
      expect(result.current.search).toEqual({ access_app: 'v1-next' })
    })
  })

  it('allows functional updaters to clear defaulted search params with undefined', async () => {
    const DefaultedSchema = z.object({
      next: searchString('default-next'),
      buyer_id: searchString('default-buyer'),
    })

    const { result, router } = customRenderHook(
      () => ({
        search: useSearch({ strict: false }),
        updateSearch: useUpdateSearch(),
      }),
      {
        initialUrl: '/aws-marketplace-onboarding?next=custom&buyer_id=b1',
        searchValidator: DefaultedSchema,
        searchMiddlewares: [stripSearchParams({ next: 'default-next', buyer_id: 'default-buyer' })],
      }
    )

    expect(result.current.search).toEqual({ next: 'custom', buyer_id: 'b1' })

    await act(() =>
      result.current.updateSearch((prev) => ({
        ...prev,
        next: undefined,
        buyer_id: `${prev.buyer_id ?? ''}-updated`,
      }))
    )

    await waitFor(() => {
      expect(router.state.location.href).toBe('/aws-marketplace-onboarding?buyer_id=b1-updated')
      expect(result.current.search).toEqual({ next: 'default-next', buyer_id: 'b1-updated' })
    })
  })

  it('coalesces two synchronous search updates without clobbering the first write', async () => {
    const { result, router } = customRenderHook(() => useUpdateSearch(), {
      initialUrl: '/org/acme/apps?next=keep',
    })
    const initialHistoryLength = router.history.length

    await act(async () => {
      const first = result.current({ access_app: 'a1' })
      const second = result.current({ buyer_id: 'b2' })
      await Promise.all([first, second])
    })

    await waitFor(() => {
      expect(router.state.location.pathname).toBe('/org/acme/apps')
      expect(router.state.location.search).toEqual({
        next: 'keep',
        access_app: 'a1',
        buyer_id: 'b2',
      })
    })
    expect(router.history.length).toBe(initialHistoryLength)
  })

  it('drops search writes while a pathname navigation/redirect is in flight', async () => {
    let resolveLoader!: () => void
    const loaderGate = new Promise<void>((resolve) => {
      resolveLoader = resolve
    })

    const rootRoute = createRootRoute()
    const sourceRoute = createRoute({
      getParentRoute: () => rootRoute,
      path: '/project/$ref/editor',
    })
    const destRoute = createRoute({
      getParentRoute: () => rootRoute,
      path: '/project/$ref/editor/$id',
      loader: () => loaderGate,
    })

    const router = createTestRouter(
      '/project/abc/editor?next=stale',
      rootRoute.addChildren([sourceRoute, destRoute])
    )
    const { result } = customRenderHook(() => useUpdateSearch(), { router })

    // Start navigating to `/editor/42` (blocked in loader so resolvedLocation stays `/editor`).
    let pendingNav!: Promise<void>
    await act(async () => {
      pendingNav = router.navigate({
        to: '/project/$ref/editor/$id',
        params: { ref: 'abc', id: '42' },
        search: { buyer_id: 'kept' } as never,
      })
      // Departing route attempts to write a search param while redirect is in flight.
      await result.current({ access_app: 'should-not-appear' })
    })

    resolveLoader()
    await act(async () => {
      await pendingNav
    })

    await waitFor(() => {
      expect(router.state.location.pathname).toBe('/project/abc/editor/42')
      expect(router.state.location.search).toEqual({ buyer_id: 'kept' })
    })
  })

  it('allows destination useLayoutEffect search writes while still dropping departing cleanup writes', async () => {
    const rootRoute = createRootRoute({
      component: () => <Outlet />,
    })

    function SourceComponent() {
      const updateSearch = useUpdateSearch()
      useLayoutEffect(() => {
        return () => {
          void updateSearch({ buyer_id: 'leaked-from-source-cleanup' })
        }
      }, [updateSearch])
      return <div>Source view</div>
    }

    function DestComponent() {
      const updateSearch = useUpdateSearch()
      useLayoutEffect(() => {
        void updateSearch({ access_app: 'written-by-dest-layout' })
      }, [updateSearch])
      return <div>Destination view</div>
    }

    const sourceRoute = createRoute({
      getParentRoute: () => rootRoute,
      path: '/project/$ref/editor',
      component: SourceComponent,
    })
    const destRoute = createRoute({
      getParentRoute: () => rootRoute,
      path: '/project/$ref/editor/$id',
      component: DestComponent,
    })

    const router = createTestRouter(
      '/project/abc/editor?next=from-source',
      rootRoute.addChildren([sourceRoute, destRoute])
    )
    customRender(<div />, { router })
    expect(screen.getByText('Source view')).toBeInTheDocument()

    await act(async () => {
      await router.navigate({
        to: '/project/$ref/editor/$id',
        params: { ref: 'abc', id: '42' },
      })
    })

    await waitFor(() => {
      expect(screen.getByText('Destination view')).toBeInTheDocument()
      expect(router.state.location.pathname).toBe('/project/abc/editor/42')
      expect(router.state.location.search).toEqual({ access_app: 'written-by-dest-layout' })
    })
  })
})
