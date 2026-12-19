import { useHotkeys } from '@tanstack/react-hotkeys'
import { useNavigate } from '@tanstack/react-router'

import type { ProductMenuGroup, ProductMenuGroupItem } from './ProductMenu.types'
import { navigateToUrl } from '@/lib/navigation'
import { appHotkeys } from '@/state/shortcuts/appHotkeys'

interface ProductMenuShortcutsProps {
  menu: ProductMenuGroup[]
}

type ProductMenuShortcutItem = ProductMenuGroupItem & {
  shortcutId: NonNullable<ProductMenuGroupItem['shortcutId']>
}

const getShortcutItems = (items: ProductMenuGroupItem[]): ProductMenuShortcutItem[] => {
  return items.flatMap((item) => {
    const childItems = item.childItems ? getShortcutItems(item.childItems) : []

    if (!item.shortcutId || !item.url || item.disabled || item.isExternal) {
      return childItems
    }

    return [item as ProductMenuShortcutItem, ...childItems]
  })
}

export const ProductMenuShortcuts = ({ menu }: ProductMenuShortcutsProps) => {
  const navigate = useNavigate()
  const shortcutItems = menu.flatMap((group) => getShortcutItems(group.items))

  useHotkeys(
    shortcutItems.map((item) => ({
      hotkey: appHotkeys[item.shortcutId],
      callback: () => void navigateToUrl(navigate, item.url),
      options: item.shortcutId.startsWith('nav.advisors-')
        ? { meta: { name: `Go to ${item.name}` } }
        : undefined,
    }))
  )

  return null
}
