'use client'

import { usePathname } from 'next/navigation'
import {
  ChevronLeft,
  ChevronRight,
  CircleChevronRight,
  Lock,
  MousePointerClick,
  type LucideIcon,
} from 'lucide-react'
import {
  useRef,
  useState,
  type ComponentProps,
  type MouseEvent,
  type PropsWithChildren,
} from 'react'
import { cn } from 'ui'

import type { DropdownMenuItem, NavMenuSection } from '../Navigation.types'
import { MenuId } from './NavigationMenu'
import {
  DocsSidebarNavContext,
  useDocsSidebarNav,
  type DocsSidebarNavState,
  type SidebarLevel,
} from './DocsSidebarNavContext'
import { isActiveHref, isReferencePath, scrollIntoViewRef } from './DocsSidebarNav.utils'
import { MenuItem, MenuItemLabel } from './GlobalNavigationMenu'
import MenuIconPicker from './MenuIconPicker'
import * as NavItems from './NavigationMenu.constants'
import { isMenuLevel } from './NavigationMenu.utils'
import NavigationMenuGuideList from './NavigationMenuGuideList'
import { SidebarGroupLabel } from './SidebarGroupLabel'
import { isEnabled, isMenu, menuListsPage } from './navTree'

interface DocsSidebarNavProviderProps extends PropsWithChildren {
  menuId?: MenuId
  additionalNavItems?: Record<string, Partial<NavMenuSection>[]>
}

interface DocsSidebarNavTopProps {
  className?: string
}

interface DocsSidebarResourcesProps {
  className?: string
}

interface AriaCurrentOptions {
  href: string | undefined
  pathname: string
  isActive: boolean
}

interface LevelViewProps {
  level: SidebarLevel
}

interface ProductLinkProps extends ComponentProps<'a'> {
  item: DropdownMenuItem
  isActive: boolean
  onLevelOpen: (level: SidebarLevel) => void
}

interface GroupViewProps {
  group: DropdownMenuItem
}

interface SectionLinkProps extends ComponentProps<'a'> {
  item: DropdownMenuItem
  isActive: boolean
}

interface SectionLabelProps {
  item: DropdownMenuItem
}

interface SidebarIconProps {
  icon: string
}

const SECTIONS_LEVEL: SidebarLevel = { kind: 'sections' }

const MENU_ROW_CLASS_NAME = 'group/row -mr-0.5 -ml-2.5 w-auto px-2.5'

const RESOURCES_LABEL = 'Resources'

// the redesign changes these product icons in the sidebar only
const SIDEBAR_ICONS: Partial<Record<string, LucideIcon>> = {
  'getting-started': CircleChevronRight,
  auth: Lock,
  realtime: MousePointerClick,
}

const getGroupItems = (group: DropdownMenuItem) => (group.menuItems ?? []).flat().filter(isEnabled)

// most trees leave out their home page, so the first link the tree lacks is the overview
const getOverviewHref = (
  navItems: Record<string, unknown>,
  item: DropdownMenuItem
): string | undefined => {
  const menu = item.level ? navItems[item.level] : undefined
  if (!isMenu(menu)) return undefined
  // trees like run and manage nest every page in a group, so the check reads the whole tree
  return [item.href, menu.url].find((href) => href !== undefined && !menuListsPage(menu, href))
}

// a parent row of the page is current too, but only the page itself is the current page
const getAriaCurrent = ({
  href,
  pathname,
  isActive,
}: AriaCurrentOptions): 'page' | 'true' | undefined => {
  if (href === pathname) return 'page'
  return isActive ? 'true' : undefined
}

const useSidebarSections = () => {
  const sections = NavItems.GLOBAL_MENU_ITEMS.map(([section]) => section).filter(isEnabled)
  // resources sit in a block pinned under the list, so the list and the page levels leave them out
  const listSections = sections.filter((section) => section.label !== RESOURCES_LABEL)
  const resources = (
    sections.find((section) => section.label === RESOURCES_LABEL)?.menuItems?.flat() ?? []
  ).filter(isEnabled)

  return {
    sectionItems: listSections.flatMap((section) =>
      section.menuItems ? getGroupItems(section) : [section]
    ),
    listSections,
    // the footer keeps a fixed subset of the resources menu, because the page footer already links the changelog
    resourceItems: [
      {
        label: 'Knowledge base',
        icon: 'support',
        href: 'https://supabase.com/kb',
      } satisfies DropdownMenuItem,
      ...['/guides/resources/glossary', '/contributing'].flatMap((href) =>
        resources.filter((item) => item.href === href)
      ),
    ],
  }
}

