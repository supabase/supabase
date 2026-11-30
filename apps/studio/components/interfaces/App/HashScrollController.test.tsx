import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  Outlet,
  RouterProvider,
  type AnyRouter,
} from '@tanstack/react-router'
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { useState, type ReactNode } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import {
  HASH_LAYOUT_SETTLE_TIMEOUT_MS,
  HASH_TARGET_MOUNT_TIMEOUT_MS,
  HashScrollController,
} from './HashScrollController'
import { parseSearch, stringifySearch } from '@/lib/router-search-params'

type ControlledResizeObserver = {
  instances: Array<{
    callback: ResizeObserverCallback
    observed: Element[]
    disconnected: boolean
  }>
  triggerAll: () => void
}

const installControlledResizeObserver = (): ControlledResizeObserver => {
  const state: ControlledResizeObserver = {
    instances: [],
    triggerAll: () => {
      for (const instance of state.instances) {
        if (instance.disconnected) continue
        instance.callback([], {} as ResizeObserver)
      }
    },
  }

  window.ResizeObserver = class MockResizeObserver {
    private entry: ControlledResizeObserver['instances'][number]

    constructor(callback: ResizeObserverCallback) {
      this.entry = { callback, observed: [], disconnected: false }
      state.instances.push(this.entry)
    }

    observe(target: Element) {
      this.entry.observed.push(target)
    }

    unobserve(target: Element) {
      this.entry.observed = this.entry.observed.filter((el) => el !== target)
    }

    disconnect() {
      this.entry.disconnected = true
    }
  }

  return state
}

const setReducedMotion = (matches: boolean) => {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    configurable: true,
    value: vi.fn().mockImplementation((query: string) => ({
      matches: query === '(prefers-reduced-motion: reduce)' ? matches : false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  })
}

async function renderWithRouter({
  initialUrl = '/other',
  children,
}: {
  initialUrl?: string
  children: ReactNode
}) {
  const rootRoute = createRootRoute({
    component: () => (
      <>
        <HashScrollController />
        <Outlet />
      </>
    ),
  })
  const pageRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/page',
    component: () => <>{children}</>,
  })
  const otherRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/other',
    component: () => <div id="other-target">Other</div>,
  })
  const router = createRouter({
    routeTree: rootRoute.addChildren([pageRoute, otherRoute]),
    history: createMemoryHistory({ initialEntries: [initialUrl] }),
    scrollRestoration: true,
    defaultHashScrollIntoView: false,
    parseSearch,
    stringifySearch,
  })

  await act(() => router.load())
  const result = render(<RouterProvider router={router} />)
  return { ...result, router }
}

