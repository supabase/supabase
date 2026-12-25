// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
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

vi.mock('next/navigation', () => ({
  usePathname: () => navigation.pathname,
}))

const LevelDepth = () => <p>{`depth ${useDocsSidebarNav().stack.length}`}</p>

const sidebar = (
  menuId = getListedMenuId({ pathname: navigation.pathname, navItems: NavItems })
) => (
  <DocsSidebarNavProvider menuId={menuId}>
    <DocsSidebarNavTop />
    <DocsSidebarNav>page tree</DocsSidebarNav>
    <LevelDepth />
  </DocsSidebarNavProvider>
)

const renderSidebar = (menuId?: MenuId) => render(sidebar(menuId))

describe('DocsSidebarNav', () => {
  afterEach(() => {
    cleanup()
    vi.useRealTimers()
  })

  beforeEach(() => {
    navigation.pathname = '/guides/database/overview'
  })

  it('starts at the section list when no product holds the page', () => {
    navigation.pathname = '/'

    renderSidebar(MenuId.Contributing)

    expect(screen.getByText('depth 1')).toBeTruthy()
    expect(screen.queryByRole('navigation', { name: 'Sidebar levels' })).toBeNull()
  })

  it('lists the products of a section on hover', () => {
    navigation.pathname = '/'
    vi.useFakeTimers()

    renderSidebar(MenuId.Contributing)
    fireEvent.pointerMove(screen.getByRole('button', { name: 'Products' }), {
      pointerType: 'mouse',
    })
    act(() => vi.advanceTimersByTime(1000))

    expect(screen.getByRole('link', { name: 'Auth' }).getAttribute('href')).toBe('/guides/auth')
  })

  it('opens no product card on keyboard focus', () => {
    navigation.pathname = '/'
    vi.useFakeTimers()

    renderSidebar(MenuId.Contributing)
    act(() => screen.getByRole('button', { name: 'Products' }).focus())
    act(() => vi.advanceTimersByTime(1000))

    expect(screen.queryByRole('link', { name: 'Auth' })).toBeNull()
  })

  it('announces no menu on a section row, because a click opens the level of the section', () => {
    navigation.pathname = '/'

    renderSidebar(MenuId.Contributing)

    expect(screen.getByRole('button', { name: 'Products' }).hasAttribute('aria-expanded')).toBe(
      false
    )
  })

  it('lists Reference with the other sections and opens it with a way back', () => {
    navigation.pathname = '/'

    renderSidebar(MenuId.Contributing)
    fireEvent.click(screen.getByRole('button', { name: 'Reference' }))

    expect(screen.getByRole('button', { name: 'Reference, back to Home' })).toBeTruthy()
    expect(screen.getByRole('link', { name: 'JavaScript' })).toBeTruthy()
  })

  it('opens the levels of the page, with an overview link its tree leaves out', () => {
    navigation.pathname = '/guides/local-development'

    renderSidebar()

    expect(
      screen.getByRole('button', { name: 'Local development and CLI, back to Develop and deploy' })
    ).toBeTruthy()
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

    expect(
      screen.getByRole('button', { name: 'Backups and upgrades, back to Run and manage' })
    ).toBeTruthy()
  })

  it.each([
    ['/guides/realtime/broadcast', 'Realtime, back to Products'],
    ['/guides/graphql/views', 'REST and GraphQL APIs, back to Products'],
    ['/guides/observability/cli-logs', 'Logs and monitoring, back to Run and manage'],
    ['/guides/observability/log-drains', 'Logs and monitoring, back to Run and manage'],
    ['/guides/iac/terraform', 'Infrastructure as code, back to Develop and deploy'],
  ])('opens the product whose tree holds %s', (pathname, backButtonName) => {
    navigation.pathname = pathname

    renderSidebar()

    expect(screen.getByRole('button', { name: backButtonName })).toBeTruthy()
  })

  it.each([
    ['/guides/database/replication/read-replicas', 'Database, back to Products'],
    ['/guides/api/rest/generating-types', 'Local development and CLI, back to Develop and deploy'],
  ])('opens %s in the section whose tree lists it', (pathname, backButtonName) => {
    navigation.pathname = pathname

    renderSidebar()

    expect(screen.getByRole('button', { name: backButtonName })).toBeTruthy()
  })

  it('marks only the product of the page as current when products share a path', () => {
    navigation.pathname = '/guides/platform/backups'

    renderSidebar()
    fireEvent.click(
      screen.getByRole('button', { name: 'Backups and upgrades, back to Run and manage' })
    )

    const currentLinks = screen
      .getAllByRole('link')
      .filter((link) => link.getAttribute('aria-current') === 'page')
    expect(currentLinks.map((link) => link.textContent)).toEqual(['Backups and upgrades'])
  })

  it('keeps the level when a modified click opens a product in another tab', () => {
    renderSidebar()
    fireEvent.click(screen.getByRole('button', { name: 'Database, back to Products' }))

    fireEvent.click(screen.getByRole('link', { name: 'Auth' }), { metaKey: true })

    expect(screen.getByRole('button', { name: 'Products, back to Home' })).toBeTruthy()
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

    expect(screen.getByRole('button', { name: 'Resources, back to Home' })).toBeTruthy()
  })

  it('opens the levels of the new page after browsing away from the last one', () => {
    const { rerender } = renderSidebar()
    fireEvent.click(screen.getByRole('button', { name: 'Database, back to Products' }))

    navigation.pathname = '/guides/auth'
    rerender(sidebar())

    expect(screen.getByRole('button', { name: 'Auth, back to Products' })).toBeTruthy()
  })

  it('adds no overview link when the tree already lists the home page', () => {
    navigation.pathname = '/guides/realtime'

    renderSidebar()

    expect(screen.queryByRole('link', { name: 'Overview' })).toBeNull()
  })

  it('goes back one level and names the level it goes to', () => {
    renderSidebar()

    fireEvent.click(screen.getByRole('button', { name: 'Database, back to Products' }))

    expect(screen.getByText('depth 2')).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Products, back to Home' })).toBeTruthy()
  })

  it('keeps keyboard focus in the sidebar when the focused back button goes away', () => {
    renderSidebar()
    fireEvent.click(screen.getByRole('button', { name: 'Database, back to Products' }))
    const backButton = screen.getByRole('button', { name: 'Products, back to Home' })

    backButton.focus()
    fireEvent.click(backButton)

    expect(backButton.isConnected).toBe(false)
    expect(document.activeElement).not.toBe(document.body)
  })

  it('links a product row to its overview and opens its pages', () => {
    renderSidebar()

    fireEvent.click(screen.getByRole('button', { name: 'Database, back to Products' }))
    const authRow = screen.getByRole('link', { name: 'Auth' })
    fireEvent.click(authRow)

    expect(authRow.getAttribute('href')).toBe('/guides/auth')
    expect(screen.getByRole('link', { name: 'Password-based' })).toBeTruthy()
  })

  it('opens reference pages on the reference list with a way back to the sections', () => {
    navigation.pathname = '/reference/javascript'

    renderSidebar()

    expect(screen.getByText('depth 2')).toBeTruthy()
    expect(screen.getByRole('link', { name: 'JavaScript' })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Reference, back to Home' })).toBeTruthy()
  })

  it.each([
    ['/reference/server/introduction', MenuId.RefServerV1, '/reference/server'],
    ['/reference/cli/supabase-login', MenuId.RefCli, '/reference/cli/introduction'],
  ])(
    'marks the library of %s as current in the reference list',
    (pathname, menuId, libraryHref) => {
      navigation.pathname = pathname

      renderSidebar(menuId)

      const currentLinks = screen
        .getAllByRole('link')
        .filter((link) => link.hasAttribute('aria-current'))
      expect(currentLinks.map((link) => link.getAttribute('href'))).toEqual([libraryHref])
    }
  )

  it('marks a reference with one html the same way on the library path and a section url', () => {
    const getJavaScriptMarks = (pathname: string) => {
      navigation.pathname = pathname
      renderSidebar(MenuId.RefJavaScriptV2)
      const marks = screen
        .getAllByRole('link', { name: 'JavaScript' })
        .map((link) => link.getAttribute('aria-current'))
      cleanup()
      return marks
    }

    expect(getJavaScriptMarks('/reference/javascript')).toEqual(
      getJavaScriptMarks('/reference/javascript/select')
    )
  })

  it('opens a reference with its nav in the sidebar as a level under the reference list', () => {
    navigation.pathname = '/reference/api/introduction'

    renderSidebar(MenuId.RefApi)

    expect(screen.getByRole('button', { name: 'Management API, back to Reference' })).toBeTruthy()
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