const useDocsSidebarNavState = (
  menuId: MenuId | undefined,
  additionalNavItems: DocsSidebarNavState['additionalNavItems']
): DocsSidebarNavState => {
  const pathname = usePathname()
  const { sectionItems } = useSidebarSections()
  const navItems: Record<string, unknown> = NavItems
  // null follows the current page
  const [browseLevel, setBrowseLevel] = useState<SidebarLevel | null>(null)
  const [prevPathname, setPrevPathname] = useState(pathname)
  // ids only grow, so an element that saw an earlier change still plays the next one
  const levelChangeCount = useRef(0)
  const [levelChangeId, setLevelChangeId] = useState<number | null>(null)
  const wasControlFocused = useRef(false)

  // a new page opens its own level, so browsing from the last page resets
  if (pathname !== prevPathname) {
    setPrevPathname(pathname)
    setBrowseLevel(null)
    setLevelChangeId(null)
  }

  // menu ids can share a tree, like api and graphql, so products match on the tree
  const pageTree = menuId ? navItems[menuId] : undefined
  const treeItems = pageTree
    ? sectionItems.filter((item) => item.level && navItems[item.level] === pageTree)
    : []
  // products can nest, like terraform in deployment, so the longest link that holds the page wins
  const activeItem =
    sectionItems.find((item) => item.href === pathname) ??
    treeItems.reduce<DropdownMenuItem | undefined>(
      (longest, item) =>
        item.href &&
        pathname.startsWith(`${item.href}/`) &&
        item.href.length > (longest?.href?.length ?? 0)
          ? item
          : longest,
      undefined
    ) ??
    treeItems[0] ??
    // reference pages have no guide tree and can have versioned menu ids, so the row matches on the level
    (menuId ? sectionItems.find((item) => isMenuLevel(menuId, item.level)) : undefined) ??
    // a tree that no section lists, like resources, is a level of its own on its pages
    (isMenu(pageTree) && isActiveHref(pageTree.url, pathname)
      ? { label: pageTree.title, href: pageTree.url, level: menuId }
      : undefined)
  // most reference pages show their nav in the right rail, so the root list is their deepest level
  const hasPageLevel = activeItem && (!isReferencePath(pathname) || activeItem.hasPageNav)
  const pageLevel: SidebarLevel = hasPageLevel
    ? { kind: 'product', item: activeItem }
    : SECTIONS_LEVEL
  const level = browseLevel ?? pageLevel

  const onLevelOpen = (next: SidebarLevel) => {
    levelChangeCount.current += 1
    setLevelChangeId(levelChangeCount.current)
    // safari does not focus a clicked button, so only a change from a focused control moves focus
    wasControlFocused.current = document.activeElement !== document.body
    setBrowseLevel(next)
  }
  const levelChangeRef = (node: HTMLElement | null) => {
    if (!node || levelChangeId === null || node.dataset.levelChangeId === String(levelChangeId))
      return
    node.dataset.levelChangeId = String(levelChangeId)
    // the container can stay mounted, so a reflow lets the enter animation play again
    delete node.dataset.levelEnter
    void node.offsetWidth
    node.dataset.levelEnter = ''
    // a short level can end the scroll overflow, and chrome then keeps the last fade. a restart clears it
    for (const animation of node.closest('.docs-sidebar-scroll')?.getAnimations() ?? []) {
      animation.cancel()
      animation.play()
    }
    // a level change can unmount the focused control, so focus moves into the new level
    if (!wasControlFocused.current || document.activeElement !== document.body) return
    // a row in a hidden parent, like the phone drawer tabs, cannot take focus. jsdom has no checkVisibility
    const controls = [...node.querySelectorAll<HTMLElement>('a[href], button')].filter(
      (control) => control.checkVisibility?.() ?? getComputedStyle(control).display !== 'none'
    )
    // focus scrolls the list, so focus on the first row can hide the current row
    const target = controls.find((control) => control.hasAttribute('aria-current')) ?? controls[0]
    target?.focus()
  }

  return {
    pathname,
    level,
    isRootLevel: level.kind === 'sections',
    activeItem,
    additionalNavItems,
    onLevelOpen,
    levelChangeRef,
  }
}

