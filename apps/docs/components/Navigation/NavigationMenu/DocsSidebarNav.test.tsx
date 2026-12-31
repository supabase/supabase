// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import {
  DocsSidebarNav,
  DocsSidebarNavProvider,
  DocsSidebarNavTop,
  DocsSidebarResources,
} from './DocsSidebarNav'
import { useDocsSidebarNav } from './DocsSidebarNavContext'
import { MenuId } from './NavigationMenu'
import * as NavItems from './NavigationMenu.constants'
import { getListedMenuId } from './NavigationMenu.utils'

const navigation = vi.hoisted(() => ({ pathname: '/guides/database/overview' }))

const scrollIntoView = vi.fn()

vi.mock('next/navigation', () => ({
  usePathname: () => navigation.pathname,
}))

const LevelPath = () => {
  const { level } = useDocsSidebarNav()
  return <p>{level.kind === 'sections' ? 'Home' : `Home > ${level.item.label}`}</p>
}

const sidebar = (
  menuId = getListedMenuId({ pathname: navigation.pathname, navItems: NavItems })
) => (
  <DocsSidebarNavProvider menuId={menuId}>
    <DocsSidebarNavTop />
    <DocsSidebarNav>page tree</DocsSidebarNav>
    <LevelPath />
  </DocsSidebarNavProvider>
)

const renderSidebar = (menuId?: MenuId) => render(sidebar(menuId))

