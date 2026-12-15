// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'

import { NavigationMenuGuideListItems } from './NavigationMenuGuideListItems'

const navigation = vi.hoisted(() => ({
  pathname: '/guides/replicas/overview',
  listeners: new Set<() => void>(),
}))

// the real hook reads the router, which renders memoized links again on a route change
vi.mock('~/features/IaNav', async () => {
  const { useSyncExternalStore } = await import('react')
  const subscribe = (listener: () => void) => {
    navigation.listeners.add(listener)
    return () => navigation.listeners.delete(listener)
  }
  return { useDocsPathname: () => useSyncExternalStore(subscribe, () => navigation.pathname) }
})

const MENU = {
  title: 'Database',
  items: [
    {
      name: 'Replication',
      items: [
        {
          name: 'Read Replicas',
          url: '/guides/replicas',
          items: [
            { name: 'Overview', url: '/guides/replicas/overview' },
            { name: 'Getting started', url: '/guides/replicas/getting-started' },
          ],
        },
      ],
    },
  ],
}

describe('NavigationMenuGuideListItems', () => {
  beforeAll(() => {
    Element.prototype.scrollIntoView = vi.fn()
  })

  afterEach(cleanup)

  it('opens a closed group again when the route moves to another page in it', () => {
    render(<NavigationMenuGuideListItems menu={MENU} id="database" />)
    fireEvent.click(screen.getByRole('button', { name: 'Read Replicas' }))
    expect(screen.queryByRole('link', { name: 'Getting started' })).toBeNull()

    act(() => {
      navigation.pathname = '/guides/replicas/getting-started'
      navigation.listeners.forEach((listener) => listener())
    })

    expect(screen.getByRole('link', { name: 'Getting started' })).toBeTruthy()
  })
})