describe('HashScrollController', () => {
  const originalResizeObserver = window.ResizeObserver
  const originalMatchMedia = window.matchMedia
  let scrollIntoViewSpy: ReturnType<typeof vi.spyOn>

  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
    setReducedMotion(false)
    scrollIntoViewSpy = vi
      .spyOn(window.HTMLElement.prototype, 'scrollIntoView')
      .mockImplementation(() => {})
  })

  afterEach(() => {
    vi.useRealTimers()
    scrollIntoViewSpy.mockRestore()
    window.ResizeObserver = originalResizeObserver
    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      configurable: true,
      value: originalMatchMedia,
    })
  })

  it('scrolls smoothly to an immediately mounted hash target on navigation', async () => {
    const { router } = await renderWithRouter({
      children: <section id="sms-mfa">SMS MFA</section>,
    })

    await act(() => router.navigate<AnyRouter, string>({ to: '/page', hash: 'sms-mfa' }))

    expect(scrollIntoViewSpy).toHaveBeenCalledTimes(1)
    expect(scrollIntoViewSpy).toHaveBeenLastCalledWith({
      behavior: 'smooth',
      block: 'start',
    })
    expect(scrollIntoViewSpy.mock.instances[0]).toBe(document.getElementById('sms-mfa'))
  })

  it('uses instant scrolling when prefers-reduced-motion is enabled', async () => {
    setReducedMotion(true)

    const { router } = await renderWithRouter({
      children: <section id="sms-mfa">SMS MFA</section>,
    })

    await act(() => router.navigate<AnyRouter, string>({ to: '/page', hash: 'sms-mfa' }))

    expect(scrollIntoViewSpy).toHaveBeenCalledTimes(1)
    expect(scrollIntoViewSpy).toHaveBeenLastCalledWith({
      behavior: 'instant',
      block: 'start',
    })
  })

  it('waits for an asynchronously mounted target and scrolls as soon as it appears', async () => {
    const AsyncPage = () => {
      const [ready, setReady] = useState(false)
      return (
        <div>
          <button type="button" tabIndex={0} onClick={() => setReady(true)}>
            Finish loading
          </button>
          {ready ? <section id="sms-mfa">SMS MFA</section> : <div>Loading skeleton</div>}
        </div>
      )
    }

    await renderWithRouter({
      initialUrl: '/page#sms-mfa',
      children: <AsyncPage />,
    })

    expect(scrollIntoViewSpy).not.toHaveBeenCalled()

    // Triggering a click (without pointerdown) flips local state the way a finished
    // React Query response replaces a skeleton with the target section.
    fireEvent.click(screen.getByRole('button', { name: 'Finish loading' }))

    await waitFor(() => expect(scrollIntoViewSpy).toHaveBeenCalledTimes(1))
    expect(scrollIntoViewSpy).toHaveBeenLastCalledWith({
      behavior: 'smooth',
      block: 'start',
    })
    expect(scrollIntoViewSpy.mock.instances[0]).toBe(document.getElementById('sms-mfa'))
  })

  it('does not scroll once the user interacts before an async target mounts', async () => {
    const AsyncPage = () => {
      const [ready, setReady] = useState(false)
      return (
        <div>
          <button type="button" tabIndex={0} onClick={() => setReady(true)}>
            Finish loading
          </button>
          {ready ? <section id="sms-mfa">SMS MFA</section> : <div>Loading skeleton</div>}
        </div>
      )
    }

    await renderWithRouter({
      initialUrl: '/page#sms-mfa',
      children: <AsyncPage />,
    })

    fireEvent.wheel(window)
    fireEvent.click(screen.getByRole('button', { name: 'Finish loading' }))

    await act(async () => {
      await Promise.resolve()
    })
    expect(scrollIntoViewSpy).not.toHaveBeenCalled()
  })

  it('stops observing after the mount timeout if the target never renders', async () => {
    const AsyncPage = () => {
      const [ready, setReady] = useState(false)
      return (
        <div>
          <button type="button" tabIndex={0} onClick={() => setReady(true)}>
            Mount late
          </button>
          {ready && <section id="late-target">Late</section>}
        </div>
      )
    }

    await renderWithRouter({
      initialUrl: '/page#late-target',
      children: <AsyncPage />,
    })

    await act(() => vi.advanceTimersByTimeAsync(HASH_TARGET_MOUNT_TIMEOUT_MS + 100))

    fireEvent.click(screen.getByRole('button', { name: 'Mount late' }))
    await act(async () => {
      await Promise.resolve()
    })
    expect(scrollIntoViewSpy).not.toHaveBeenCalled()
  })

  it('re-aligns instantly only when layout above the target shifts during the settle window', async () => {
    const resizeObserver = installControlledResizeObserver()
    let targetTop = 400
    const getRectSpy = vi
      .spyOn(window.HTMLElement.prototype, 'getBoundingClientRect')
      .mockImplementation(function (this: HTMLElement) {
        const top = this.id === 'compute' ? targetTop : 0
        return {
          top,
          bottom: top + 100,
          left: 0,
          right: 100,
          width: 100,
          height: 100,
          x: 0,
          y: top,
          toJSON: () => {},
        } as DOMRect
      })

    try {
      const { router } = await renderWithRouter({
        children: (
          <main style={{ overflowY: 'auto' }}>
            <div id="page-body">
              <section id="compute">Compute</section>
            </div>
          </main>
        ),
      })

      await act(() => router.navigate<AnyRouter, string>({ to: '/page', hash: 'compute' }))

      expect(scrollIntoViewSpy).toHaveBeenCalledTimes(1)
      expect(scrollIntoViewSpy).toHaveBeenLastCalledWith({
        behavior: 'smooth',
        block: 'start',
      })

      // Initial ResizeObserver notification at the same offset must not interrupt smooth scroll.
      resizeObserver.triggerAll()
      expect(scrollIntoViewSpy).toHaveBeenCalledTimes(1)

      // Layout shift above the target triggers an instant re-alignment.
      targetTop = 650
      resizeObserver.triggerAll()
      expect(scrollIntoViewSpy).toHaveBeenCalledTimes(2)
      expect(scrollIntoViewSpy).toHaveBeenLastCalledWith({
        behavior: 'instant',
        block: 'start',
      })

      // Repeated notification with no further shift is a no-op.
      resizeObserver.triggerAll()
      expect(scrollIntoViewSpy).toHaveBeenCalledTimes(2)

      // After the settle window expires, further layout shifts no longer re-scroll.
      await act(() => vi.advanceTimersByTimeAsync(HASH_LAYOUT_SETTLE_TIMEOUT_MS + 100))
      targetTop = 900
      resizeObserver.triggerAll()
      expect(scrollIntoViewSpy).toHaveBeenCalledTimes(2)
    } finally {
      getRectSpy.mockRestore()
    }
  })

  it('cancels layout-shift re-alignment after user interaction', async () => {
    const resizeObserver = installControlledResizeObserver()
    let targetTop = 400
    const getRectSpy = vi
      .spyOn(window.HTMLElement.prototype, 'getBoundingClientRect')
      .mockImplementation(function (this: HTMLElement) {
        const top = this.id === 'compute' ? targetTop : 0
        return {
          top,
          bottom: top + 100,
          left: 0,
          right: 100,
          width: 100,
          height: 100,
          x: 0,
          y: top,
          toJSON: () => {},
        } as DOMRect
      })

    try {
      const { router } = await renderWithRouter({
        children: (
          <main style={{ overflowY: 'auto' }}>
            <div id="page-body">
              <section id="compute">Compute</section>
            </div>
          </main>
        ),
      })

      await act(() => router.navigate<AnyRouter, string>({ to: '/page', hash: 'compute' }))
      expect(scrollIntoViewSpy).toHaveBeenCalledTimes(1)

      fireEvent.pointerDown(window)
      targetTop = 700
      resizeObserver.triggerAll()
      expect(scrollIntoViewSpy).toHaveBeenCalledTimes(1)
    } finally {
      getRectSpy.mockRestore()
    }
  })

  it('does not re-scroll on search-param updates that preserve the existing hash', async () => {
    const { router } = await renderWithRouter({
      children: <section id="read-replicas">Read replicas</section>,
    })

    await act(() => router.navigate<AnyRouter, string>({ to: '/page', hash: 'read-replicas' }))
    expect(scrollIntoViewSpy).toHaveBeenCalledTimes(1)
    scrollIntoViewSpy.mockClear()

    // Mirrors nuqs updating `?addReplica=true` while preserving `#read-replicas`.
    await act(() =>
      router.navigate<AnyRouter, string>({
        to: '/page',
        search: { addReplica: 'true' },
        hash: (prevHash) => prevHash ?? '',
        resetScroll: false,
      })
    )

    expect(scrollIntoViewSpy).not.toHaveBeenCalled()
  })

  it('scrolls when navigating to a different hash or re-navigating to the same hash', async () => {
    const { router } = await renderWithRouter({
      children: (
        <div>
          <section id="compute">Compute</section>
          <section id="advanced">Advanced</section>
        </div>
      ),
    })

    await act(() => router.navigate<AnyRouter, string>({ to: '/page', hash: 'compute' }))
    expect(scrollIntoViewSpy).toHaveBeenCalledTimes(1)
    scrollIntoViewSpy.mockClear()

    await act(() => router.navigate<AnyRouter, string>({ to: '/page', hash: 'advanced' }))
    expect(scrollIntoViewSpy).toHaveBeenCalledTimes(1)
    expect(scrollIntoViewSpy.mock.instances[0]).toBe(document.getElementById('advanced'))

    scrollIntoViewSpy.mockClear()
    await act(() => router.navigate<AnyRouter, string>({ to: '/page', hash: 'advanced' }))
    expect(scrollIntoViewSpy).toHaveBeenCalledTimes(1)
    expect(scrollIntoViewSpy.mock.instances[0]).toBe(document.getElementById('advanced'))
  })

  it('safely ignores non-selector hash strings like OAuth callback fragments', async () => {
    await expect(
      renderWithRouter({
        initialUrl: '/page#access_token=abc&refresh_token=def&type=recovery',
        children: <div>Page</div>,
      })
    ).resolves.toBeDefined()

    expect(scrollIntoViewSpy).not.toHaveBeenCalled()
  })
})
