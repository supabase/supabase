// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import { PageCrumbs, PageCrumbsProvider } from '~/layouts/PageCrumbs'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { HeaderBreadcrumbs } from './HeaderBreadcrumbs'

const navigation = vi.hoisted(() => ({ pathname: '/guides/auth/passwords' }))

vi.mock('next/navigation', () => ({
  usePathname: () => navigation.pathname,
  useRouter: () => ({ push: vi.fn() }),
}))

const getCurrentCrumbNames = () =>
  [
    ...screen
      .getByRole('navigation', { name: 'Breadcrumb' })
      .querySelectorAll('[aria-current="page"]'),
  ].map((crumb) => crumb.textContent)

describe('HeaderBreadcrumbs', () => {
  afterEach(cleanup)

  it('marks only the crumb of this page as current', () => {
    navigation.pathname = '/guides/auth/passwords'

    render(<HeaderBreadcrumbs />)

    expect(getCurrentCrumbNames()).toEqual(['Password-based'])
  })

  it('links a group crumb to its overview page', () => {
    navigation.pathname = '/guides/database/supavisor'

    render(<HeaderBreadcrumbs />)

    const groupLink = screen.getByRole('link', { name: 'Connection pooling' })
    expect(groupLink.getAttribute('href')).toBe(
      '/guides/database/connecting-to-postgres/pooling-and-limits'
    )
    expect(getCurrentCrumbNames()).toEqual(['Supavisor'])
  })

  it('shows the group as the current crumb on its overview page', () => {
    navigation.pathname = '/guides/database/replication'

    render(<HeaderBreadcrumbs />)

    expect(getCurrentCrumbNames()).toEqual(['Database replication'])
    expect(screen.queryByText('Overview')).toBeNull()
  })

  it.each(['/reference/javascript', '/reference/javascript/select'])(
    'marks no crumb as current on %s, because every section url gets the same html',
    (pathname) => {
      navigation.pathname = pathname

      render(<HeaderBreadcrumbs />)

      expect(getCurrentCrumbNames()).toEqual([])
    }
  )

  it('shows the crumbs of a page outside the nav tree', () => {
    navigation.pathname = '/reference-beta/server/server-ident'

    render(
      <PageCrumbsProvider>
        <HeaderBreadcrumbs />
        <PageCrumbs
          crumbs={[
            { name: 'Reference', url: '/reference-beta' },
            { name: 'Server', url: '/reference-beta/server' },
            { name: 'ident', url: '/reference-beta/server/server-ident' },
          ]}
        />
      </PageCrumbsProvider>
    )

    expect(screen.getByRole('link', { name: 'Server' }).getAttribute('href')).toBe(
      '/reference-beta/server'
    )
    expect(getCurrentCrumbNames()).toEqual(['ident'])
  })
})
