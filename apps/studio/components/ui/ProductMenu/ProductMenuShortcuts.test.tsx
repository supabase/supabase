import { HotkeyManager } from '@tanstack/react-hotkeys'
import { waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'

import type { ProductMenuGroup } from './ProductMenu.types'
import { ProductMenuShortcuts } from './ProductMenuShortcuts'
import { customRender } from '@/tests/lib/custom-render'
import { getAppHotkeyRegistration, getRegistrations } from '@/tests/lib/hotkeys'

afterEach(() => {
  HotkeyManager.resetInstance()
})

const menu: ProductMenuGroup[] = [
  {
    title: 'Visible',
    items: [
      {
        name: 'Tables',
        key: 'tables',
        url: '/project/ref/database/tables',
        shortcutId: 'nav.database-tables',
      },
      {
        name: 'Functions',
        key: 'functions',
        url: '/project/ref/database/functions',
        shortcutId: 'nav.database-functions',
        disabled: true,
      },
      {
        name: 'External',
        key: 'external',
        url: 'https://example.com',
        shortcutId: 'nav.database-extensions',
        isExternal: true,
      },
      {
        name: 'No shortcut',
        key: 'no-shortcut',
        url: '/project/ref/database/triggers',
      },
    ],
  },
]

const renderShortcuts = (items: ProductMenuGroup[]) =>
  customRender(<ProductMenuShortcuts menu={items} />)

describe('ProductMenuShortcuts', () => {
  it('registers visible enabled internal shortcut items', () => {
    renderShortcuts(menu)

    expect(getRegistrations().map((registration) => registration.options.appHotkeyId)).toEqual([
      'nav.database-tables',
    ])
  })

  it('navigates to the item url when the shortcut fires', async () => {
    const { router } = renderShortcuts(menu)

    getAppHotkeyRegistration('nav.database-tables')?.trigger()

    await waitFor(() => {
      expect(router.state.location.href).toBe('/project/ref/database/tables')
    })
  })

  it('registers shortcut items nested under childItems', () => {
    renderShortcuts([
      {
        title: 'Nested',
        items: [
          {
            name: 'Parent',
            key: 'parent',
            url: '/project/ref/database',
            childItems: [
              {
                name: 'Indexes',
                key: 'indexes',
                url: '/project/ref/database/indexes',
                shortcutId: 'nav.database-indexes',
              },
            ],
          },
        ],
      },
    ])

    expect(getAppHotkeyRegistration('nav.database-indexes')).toBeDefined()
  })
})
