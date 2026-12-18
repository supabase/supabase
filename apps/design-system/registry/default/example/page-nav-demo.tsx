'use client'

import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { NavMenu, NavMenuItem } from 'ui'
import { PageNav } from 'ui-patterns/PageNav'

const pages = [
  { id: 'overview', label: 'Overview' },
  { id: 'logs', label: 'Logs' },
  { id: 'settings', label: 'Settings' },
]

export default function PageNavDemo() {
  const searchParams = useSearchParams()
  const current = pages.find(({ id }) => id === searchParams.get('page-nav')) ?? pages[0]

  return (
    <PageNav>
      <NavMenu aria-label="Page navigation example">
        {pages.map(({ id, label }) => {
          const active = current.id === id
          const query = new URLSearchParams(searchParams)
          query.set('page-nav', id)

          return (
            <NavMenuItem key={id} active={active}>
              <Link
                href={`?${query}`}
                aria-current={active ? 'page' : undefined}
                prefetch={false}
                scroll={false}
              >
                {label}
              </Link>
            </NavMenuItem>
          )
        })}
      </NavMenu>
    </PageNav>
  )
}
