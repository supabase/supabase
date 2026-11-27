import { Link } from '@tanstack/react-router'
import { type ComponentProps, type ComponentPropsWithoutRef, forwardRef, useRef } from 'react'

import { isAbsoluteUrl, splitInternalUrl } from '@/lib/internal-url'

export interface PrefetchableLinkProps extends Omit<
  ComponentPropsWithoutRef<'a'>,
  'href' | 'onMouseEnter' | 'onMouseLeave'
> {
  href: string
  prefetcher: () => void
  replace?: boolean
  preload?: ComponentProps<typeof Link>['preload']
}

const DELAY = 75

const PrefetchableLink = forwardRef<HTMLAnchorElement, PrefetchableLinkProps>(
  function PrefetchableLink({ prefetcher, href, replace, preload, children, ...props }, ref) {
    const mouseOverStartRef = useRef<number | null>(null)
    const prefetchTimeoutRef = useRef<number | null>(null)

    function onPrefetch() {
      const now = Date.now()

      // setTimeout is not guaranteed to be precise, so we need to check the time again
      if (mouseOverStartRef.current && now - mouseOverStartRef.current >= DELAY) {
        prefetcher()
      }
    }

    function onMouseEnter() {
      mouseOverStartRef.current = Date.now()
      prefetchTimeoutRef.current = window.setTimeout(onPrefetch, DELAY)
    }

    function onMouseLeave() {
      mouseOverStartRef.current = null
      if (prefetchTimeoutRef.current) {
        clearTimeout(prefetchTimeoutRef.current)
        prefetchTimeoutRef.current = null
      }
    }

    const { to, search, hash } = splitInternalUrl(href)
    if (isAbsoluteUrl(to)) {
      return (
        <a ref={ref} href={to} {...props} onMouseEnter={onMouseEnter} onMouseLeave={onMouseLeave}>
          {children}
        </a>
      )
    }

    return (
      <Link
        ref={ref}
        to={to}
        search={search}
        hash={hash}
        replace={replace}
        preload={preload}
        {...props}
        onMouseEnter={onMouseEnter}
        onMouseLeave={onMouseLeave}
      >
        {children}
      </Link>
    )
  }
)

export default PrefetchableLink