describe('DocsSidebarNav', () => {
  afterEach(cleanup)

  beforeEach(() => {
    Element.prototype.scrollIntoView = scrollIntoView
    navigation.pathname = '/guides/database/overview'
  })

  it('starts at the section list when no product holds the page', () => {
    navigation.pathname = '/'

    renderSidebar(MenuId.Contributing)

    expect(screen.getByText('Home')).toBeTruthy()
    expect(screen.queryByRole('navigation', { name: 'Sidebar levels' })).toBeNull()
  })

  it('lists the sections in the order of the top nav', () => {
    navigation.pathname = '/'

    renderSidebar(MenuId.Contributing)

    const rows = screen.getByRole('navigation', { name: 'Docs sections' }).querySelector('ul')
    const sections = [...(rows?.children ?? [])].map(
      (row) => row.querySelector('nav')?.getAttribute('aria-label') ?? row.textContent
    )
    expect(sections).toEqual([
      'Start',
      'Products',
      'Develop and deploy',
      'Run and manage',
      'Self-hosting',
      'Reference',
    ])
  })

  it.each([
    ['Products', 'Auth'],
    ['Develop and deploy', 'AI tools'],
    ['Run and manage', 'Team'],
    ['Reference', 'JavaScript'],
  ])('shows the links of %s on landing under a label that is not a control', (section, link) => {
    navigation.pathname = '/'

    renderSidebar(MenuId.Contributing)

    expect(screen.getByText(section)).toBeTruthy()
    expect(screen.getByRole('link', { name: link })).toBeTruthy()
    expect(screen.queryByRole('button', { name: section })).toBeNull()
  })

  it('opens the levels of the page, with an overview link its tree leaves out', () => {
    navigation.pathname = '/guides/local-development'

    renderSidebar()

    expect(screen.getByText('Home > Local development and CLI')).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Overview' }).getAttribute('href')).toBe(
      '/guides/local-development'
    )
  })

  it('links the tree home as the overview when a group in the tree lists the product page', () => {
    navigation.pathname = '/guides/platform/performance'

    renderSidebar()

    expect(screen.getByRole('link', { name: 'Overview' }).getAttribute('href')).toBe(
      '/guides/platform'
    )
  })

  it('names the overview link getting started in the start tree, because its home page is the getting started guide', () => {
    navigation.pathname = '/guides/getting-started/architecture'

    renderSidebar()

    expect(screen.getByRole('link', { name: 'Getting started' }).getAttribute('href')).toBe(
      '/guides/getting-started'
    )
  })

  it('picks the product whose link is the page when products share a path', () => {
    navigation.pathname = '/guides/platform/backups'

    renderSidebar()

    expect(screen.getByText('Home > Backups and upgrades')).toBeTruthy()
  })

  it.each([
    ['/guides/realtime/broadcast', 'Home > Realtime'],
    ['/guides/graphql/views', 'Home > REST and GraphQL APIs'],
    ['/guides/observability/cli-logs', 'Home > Logs and monitoring'],
    ['/guides/observability/log-drains', 'Home > Logs and monitoring'],
    ['/guides/iac/terraform', 'Home > Infrastructure as code'],
  ])('opens the product whose tree holds %s', (pathname, levelPath) => {
    navigation.pathname = pathname

    renderSidebar()

    expect(screen.getByText(levelPath)).toBeTruthy()
  })

  it.each([
    ['/guides/database/replication/read-replicas', 'Home > Database'],
    ['/guides/api/rest/generating-types', 'Home > Local development and CLI'],
  ])('opens %s in the section whose tree lists it', (pathname, levelPath) => {
    navigation.pathname = pathname

    renderSidebar()

    expect(screen.getByText(levelPath)).toBeTruthy()
  })

  it('marks only the product of the page as current when products share a path', () => {
    navigation.pathname = '/guides/platform/backups'

    renderSidebar()
    fireEvent.click(screen.getByRole('button', { name: 'Back to Run and manage' }))

    const currentLinks = screen
      .getAllByRole('link')
      .filter((link) => link.getAttribute('aria-current') === 'page')
    expect(currentLinks.map((link) => link.textContent)).toEqual(['Backups and upgrades'])
  })

  it('keeps the level when a modified click opens a product in another tab', () => {
    renderSidebar()
    fireEvent.click(screen.getByRole('button', { name: 'Back to Products' }))

    fireEvent.click(screen.getByRole('link', { name: 'Auth' }), { metaKey: true })

    expect(screen.getByText('Home')).toBeTruthy()
  })

  it('links the resources home when the tree lists only the glossary', () => {
    navigation.pathname = '/guides/resources/glossary'

    renderSidebar()

    expect(screen.getByRole('link', { name: 'Overview' }).getAttribute('href')).toBe(
      '/guides/resources'
    )
  })

  it('names the resources level after its tree on the resources home', () => {
    navigation.pathname = '/guides/resources'

    renderSidebar()

    expect(screen.getByText('Home > Resources')).toBeTruthy()
  })

  it('opens the levels of the new page after browsing away from the last one', () => {
    const { rerender } = renderSidebar()
    fireEvent.click(screen.getByRole('button', { name: 'Back to Products' }))

    navigation.pathname = '/guides/auth'
    rerender(sidebar())

    expect(screen.getByText('Home > Auth')).toBeTruthy()
  })

  it('adds no overview link when the tree already lists the home page', () => {
    navigation.pathname = '/guides/realtime'

    renderSidebar()

    expect(screen.queryByRole('link', { name: 'Overview' })).toBeNull()
  })

  it('names the group of the product in the back link to the root list', () => {
    navigation.pathname = '/guides/local-development'

    renderSidebar()
    fireEvent.click(screen.getByRole('button', { name: 'Back to Develop and deploy' }))

    expect(screen.getByText('Home')).toBeTruthy()
  })

  it('moves keyboard focus to the current row when the focused back button goes away', () => {
    renderSidebar()
    const backButton = screen.getByRole('button', { name: 'Back to Products' })

    backButton.focus()
    fireEvent.click(backButton)

    expect(backButton.isConnected).toBe(false)
    expect(document.activeElement).toBe(screen.getByRole('link', { name: 'Database' }))
  })

  it('links a product row to its overview and opens its pages', () => {
    renderSidebar()

    fireEvent.click(screen.getByRole('button', { name: 'Back to Products' }))
    const authRow = screen.getByRole('link', { name: 'Auth' })
    fireEvent.click(authRow)

    expect(authRow.getAttribute('href')).toBe('/guides/auth')
    expect(screen.getByRole('navigation', { name: 'Auth' })).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Password-based' })).toBeTruthy()
  })

  it.each(['/reference', '/reference/javascript'])('keeps %s on the root list', (pathname) => {
    navigation.pathname = pathname

    renderSidebar()

    expect(screen.getByText('Home')).toBeTruthy()
    expect(screen.getByRole('link', { name: 'JavaScript' })).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Database' })).toBeTruthy()
  })

  it.each([
    ['/reference/server/introduction', MenuId.RefServerV1, '/reference/server'],
    ['/reference/cli/supabase-login', MenuId.RefCli, '/reference/cli/introduction'],
  ])(
    'marks the library of %s as current in the reference list and scrolls to it',
    (pathname, menuId, libraryHref) => {
      navigation.pathname = pathname

      renderSidebar(menuId)

      const currentLinks = screen
        .getAllByRole('link')
        .filter((link) => link.hasAttribute('aria-current'))
      expect(currentLinks.map((link) => link.getAttribute('href'))).toEqual([libraryHref])
      expect(scrollIntoView.mock.contexts).toContain(currentLinks[0])
    }
  )

  it('opens a reference with its nav in the sidebar as a level under the root list', () => {
    navigation.pathname = '/reference/api/introduction'

    renderSidebar(MenuId.RefApi)

    expect(screen.getByText('Home > Management API')).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Back to Reference' })).toBeTruthy()
    expect(screen.getByText('page tree')).toBeTruthy()
    expect(screen.queryByRole('link', { name: 'JavaScript' })).toBeNull()
  })

  it('puts the knowledge base first in the footer and leaves out the changelog', () => {
    render(<DocsSidebarResources />)

    const footerLinks = screen.getAllByRole('link')
    expect(footerLinks[0].getAttribute('href')).toBe('https://supabase.com/kb')
    expect(footerLinks.map((link) => link.textContent)).not.toContain('Changelog')
  })

  it.each([
    ['/guides/resources', []],
    ['/guides/resources/glossary', ['Glossary']],
  ])('marks a footer link current only on its own page (%s)', (pathname, currentLabels) => {
    navigation.pathname = pathname

    render(<DocsSidebarResources />)

    const currentLinks = screen
      .getAllByRole('link')
      .filter((link) => link.getAttribute('aria-current') === 'page')
    expect(currentLinks.map((link) => link.textContent)).toEqual(currentLabels)
  })
})
