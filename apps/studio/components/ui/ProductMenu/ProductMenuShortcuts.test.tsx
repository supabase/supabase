import { HotkeyManager } from '@tanstack/react-hotkeys'
import { render } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import type { ProductMenuGroup } from './ProductMenu.types'
import { ProductMenuShortcuts } from './ProductMenuShortcuts'
import { getAppHotkeyRegistration, getRegistrations } from '@/tests/lib/hotkeys'

const { mockPush } = vi.hoisted(() => ({
  mockPush: vi.fn(),
}))

vi.mock('next/router', () => ({
  useRouter: () => ({
    push: mockPush,
  }),
}))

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

describe('ProductMenuShortcuts', () => {
  it('registers visible enabled internal shortcut items', () => {
    render(<ProductMenuShortcuts menu={menu} />)

    expect(getRegistrations().map((registration) => registration.options.appHotkeyId)).toEqual([
      'nav.database-tables',
    ])
  })

  it('navigates to the item url when the shortcut fires', () => {
    render(<ProductMenuShortcuts menu={menu} />)

    getAppHotkeyRegistration('nav.database-tables')?.trigger()

    expect(mockPush).toHaveBeenCalledWith('/project/ref/database/tables')
  })

  it('registers shortcut items nested under childItems', () => {
    render(
      <ProductMenuShortcuts
        menu={[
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
        ]}
      />
    )

    expect(getAppHotkeyRegistration('nav.database-indexes')).toBeDefined()
  })
})
