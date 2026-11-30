import { useHotkeys } from '@tanstack/react-hotkeys'
import { useRouter } from 'next/router'

import type { ProductMenuGroup, ProductMenuGroupItem } from './ProductMenu.types'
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
  const router = useRouter()
  const shortcutItems = menu.flatMap((group) => getShortcutItems(group.items))

  useHotkeys(
    shortcutItems.map((item) => ({
      hotkey: appHotkeys[item.shortcutId],
      callback: () => router.push(item.url),
      options: item.shortcutId.startsWith('nav.advisors-')
        ? { meta: { name: `Go to ${item.name}` } }
        : undefined,
    }))
  )

  return null
}
