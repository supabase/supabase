import {
  useRouter,
  useSearch,
  type InferFullSearchSchema,
  type InferFullSearchSchemaInput,
  type NavigateOptions,
  type RegisteredRouter,
  type RouteById,
  type RouteIds,
} from '@tanstack/react-router'
import { useCallback, useRef, useState } from 'react'

type Tree = RegisteredRouter['routeTree']
type RouteId = RouteIds<Tree>
type RouteSearch<From extends RouteId> = InferFullSearchSchema<RouteById<Tree, From>>
type RouteInput<From extends RouteId> = InferFullSearchSchemaInput<RouteById<Tree, From>>
type AllSearch = RegisteredRouter['state']['location']['search']
type AllInput = Exclude<NonNullable<NavigateOptions['search']>, true | ((prev: never) => unknown)>

type QueryOptions = {
  history?: 'push' | 'replace'
  hash?: boolean | string | ((prevHash: string | undefined) => string)
  resetScroll?: boolean
}
type Setter<Read, Write> = (
  next: Write | null | ((prev: Read) => Write | null),
  options?: QueryOptions
) => Promise<void>
type QueryState<Read, Write> = readonly [value: Read, setValue: Setter<Read, Write>]
type Keys<Key> = readonly [Key, ...Key[]]
type Patch<Write, K extends keyof Write> = { [P in K]?: Write[P] | null }
type QueryHooks<
  Read,
  Write,
  Key extends keyof Read & keyof Write = keyof Read & keyof Write & string,
> = {
  useQueryState<K extends Key>(key: K, options?: QueryOptions): QueryState<Read[K], Write[K]>
  useSetQueryState<K extends Key>(key: K, options?: QueryOptions): Setter<Read[K], Write[K]>
  useQueryStates<const K extends Keys<Key>>(
    keys: K,
    options?: QueryOptions
  ): QueryState<Pick<Read, K[number]>, Patch<Write, K[number]>>
  useSetQueryStates<const K extends Keys<Key>>(
    keys: K,
    options?: QueryOptions
  ): Setter<Pick<Read, K[number]>, Patch<Write, K[number]>>
}

type Search = Record<string, unknown>

function pick<S extends Search>(search: S, keys: readonly string[]): Partial<S> {
  return Object.fromEntries(keys.map((key) => [key, search[key]])) as Partial<S>
}

// Inline key lists should not invalidate effects that depend on the setter.
function useStableKeys(keys: readonly string[]) {
  const [previous, setPrevious] = useState(keys)
  if (keys.length === previous.length && keys.every((key, i) => key === previous[i])) {
    return previous
  }
  setPrevious(keys)
  return keys
}

function useQuerySetter(
  selection: string | readonly string[],
  { history, hash, resetScroll }: QueryOptions = {}
) {
  const router = useRouter()
  const renderedLeafId = useRef<string | undefined>(undefined)
  renderedLeafId.current = router.state.matches.at(-1)?.id

  return useCallback(
    (next: unknown, options?: QueryOptions) => {
      const { location, resolvedLocation, matches } = router.state
      // During a redirect, ignore writes from the departing page (including cleanup).
      // Allow the destination's layout effects once its match has committed.
      if (resolvedLocation && resolvedLocation.pathname !== location.pathname) {
        const current = matches.at(-1)?.id
        if (
          !current ||
          current !== renderedLeafId.current ||
          current !== router.matchRoutes(location).at(-1)?.id
        ) {
          return Promise.resolve()
        }
      }

      const fragment = options?.hash ?? hash ?? true
      return router.navigate({
        search: (prev) => {
          const result: Search = { ...prev }
          if (typeof selection === 'string') {
            const value = typeof next === 'function' ? next(result[selection]) : next
            result[selection] = value ?? undefined
          } else {
            const patch = typeof next === 'function' ? next(pick(result, selection)) : next
            for (const key of selection) {
              if (patch === null || Object.hasOwn(patch, key)) {
                result[key] = patch?.[key] ?? undefined
              }
            }
          }
          // TanStack cannot infer a destination schema for a relative search-only navigation.
          return result as never
        },
        replace: (options?.history ?? history) !== 'push',
        hash: fragment === false ? '' : fragment,
        resetScroll: options?.resetScroll ?? resetScroll ?? false,
      })
    },
    [router, selection, history, hash, resetScroll]
  )
}

function useSetQueryStates(keys: readonly string[], options?: QueryOptions) {
  return useQuerySetter(useStableKeys(keys), options)
}

/**
 * Bind once at module scope to read validated values and write route inputs.
 * Omit the route for shared pages. Use strict: false for an optional match.
 * Pass null to reset a key or a selected group. Omitted keys are preserved.
 * Setter-only hooks don't subscribe to the URL.
 */
export function createQueryHooks<
  From extends RouteId | undefined = undefined,
  Strict extends boolean = true,
>(
  from?: From,
  options?: { strict: Strict }
): From extends RouteId
  ? QueryHooks<
      Strict extends true ? RouteSearch<From> : Partial<RouteSearch<From>>,
      RouteInput<From>
    >
  : QueryHooks<Partial<AllSearch>, AllInput>
export function createQueryHooks(from?: RouteId, options?: { strict: boolean }) {
  const scope =
    from === undefined ? { strict: false as const } : { from, shouldThrow: options?.strict ?? true }

  function useQueryState(key: string, defaults?: QueryOptions) {
    const value: unknown = useSearch({ ...scope, select: (search: Search) => search[key] })
    return [value, useQuerySetter(key, defaults)] as const
  }

  function useQueryStates(keys: readonly string[], defaults?: QueryOptions) {
    const values = useSearch({
      ...scope,
      select: (search) => pick(search, keys),
      structuralSharing: true,
    })
    return [values ?? {}, useSetQueryStates(keys, defaults)] as const
  }

  return { useQueryState, useQueryStates, useSetQueryState: useQuerySetter, useSetQueryStates }
}
