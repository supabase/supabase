import {
  useRouter,
  type InferFullSearchSchema,
  type InferFullSearchSchemaInput,
  type NavigateOptions,
  type RegisteredRouter,
  type RouteById,
  type RouteIds,
} from '@tanstack/react-router'
import { useCallback } from 'react'

type RegisteredRouteTree = RegisteredRouter['routeTree']
type RegisteredRouteId = RouteIds<RegisteredRouteTree>

type RouteSearch<TFrom extends RegisteredRouteId> = InferFullSearchSchema<
  RouteById<RegisteredRouteTree, TFrom>
>
type RouteSearchInput<TFrom extends RegisteredRouteId> = InferFullSearchSchemaInput<
  RouteById<RegisteredRouteTree, TFrom>
>

type AllSearch = RegisteredRouter['state']['location']['search']
type AllSearchInput = Exclude<
  NonNullable<NavigateOptions['search']>,
  true | ((prev: never) => unknown)
>

export interface UpdateSearchOptions {
  /** Defaults to `true` (replace history entry). Pass `false` to push a new history entry. */
  replace?: boolean
  /** Defaults to `false` so search-only updates do not jump scroll position to top. */
  resetScroll?: boolean
  /** Defaults to `true` (preserve current `#hash`). Pass `false` or `''` to clear, or a fragment string. */
  hash?: boolean | string | ((prevHash: string | undefined) => string)
}

export type SearchUpdater<TOutput, TInput> = Partial<TInput> | ((prev: TOutput) => TInput)

/**
 * Updates search params on the current route without pinning a stale render-time
 * pathname, redirecting to an ancestor `from` route, or clobbering an in-flight
 * pathname redirect.
 *
 * Pass a route ID (`useUpdateSearch('/project/$ref')`, `useUpdateSearch('__root__')`)
 * to scope patches and functional updaters to that route's search schema, or omit it
 * for components mounted across disjoint routes.
 *
 * Defaults to `replace: true`, `resetScroll: false`, and `hash: true`.
 */
export function useUpdateSearch<TFrom extends RegisteredRouteId>(
  from: TFrom
): (
  updater: SearchUpdater<RouteSearch<TFrom>, RouteSearchInput<TFrom>>,
  options?: UpdateSearchOptions
) => Promise<void>
export function useUpdateSearch(): (
  updater: SearchUpdater<AllSearch, AllSearchInput>,
  options?: UpdateSearchOptions
) => Promise<void>
export function useUpdateSearch(_from?: RegisteredRouteId) {
  const router = useRouter()

  return useCallback(
    (
      updater: Record<string, unknown> | ((prev: never) => unknown),
      options?: UpdateSearchOptions
    ): Promise<void> => {
      const { location, resolvedLocation } = router.state
      // Drop search writes while a pathname navigation/redirect is in flight so a
      // departing route's effect cannot undo the redirect or leak params onto the
      // destination route.
      if (resolvedLocation && resolvedLocation.pathname !== location.pathname) {
        return Promise.resolve()
      }

      const nextSearch =
        typeof updater === 'function'
          ? (prev: Record<string, unknown>) => updater(prev as never)
          : (prev: Record<string, unknown>) => ({ ...prev, ...updater })

      const hashOption = options?.hash === false ? '' : (options?.hash ?? true)

      return router.navigate({
        search: nextSearch as never,
        replace: options?.replace ?? true,
        resetScroll: options?.resetScroll ?? false,
        hash: hashOption,
      })
    },
    [router]
  )
}
