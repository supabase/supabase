import {
  Link as TanStackLink,
  useMatches,
  useRouterState,
  useRouter as useTanStackRouter,
  type AnyRouter,
} from '@tanstack/react-router'
import {
  DefaultFrameworkImage,
  DefaultFrameworkLink,
  FrameworkProvider,
  resolveStaticImageSrc,
  type FrameworkContextValue,
  type FrameworkImageProps,
  type FrameworkLinkProps,
} from 'common'
import { forwardRef, useMemo, type ForwardedRef, type ReactNode } from 'react'

import { applyBasePath, isAbsoluteUrl, splitInternalUrl, toRoutePattern } from '@/lib/internal-url'
import { navigateToUrl } from '@/lib/navigation'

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

const StudioLink = forwardRef(function StudioLink(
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

function StudioImage({ src, ...props }: FrameworkImageProps) {
  return <DefaultFrameworkImage {...props} src={applyBasePath(resolveStaticImageSrc(src))} />
}

export function StudioFrameworkProvider({ children }: { children: ReactNode }) {
  const router = useTanStackRouter()
  const committedLocation = useRouterState({
    select: (state) => state.resolvedLocation ?? state.location,
  })
  // `resolvedLocation` stays unset until the first load commits. Before then `location` can already
  // point at a redirect target while the initial matches are still pending.
  const isReady = useRouterState({ select: (state) => state.resolvedLocation !== undefined })
  const leafRouteId =
    useMatches({ select: (matches) => matches[matches.length - 1]?.routeId }) ??
    committedLocation.pathname

  const value = useMemo<FrameworkContextValue>(() => {
    const pathname = toRoutePattern(leafRouteId)
    const asPath = committedLocation.href
    const currentPathname = committedLocation.pathname
    const currentSearch = committedLocation.searchStr

    return {
      Link: StudioLink,
      Image: StudioImage,
      pathname,
      asPath,
      isReady,
      push: async (path: string) => {
        await navigateToUrl(
          router.navigate,
          resolveSearchOrHashOnlyTarget(path, currentPathname, currentSearch)
        )
      },
    }
  }, [
    committedLocation.href,
    committedLocation.pathname,
    committedLocation.searchStr,
    isReady,
    leafRouteId,
    router,
  ])

  return <FrameworkProvider value={value}>{children}</FrameworkProvider>
}
