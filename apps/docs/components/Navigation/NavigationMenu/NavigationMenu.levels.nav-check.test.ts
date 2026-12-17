import { describe, expect, it } from 'vitest'

import type { GlobalMenuItems } from '../Navigation.types'
import * as navItems from './NavigationMenu.constants'

const MAX_ITEMS = 9

// key is the group's id when it has one, so copy edits don't break allowlist entries
type Level = { key: string; size: number }
type NavNode = { id?: string; name?: string; enabled?: boolean; items?: NavNode[] }

// count only what renders: disabled items and their subtrees are hidden
const isRendered = (item: { enabled?: boolean }) => item.enabled !== false

function sidebarLevels(path: string, allItems: NavNode[], id?: string): Level[] {
  const items = allItems.filter((item) => isRendered(item))

  return [
    { key: id ?? path, size: items.length },
    ...items.flatMap((item) =>
      item.items?.length ? sidebarLevels(`${path} > ${item.name}`, item.items, item.id) : []
    ),
  ]
}

function topNavLevels(allSections: GlobalMenuItems): Level[] {
  const menu = allSections.filter(([item]) => isRendered(item))

  return [
    { key: 'Top nav', size: menu.length },
    ...menu.flatMap(([item]) =>
      (item.menuItems ?? []).map((column, index) => ({
        key: `Top nav > ${item.label} > column ${index + 1}`,
        size: column.filter((columnItem) => isRendered(columnItem)).length,
      }))
    ),
  ]
}

function oversizedLevels(navItems: Record<string, unknown>): string[] {
  // A sidebar shared by several URL prefixes is exported under each name.
  const sidebars = new Set(
    Object.values(navItems).filter(
      (value): value is { title: string; items: NavNode[] } =>
        typeof value === 'object' &&
        value !== null &&
        'title' in value &&
        Array.isArray((value as { items?: unknown }).items)
    )
  )

  return [
    ...topNavLevels(navItems.GLOBAL_MENU_ITEMS as GlobalMenuItems),
    ...[...sidebars].flatMap((sidebar) => sidebarLevels(sidebar.title, sidebar.items)),
  ]
    .filter((level) => level.size > MAX_ITEMS)
    .map((level) => level.key)
}

// Levels allowed 10 or more items, such as a list of peers like quickstarts or providers.
const ALLOWLIST = [
  'auth-social-sign-in',
  'fdw-apps-and-apis',
  'fdw-databases-and-warehouses',
  'start-javascript-and-typescript',
  'start-web-app-tutorials',
  'Top nav > Reference > column 1',
]

describe('navigation level size', () => {
  it('has no level with 10 or more items outside the allowlist', () => {
    expect(oversizedLevels(navItems).sort()).toEqual([...ALLOWLIST].sort())
  })
})