// the top block sits outside the scrolling list, so both read one shared state
export const DocsSidebarNavProvider = ({
  menuId,
  additionalNavItems,
  children,
}: DocsSidebarNavProviderProps) => (
  <DocsSidebarNavContext value={useDocsSidebarNavState(menuId, additionalNavItems)}>
    {children}
  </DocsSidebarNavContext>
)

export const DocsSidebarNavTop = ({ className }: DocsSidebarNavTopProps) => {
  const { level, onLevelOpen } = useDocsSidebarNav()
  const { listSections } = useSidebarSections()
  const navClassName = cn('min-w-0 items-center pl-1', className)
  // the section list is the root, and the logo already links the docs home
  if (level.kind === 'sections') return null

  const group = listSections.find((section) => getGroupItems(section).includes(level.item))
  const parentLabel = group?.label ?? 'Home'
  const handleBackClick = () => onLevelOpen(SECTIONS_LEVEL)

  return (
    <nav aria-label="Sidebar levels" className={navClassName}>
      <button
        type="button"
        tabIndex={0}
        aria-label={`Back to ${parentLabel}`}
        onClick={handleBackClick}
        className={cn(
          'group -mx-0.5 flex h-8 min-w-0 flex-1 cursor-pointer items-center rounded-md pl-1',
          'text-sm text-foreground-light focus-inset hover:text-foreground focus-visible:text-foreground'
        )}
      >
        <TopRowIcon>
          <ChevronLeft aria-hidden className="size-4" />
        </TopRowIcon>
        <span className="min-w-0 truncate px-1">{parentLabel}</span>
      </button>
    </nav>
  )
}

export const DocsSidebarNav = ({ children }: PropsWithChildren) => {
  const { pathname, level, isRootLevel, activeItem, levelChangeRef } = useDocsSidebarNav()
  const isPageTree = level.kind === 'product' && level.item === activeItem
  const overviewHref = level.kind === 'product' ? getOverviewHref(NavItems, level.item) : undefined
  // only the start tree links a getting started guide. the other trees link the home page of a product
  const isStartTree = level.kind === 'product' && level.item.level === MenuId.GettingStarted
  const overviewLink = overviewHref ? (
    <MenuItem
      href={overviewHref}
      title={isStartTree ? 'Getting started' : 'Overview'}
      aria-current={overviewHref === pathname ? 'page' : undefined}
      className={cn(
        MENU_ROW_CLASS_NAME,
        'hidden lg:flex',
        overviewHref === pathname && 'bg-selection text-foreground'
      )}
    />
  ) : null

  return (
    <>
      {isPageTree ? null : (
        <div
          ref={levelChangeRef}
          data-has-overview={overviewLink ? '' : undefined}
          className={cn('docs-sidebar-level hidden lg:flex lg:flex-col', isRootLevel && 'lg:pt-2')}
        >
          {overviewLink}
          <LevelView level={level} />
        </div>
      )}
      <div
        ref={isPageTree ? levelChangeRef : undefined}
        data-has-overview={isPageTree && overviewLink ? '' : undefined}
        className={cn('docs-sidebar-level', isRootLevel && 'lg:pt-2', !isPageTree && 'lg:hidden')}
      >
        {isPageTree ? overviewLink : null}
        {children}
      </div>
    </>
  )
}

