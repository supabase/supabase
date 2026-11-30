import { useRouter } from '@tanstack/react-router'
import { useEffect } from 'react'

export const HASH_TARGET_MOUNT_TIMEOUT_MS = 5_000
export const HASH_LAYOUT_SETTLE_TIMEOUT_MS = 2_000

const CANCEL_EVENTS = ['wheel', 'pointerdown', 'touchstart', 'keydown'] as const

const getScrollBehavior = (): ScrollBehavior => {
  if (typeof window.matchMedia !== 'function') return 'smooth'
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'
}

const findHashTarget = (hash: string): HTMLElement | null => {
  const direct = document.getElementById(hash)
  if (direct) return direct

  try {
    const decoded = decodeURIComponent(hash)
    if (decoded !== hash) return document.getElementById(decoded)
  } catch {
    // Malformed percent-encoding in hash — ignore.
  }

  return null
}

const findScrollContainer = (element: HTMLElement): HTMLElement | null => {
  let current = element.parentElement
  while (current && current !== document.body && current !== document.documentElement) {
    const { overflowY } = window.getComputedStyle(current)
    if (overflowY === 'auto' || overflowY === 'scroll' || overflowY === 'overlay') {
      return current
    }
    current = current.parentElement
  }
  return null
}

const getOffsetWithinScrollContainer = (
  target: HTMLElement,
  container: HTMLElement | null
): number => {
  const targetTop = target.getBoundingClientRect().top
  if (!container) return window.scrollY + targetTop
  return container.scrollTop + targetTop - container.getBoundingClientRect().top
}

const getLayoutShiftRoots = (target: HTMLElement, container: HTMLElement | null): HTMLElement[] => {
  if (!container) return document.body ? [document.body] : []

  let contentRoot: HTMLElement | null = target
  while (contentRoot.parentElement && contentRoot.parentElement !== container) {
    contentRoot = contentRoot.parentElement
  }

  // Observe the content root containing the target plus any preceding siblings
  // (e.g. banners or headers inside `<main>`) whose height changes shift the target.
  const roots: HTMLElement[] = []
  for (const child of Array.from(container.children)) {
    if (!(child instanceof HTMLElement)) continue
    roots.push(child)
    if (child === contentRoot) break
  }
  return roots
}

const startHashScroll = (hash: string): (() => void) => {
  let targetObserver: MutationObserver | undefined
  let containerChildObserver: MutationObserver | undefined
  let resizeObserver: ResizeObserver | undefined
  let timeoutId: number | undefined

  const stop = () => {
    if (timeoutId !== undefined) {
      window.clearTimeout(timeoutId)
      timeoutId = undefined
    }
    targetObserver?.disconnect()
    targetObserver = undefined
    containerChildObserver?.disconnect()
    containerChildObserver = undefined
    resizeObserver?.disconnect()
    resizeObserver = undefined
    CANCEL_EVENTS.forEach((eventName) => window.removeEventListener(eventName, stop, true))
  }

  CANCEL_EVENTS.forEach((eventName) =>
    window.addEventListener(eventName, stop, { capture: true, passive: true })
  )

  const scrollToTarget = (): boolean => {
    const target = findHashTarget(hash)
    if (!target) return false

    targetObserver?.disconnect()
    targetObserver = undefined
    if (timeoutId !== undefined) {
      window.clearTimeout(timeoutId)
      timeoutId = undefined
    }

    const scrollContainer = findScrollContainer(target)
    let lastOffset = getOffsetWithinScrollContainer(target, scrollContainer)

    target.scrollIntoView({
      behavior: getScrollBehavior(),
      block: 'start',
    })

    const realignIfShifted = () => {
      const currentTarget = target.isConnected ? target : findHashTarget(hash)
      if (!currentTarget) return

      const nextOffset = getOffsetWithinScrollContainer(currentTarget, scrollContainer)
      if (Math.abs(nextOffset - lastOffset) <= 1) return

      lastOffset = nextOffset
      currentTarget.scrollIntoView({ behavior: 'instant', block: 'start' })
    }

    if (typeof ResizeObserver !== 'undefined') {
      const roots = getLayoutShiftRoots(target, scrollContainer)
      if (roots.length > 0) {
        resizeObserver = new ResizeObserver(realignIfShifted)
        roots.forEach((root) => resizeObserver?.observe(root))
      }
    }

    if (scrollContainer) {
      containerChildObserver = new MutationObserver(realignIfShifted)
      containerChildObserver.observe(scrollContainer, { childList: true })
    }

    timeoutId = window.setTimeout(stop, HASH_LAYOUT_SETTLE_TIMEOUT_MS)
    return true
  }

  if (!scrollToTarget()) {
    if (document.body) {
      targetObserver = new MutationObserver(() => {
        scrollToTarget()
      })
      targetObserver.observe(document.body, { childList: true, subtree: true })
    }
    timeoutId = window.setTimeout(stop, HASH_TARGET_MOUNT_TIMEOUT_MS)
  }

  return stop
}

/**
 * Centralizes URL fragment (`#section`) scrolling across Studio.
 *
 * Native browser / TanStack Router hash scrolling misses targets that mount
 * asynchronously (behind auth checks, hydration, or React Query skeletons) and
 * drifts when async sections above the target shift layout after initial mount.
 */
export const HashScrollController = () => {
  const router = useRouter()

  useEffect(() => {
    let cancelActiveScroll: (() => void) | undefined

    const triggerHashScroll = (hash: string) => {
      cancelActiveScroll?.()
      cancelActiveScroll = hash ? startHashScroll(hash) : undefined
    }

    const unsubscribe = router.subscribe('onRendered', (event) => {
      const { fromLocation, toLocation, pathChanged, hashChanged } = event

      // Search-param updates (e.g. nuqs opening a dialog or changing filters) preserve the
      // existing hash in the URL and must not re-scroll the page back to the anchor.
      const isSearchOnlyUpdate =
        !pathChanged &&
        !hashChanged &&
        fromLocation !== undefined &&
        fromLocation.searchStr !== toLocation.searchStr
      if (isSearchOnlyUpdate) return

      triggerHashScroll(toLocation.hash)
    })

    // Initial page load emits `onRendered` before passive effects subscribe, so check
    // the initial location hash once on mount.
    if (router.state.location.hash) {
      triggerHashScroll(router.state.location.hash)
    }

    return () => {
      unsubscribe()
      cancelActiveScroll?.()
    }
  }, [router])

  return null
}
