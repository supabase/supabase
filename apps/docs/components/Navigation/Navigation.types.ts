export interface NavMenu {
  [key: string]: NavMenuGroup[]
}

export interface NavMenuGroup {
  label: string
  items: NavMenuSection[]
}

export interface NavMenuSection {
  name: string
  // stable key for tests and tree builders, so copy edits don't break them
  id?: string
  url?: `/${string}` | `https://${string}`
  items: Partial<NavMenuSection>[]
  icon?: string
  hasLightIcon?: boolean
  isDarkMode?: boolean
  enabled?: boolean
  shortName?: string
}

type MenuItem = {
  label: string
  icon?: string
  href?: `/${string}` | `https://${string}`
  level?: string
  // id of the sidebar group this item opens, when its menu holds several
  group?: string
  hasLightIcon?: boolean
  community?: boolean
  new?: boolean
  experimental?: boolean
  enabled?: boolean
  hasPageNav?: boolean
}

export type DropdownMenuItem = MenuItem & {
  menuItems?: MenuItem[][]
  isOpenInSidebar?: boolean
}

export type GlobalMenuItems = DropdownMenuItem[][]

export type NavMenuConstant = Readonly<{
  title: string
  icon: string
  url?: `/${string}`
  items: ReadonlyArray<Partial<NavMenuSection>>
  enabled?: boolean
}>
