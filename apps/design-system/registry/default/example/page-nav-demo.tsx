'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { NavMenu, NavMenuItem } from 'ui'
import { PageNav } from 'ui-patterns/PageNav'

const pages = [
  { href: '/docs/ui-patterns/navigation', label: 'Navigation' },
  { href: '/docs/fragments/page-nav', label: 'Page Nav' },
]

export default function PageNavDemo() {
  const pathname = usePathname()

  return (
    <PageNav>
      <NavMenu aria-label="Navigation examples">
        {pages.map(({ href, label }) => (
          <NavMenuItem key={href} active={pathname === href}>
            <Link href={href} aria-current={pathname === href ? 'page' : undefined}>
              {label}
            </Link>
          </NavMenuItem>
        ))}
      </NavMenu>
    </PageNav>
  )
}
