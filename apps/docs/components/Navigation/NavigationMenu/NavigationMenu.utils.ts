'use client'

import type { GlobalMenuItems } from '~/components/Navigation/Navigation.types'
import { MenuId } from '~/components/Navigation/NavigationMenu/NavigationMenu'
import type { ICommonItem } from '~/components/reference/Reference.types'
import type { Json } from '~/features/helpers.types'
import { menuListsPage } from '~/components/Navigation/NavigationMenu/navTree'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'

import { menuState } from '../../../hooks/useMenuState'

interface ListedMenuIdOptions {
  pathname: string
  navItems: Record<string, unknown>
}

export function getPathWithoutHash(relativePath: string) {
  return new URL(relativePath, 'http://placeholder').pathname
}

/**
 * Recursively filter common sections and their sub items based on
 * what is available in their spec
 */
export function deepFilterSections<T extends ICommonItem>(
  sections: T[],
  specFunctionIds: string[]
): T[] {
  return sections
    .filter(
      (section) =>
        section.type === 'category' ||
        section.type === 'markdown' ||
        specFunctionIds.includes(section.id)
    )
    .flatMap((section) => {
      if ('items' in section) {
        const items = deepFilterSections(section.items, specFunctionIds)

        // Only include this category (heading) if it has subitems
        if (items.length > 0) {
          return {
            ...section,
            items,
          }
        }

        return []
      }
      return section
    })
}

/**
 * Imports common sections file dynamically.
 *
 * Dynamic imports allow for code splitting which
 * dramatically reduces app bundle size.
 *
 * See https://webpack.js.org/api/module-methods/#dynamic-expressions-in-import
 */
export function useCommonSections(
  commonSectionsFile: string,
  { enabled = true }: { enabled: boolean }
) {
  const [commonSections, setCommonSections] = useState<ICommonItem[]>()

  useEffect(() => {
    async function fetchCommonSections() {
      // turbopack ignores webpackInclude, so the static prefix and suffix limit which spec files get bundled
      const [, name] = commonSectionsFile.match(/^common-(.+)\.json$/) ?? []
      const commonSections = await import(
        /* webpackMode: "lazy" */
        `~/spec/common-${name}.json`
      )
      setCommonSections(commonSections.default)
    }
    fetchCommonSections()
  }, [commonSectionsFile])

  if (!enabled) {
    return null
  }

  return commonSections
}

/**
 * Imports spec file dynamically.
 *
 * Dynamic imports allow for code splitting which
 * dramatically reduces app bundle size.
 *
 * See https://webpack.js.org/api/module-methods/#dynamic-expressions-in-import
 */
export function useSpec(specFile?: string) {
  const [spec, setSpec] = useState<Json>()

  useEffect(() => {
    if (!specFile) {
      return
    }
    async function fetchSpec() {
      // turbopack ignores webpackInclude, so the static prefix and suffix limit which spec files get bundled
      const [, name] = specFile?.match(/^supabase_(.+)\.yml$/) ?? []
      const spec = await import(
        /* webpackMode: "lazy" */
        `~/spec/supabase_${name}.yml`
      )
      setSpec(spec.default)
    }
    fetchSpec()
  }, [specFile])

  return spec
}

export const getMenuId = (pathname: string | null) => {
  pathname = (pathname ??= '').replace(/^\/guides\//, '')

  switch (true) {
    case pathname.startsWith('ai') && !pathname.startsWith('ai-tools'):
      return MenuId.Ai
    case pathname.startsWith('api'):
      return MenuId.Api
    case pathname.startsWith('auth'):
      return MenuId.Auth
    case pathname.startsWith('cron'):
      return MenuId.Cron
    case pathname.startsWith('database'):
      return MenuId.Database
    case pathname.startsWith('deployment'):
      return MenuId.Deployment
    case pathname.startsWith('functions'):
      return MenuId.Functions
    case pathname.startsWith('getting-started'):
      return MenuId.GettingStarted
    case pathname.startsWith('graphql'):
      return MenuId.Graphql
    case pathname.startsWith('iac'):
      return MenuId.Iac
    case pathname.startsWith('integrations'):
      return MenuId.Integrations
    case pathname.startsWith('local-development'):
      return MenuId.LocalDevelopment
    case pathname.startsWith('ai-tools'):
      return MenuId.AiTools
    case pathname.startsWith('observability'):
      return MenuId.Telemetry
    case pathname.startsWith('platform'):
      return MenuId.Platform
    case pathname.startsWith('queues'):
      return MenuId.Queues
    case pathname.startsWith('realtime'):
      return MenuId.Realtime
    case pathname.startsWith('resources'):
      return MenuId.Resources
    case pathname.startsWith('security'):
      return MenuId.Security
    case pathname.startsWith('self-hosting'):
      return MenuId.SelfHosting
    case pathname.startsWith('storage'):
      return MenuId.Storage
    case pathname.startsWith('/contributing'):
      return MenuId.Contributing
    default:
      return MenuId.GettingStarted
  }
}

// some trees list pages outside their url prefix, so the tree that lists the page wins
export const getListedMenuId = ({ pathname, navItems }: ListedMenuIdOptions): MenuId => {
  const prefixMenuId = getMenuId(pathname)
  return (
    [prefixMenuId, ...Object.values(MenuId)].find((menuId) =>
      menuListsPage(navItems[menuId], pathname)
    ) ?? prefixMenuId
  )
}

export const useCloseMenuOnRouteChange = () => {
  const pathname = usePathname()

  useEffect(() => {
    menuState.setMenuMobileOpen(false)
  }, [pathname])
}

// a versioned menu id such as reference_javascript_v2 belongs to the reference_javascript level
export const isMenuLevel = (menuId: string, level: string | undefined): boolean =>
  !!level && menuId.replace(/_v\d+$/, '') === level

// the top-level group that holds a section: start itself, or the group that links to it
export const getMenuGroupLabel = (menuId: string, menuItems: GlobalMenuItems): string | undefined =>
  menuItems.find(
    ([section]) =>
      section.enabled !== false &&
      (isMenuLevel(menuId, section.level) ||
        section.menuItems?.some((group) => group.some((item) => isMenuLevel(menuId, item.level))))
  )?.[0].label

// the top bar has no menu id, so it finds the group by its links
export const getMenuGroupLabelByPath = ({
  menu,
  pathname,
}: {
  menu: GlobalMenuItems
  pathname: string
}): string | undefined =>
  menu.find(
    ([section]) =>
      section.enabled !== false &&
      [section.href, ...(section.menuItems?.flat().map((item) => item.href) ?? [])].some(
        (href) =>
          !!href &&
          (pathname === href || pathname.startsWith(`${href}/`) || href.startsWith(`${pathname}/`))
      )
  )?.[0].label
