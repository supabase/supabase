import {
  createRootRoute,
  createRoute,
  Outlet,
  stripSearchParams,
  useSearch,
} from '@tanstack/react-router'
import { act, screen, waitFor } from '@testing-library/react'
import { useLayoutEffect } from 'react'
import { describe, expect, expectTypeOf, it } from 'vitest'
import { z } from 'zod'

import { createQueryHooks } from './createQueryHooks'
import { searchString } from '@/lib/search-params'
import { createTestRouter, customRender, customRenderHook } from '@/tests/lib/custom-render'

const { useSetQueryState, useSetQueryStates, useQueryStates } = createQueryHooks()
const root = createQueryHooks('__root__')
const orgApps = createQueryHooks('/_app/org/$slug/apps')
const optionalOrg = createQueryHooks('/_app/org/$slug/apps', { strict: false })

describe('query navigation', () => {
  it('merges partial object patches while preserving pathname, hash, and replace semantics by default', async () => {
    const { result, router } = customRenderHook(
      () => useSetQueryStates(['access_app', 'buyer_id']),
      {
        initialUrl: '/org/acme/apps?next=keep#section',
      }
    )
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
        setSidebar: root.useSetQueryState('sidebar'),
        optional: optionalOrg.useQueryState('access_app'),
        shared: useQueryStates(['next', 'access_app']),
      }),
      { initialUrl: '/project/abc/editor/42?next=stay&access_app=other#sec' }
    )

    expectTypeOf<'buyer_id'>().not.toExtend<Parameters<typeof orgApps.useSetQueryState>[0]>()
    expectTypeOf<'unregisteredKey'>().not.toExtend<Parameters<typeof useSetQueryState>[0]>()
    expectTypeOf<'invalid'>().not.toExtend<Parameters<typeof result.current.setSidebar>[0]>()
    expectTypeOf<number>().not.toExtend<Parameters<(typeof result.current.optional)[1]>[0]>()
    expect(result.current.optional[0]).toBeUndefined()
    expect(result.current.shared[0]).toEqual({ next: 'stay', access_app: 'other' })
    await act(() => result.current.setSidebar(null))

    await waitFor(() => {
      expect(router.state.location.pathname).toBe('/project/abc/editor/42')
      expect(router.state.location.search).toEqual({ next: 'stay', access_app: 'other' })
      expect(router.state.location.hash).toBe('sec')
    })
  })

  it('supports pushing history and clearing the hash', async () => {
    const { result, router } = customRenderHook(() => useSetQueryState('buyer_id'), {
      initialUrl: '/aws-marketplace-onboarding?buyer_id=old#preview',
    })
    const initialHistoryLength = router.history.length

    await act(() => result.current('new', { history: 'push', hash: false }))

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
        setApp: orgApps.useSetQueryState('access_app'),
      }),
      { initialUrl: '/org/acme/apps?access_app=v1' }
    )

    await act(() => result.current.setApp((prev) => `${prev ?? ''}-next`))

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
        setFields: useSetQueryStates(['next', 'buyer_id']),
      }),
      {
        initialUrl: '/aws-marketplace-onboarding?next=custom&buyer_id=b1',
        searchValidator: DefaultedSchema,
        searchMiddlewares: [stripSearchParams({ next: 'default-next', buyer_id: 'default-buyer' })],
      }
    )

    expect(result.current.search).toEqual({ next: 'custom', buyer_id: 'b1' })

    await act(() =>
      result.current.setFields((prev) => ({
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
    const { result, router } = customRenderHook(
      () => useSetQueryStates(['access_app', 'buyer_id']),
      {
        initialUrl: '/org/acme/apps?next=keep',
      }
    )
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

  it('keeps a write-only setter stable without subscribing to search changes', async () => {
    let renders = 0
    const { result, rerender, router } = customRenderHook(
      () => {
        renders++
        return useSetQueryStates(['access_app', 'buyer_id'])
      },
      { initialUrl: '/org/acme/apps?next=keep' }
    )
    const setFields = result.current
    const before = renders
    await act(() => setFields({ access_app: 'a1', buyer_id: 'b1' }))
    expect(renders).toBe(before)
    rerender()
    expect(result.current).toBe(setFields)
    await act(() => setFields(null))
    expect(router.state.location.search).toEqual({ next: 'keep' })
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
    const { result } = customRenderHook(() => useSetQueryStates(['access_app', 'buyer_id']), {
      router,
    })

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
      const setBuyer = useSetQueryState('buyer_id')
      useLayoutEffect(() => {
        return () => {
          void setBuyer('leaked-from-source-cleanup')
        }
      }, [setBuyer])
      return <div>Source view</div>
    }

    function DestComponent() {
      const setApp = useSetQueryState('access_app')
      useLayoutEffect(() => {
        void setApp('written-by-dest-layout')
      }, [setApp])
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