export const DocsSidebarResources = ({ className }: DocsSidebarResourcesProps) => {
  const pathname = usePathname()
  const { resourceItems } = useSidebarSections()

  return (
    <nav aria-label="Resources" className={cn('flex-col', className)}>
      <ul className="flex flex-col">
        {resourceItems.map((item) => {
          // footer links have no child pages, so only the exact page is current
          const isActive = item.href === pathname
          return (
            <li key={item.label}>
              <MenuItem
                href={item.href}
                aria-current={isActive ? 'page' : undefined}
                className={cn(
                  MENU_ROW_CLASS_NAME,
                  item.icon && 'pl-2',
                  isActive && 'text-foreground'
                )}
              >
                <SectionLabel item={item} />
              </MenuItem>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}

const LevelView = ({ level }: LevelViewProps) => {
  const { additionalNavItems } = useDocsSidebarNav()
  if (level.kind === 'sections') return <SectionsView />
  // the page renders this nav, so the level stays empty until its route loads
  if (level.item.hasPageNav) return null
  return (
    <NavigationMenuGuideList id={level.item.level ?? ''} additionalNavItems={additionalNavItems} />
  )
}

const SectionsView = () => {
  const { listSections } = useSidebarSections()
  const { pathname, onLevelOpen } = useDocsSidebarNav()

  return (
    <nav aria-label="Docs sections">
      <ul className="flex flex-col">
        {listSections.map((section, index) =>
          section.menuItems ? (
            <li key={section.label} className="flex flex-col gap-1">
              <SidebarGroupLabel className="pt-6 pb-1.5">{section.label}</SidebarGroupLabel>
              <GroupView group={section} />
            </li>
          ) : (
            <li
              key={section.label}
              className={cn('flex flex-col', listSections[index - 1]?.menuItems && 'mt-6')}
            >
              <ProductLink
                item={section}
                isActive={isActiveHref(section.href, pathname)}
                onLevelOpen={onLevelOpen}
              >
                <SectionLabel item={section} />
              </ProductLink>
            </li>
          )
        )}
      </ul>
    </nav>
  )
}

// the level opens on click, so the pages show before the overview route loads
const ProductLink = ({
  item,
  isActive,
  onLevelOpen,
  className,
  children,
  ...props
}: ProductLinkProps) => {
  const { pathname } = useDocsSidebarNav()
  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    // a modified click opens another tab, so this tab keeps its level
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    onLevelOpen({ kind: 'product', item })
  }

  return (
    <MenuItem
      {...props}
      href={item.href}
      aria-current={getAriaCurrent({ href: item.href, pathname, isActive })}
      onClick={handleClick}
      className={cn(
        MENU_ROW_CLASS_NAME,
        item.icon && 'pl-2',
        isActive && 'text-foreground',
        className
      )}
    >
      {children}
      <LevelChevron />
    </MenuItem>
  )
}

const GroupView = ({ group }: GroupViewProps) => {
  const { activeItem, onLevelOpen } = useDocsSidebarNav()

  return (
    <nav aria-label={group.label}>
      <ul className="flex flex-col">
        {getGroupItems(group).map((item) => {
          // the reference list has one heading, and the label above already names it
          if (!item.href) return null
          // products can share a path prefix, so only the product of this page is current
          const isActive = item === activeItem
          const currentRowRef = isActive ? scrollIntoViewRef : undefined
          // reference libraries share the level names but have no guide tree to open
          const hasGuideTree = isMenu(
            item.level ? (NavItems as Record<string, unknown>)[item.level] : undefined
          )
          return (
            <li key={`${group.label}-${item.label}`} className="flex flex-col">
              {hasGuideTree || item.hasPageNav ? (
                <ProductLink
                  ref={currentRowRef}
                  item={item}
                  isActive={isActive}
                  onLevelOpen={onLevelOpen}
                >
                  <SectionLabel item={item} />
                </ProductLink>
              ) : (
                <SectionLink ref={currentRowRef} item={item} isActive={isActive} />
              )}
            </li>
          )
        })}
      </ul>
    </nav>
  )
}

const SectionLink = ({ item, isActive, ref }: SectionLinkProps) => {
  const { pathname } = useDocsSidebarNav()

  return (
    <MenuItem
      ref={ref}
      href={item.href}
      aria-current={getAriaCurrent({ href: item.href, pathname, isActive })}
      className={cn(MENU_ROW_CLASS_NAME, item.icon && 'pl-2', isActive && 'text-foreground')}
    >
      <SectionLabel item={item} />
    </MenuItem>
  )
}

const SectionLabel = ({ item }: SectionLabelProps) => (
  <MenuItemLabel
    title={item.label}
    icon={item.icon ? <SidebarIcon icon={item.icon} /> : null}
    community={item.community}
    isNew={item.new}
    experimental={item.experimental}
  />
)

const SidebarIcon = ({ icon }: SidebarIconProps) => {
  const Icon = SIDEBAR_ICONS[icon]
  return Icon ? (
    <Icon
      aria-hidden
      className="size-4 shrink-0 text-foreground-lighter group-hover/row:text-foreground group-focus-visible/row:text-foreground"
    />
  ) : (
    <MenuIconPicker
      icon={icon}
      className="text-foreground-lighter group-hover/row:text-foreground group-focus-visible/row:text-foreground"
    />
  )
}

const LevelChevron = () => (
  <ChevronRight
    aria-hidden
    className="my-0.5 size-4 shrink-0 self-start text-foreground-muted group-hover/row:text-foreground-lighter group-focus-visible/row:text-foreground-lighter"
  />
)

const TopRowIcon = ({ children }: PropsWithChildren) => (
  <span className="flex w-6 shrink-0 justify-center text-foreground-lighter group-hover:text-foreground group-focus-visible:text-foreground">
    {children}
  </span>
)
