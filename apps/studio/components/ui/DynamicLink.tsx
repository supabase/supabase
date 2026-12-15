import { Link } from '@tanstack/react-router'
import { forwardRef, type ComponentProps, type ComponentPropsWithoutRef } from 'react'

import { isAbsoluteUrl, splitInternalUrl } from '@/lib/internal-url'

export interface DynamicLinkProps
  extends
    Omit<ComponentPropsWithoutRef<'a'>, 'href'>,
    Pick<ComponentProps<typeof Link>, 'replace' | 'preload'> {
  href: string
}

/**
 * Link wrapper for dynamic/untyped URL strings (e.g. paths that may include
 * query strings, hashes, `BASE_PATH`, or external origins). Splits the URL
 * via `splitInternalUrl` and renders a plain `<a>` for external URLs (or
 * same-origin URLs outside the app's basePath) and a TanStack `<Link>` for
 * internal paths.
 *
 * Prefer `@tanstack/react-router`'s `<Link>` directly when the target is a
 * known internal route so params and search stay type-checked.
 */
export const DynamicLink = forwardRef<HTMLAnchorElement, DynamicLinkProps>(function DynamicLink(
  { href, replace, preload, children, ...props },
  ref
) {
  const { to, search, hash } = splitInternalUrl(href)

  if (isAbsoluteUrl(to)) {
    return (
      <a ref={ref} href={to} {...props}>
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
    >
      {children}
    </Link>
  )
})
