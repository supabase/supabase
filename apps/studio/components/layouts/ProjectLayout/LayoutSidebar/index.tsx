import { useBreakpoint } from 'common'
import { useReducedMotion } from 'motion/react'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { cn, ResizableHandle, ResizablePanel, usePanelRef } from 'ui'

import { SIDEBAR_KEYS, type TYPEOF_SIDEBAR_KEYS } from './LayoutSidebarProvider'
import { useMobileSheet } from '@/components/layouts/Navigation/NavigationBar/MobileSheetContext'
import { useSidebarManagerSnapshot } from '@/state/sidebar-manager-state'

type ActiveSidebar = ReturnType<typeof useSidebarManagerSnapshot>['activeSidebar']

const OPEN_MS = 160
const CLOSE_MS = 120
const MAX_FRAME_MS = 20
const easeOut = (t: number) => 1 - Math.pow(1 - t, 4)
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

/**
 * Moves this panel's share of the resizable group from one percentage to another, frame by
 * frame, with the other panels sharing the rest. The group sizes panels with `flex-grow`, so this
 * writes it straight to the DOM for the motion and leaves the group's own layout to the caller.
 * The clock starts on the first painted frame, so a slow render as the panel opens or closes
 * doesn't eat into the motion.
 */
function animatePanelShare(
  panel: HTMLElement,
  from: number,
  to: number,
  ms: number,
  ease: (t: number) => number,
  isCancelled: () => boolean
) {
  const others = [...(panel.parentElement?.children ?? [])].filter(
    (element): element is HTMLElement =>
      element instanceof HTMLElement && element.hasAttribute('data-panel') && element !== panel
  )
  const otherShares = others.map((element) => Number(element.style.flexGrow) || 0)
  const otherTotal = otherShares.reduce((sum, share) => sum + share, 0) || 1
  let share = from
  const expected = new Map<HTMLElement, string>()
  const apply = (next: number) => {
    share = next
    expected.set(panel, String(next))
    others.forEach((element, index) => {
      expected.set(element, String(((100 - next) * otherShares[index]) / otherTotal))
    })
    expected.forEach((value, element) => {
      if (element.style.flexGrow !== value) element.style.flexGrow = value
    })
  }
  // The group re-renders its own sizes as it registers or resizes panels; put ours back before
  // the browser paints, so no frame shows its layout mid-motion.
  const guard = new MutationObserver(() => apply(share))
  for (const element of [panel, ...others]) {
    guard.observe(element, { attributes: true, attributeFilter: ['style'] })
  }
  apply(from)
  return new Promise<void>((resolve) => {
    const finish = () => {
      guard.disconnect()
      resolve()
    }
    let elapsed = 0
    let last: number | undefined
    const tick = (now: number) => {
      if (isCancelled()) return finish()
      // A slow frame advances the motion by at most one 50fps frame, so a stall while the
      // panel opens or closes slows it down instead of skipping most of it.
      elapsed += last === undefined ? 0 : Math.min(now - last, MAX_FRAME_MS)
      last = now
      const progress = Math.min(elapsed / ms, 1)
      apply(from + (to - from) * ease(progress))
      if (progress < 1) requestAnimationFrame(tick)
      else finish()
    }
    requestAnimationFrame(tick)
  })
}

/**
 * Holds the content at a fixed width while the panel moves, so the edge slides over it instead
 * of the text reflowing every frame. Returns a function that lets it fill the panel again.
 */
function pinContent(content: HTMLElement | null, width: number) {
  if (content) content.style.width = `${width}px`
  return () => {
    if (content) content.style.width = ''
  }
}

function isSidebarId(content: unknown): content is TYPEOF_SIDEBAR_KEYS {
  return (
    typeof content === 'string' &&
    Object.values(SIDEBAR_KEYS).includes(content as TYPEOF_SIDEBAR_KEYS)
  )
}

interface LayoutSidebarProps {
  minSize?: string | number
  maxSize?: string | number
  defaultSize?: string | number
  className?: string
}

export const LayoutSidebar = ({
  minSize = '30',
  maxSize = '50',
  defaultSize = '30',
  className,
}: LayoutSidebarProps) => {
  const isMobile = useBreakpoint('md')
  const { activeSidebar, isMaximised } = useSidebarManagerSnapshot()
  const { content: sheetContent, setContent: setMobileSheetContent } = useMobileSheet()
  const prefersReducedMotion = useReducedMotion()

  const panelRef = usePanelRef()
  const panelElementRef = useRef<HTMLDivElement | null>(null)
  const lastSizeRef = useRef<number | null>(null)
  const contentRef = useRef<HTMLDivElement | null>(null)

  // Keeps the last open sidebar mounted while its panel closes, so it can shrink away.
  const [closingSidebar, setClosingSidebar] = useState<ActiveSidebar>(undefined)
  const isOpen = !!activeSidebar?.component
  const displayedSidebar = isOpen ? activeSidebar : closingSidebar
  const wasOpenRef = useRef(isOpen)
  const shouldAnimate = !isMobile && !prefersReducedMotion

  useEffect(() => {
    if (isOpen) setClosingSidebar(activeSidebar)
  }, [isOpen, activeSidebar])

  // Opening: the panel mounts collapsed, then grows to its last width as the app narrows.
  // Closing: it shrinks to nothing, then leaves the group.
  useLayoutEffect(() => {
    const wasOpen = wasOpenRef.current
    wasOpenRef.current = isOpen
    const panel = panelRef.current
    if (wasOpen === isOpen) {
      // A saved layout can hold this panel at 0 from an earlier close; open it to a usable width.
      // Waits a frame: the group registers a newly mounted panel after this effect.
      if (!isOpen) return
      const frame = requestAnimationFrame(() => {
        if (panelRef.current?.isCollapsed()) panelRef.current.resize(`${Number(defaultSize)}%`)
      })
      return () => cancelAnimationFrame(frame)
    }
    if (!shouldAnimate || !panel) {
      if (!isOpen) setClosingSidebar(undefined)
      return
    }
    let isCancelled = false
    const panelElement = panelElementRef.current
    if (!panelElement) return
    if (isOpen) {
      // The panel mounted collapsed; grow it to its last width, then hand that size to the group
      // once it has registered the panel.
      const percent = lastSizeRef.current ?? Number(defaultSize)
      const groupWidth = panelElement.parentElement?.clientWidth ?? 0
      const unpin = pinContent(contentRef.current, (groupWidth * percent) / 100)
      animatePanelShare(panelElement, 0, percent, OPEN_MS, easeOut, () => isCancelled).then(() => {
        unpin()
        if (!isCancelled) panel.resize(`${percent}%`)
      })
    } else {
      const { asPercentage, inPixels } = panel.getSize()
      lastSizeRef.current = asPercentage || lastSizeRef.current
      pinContent(contentRef.current, inPixels)
      animatePanelShare(panelElement, asPercentage, 0, CLOSE_MS, easeInOut, () => isCancelled).then(
        () => {
          if (!isCancelled) setClosingSidebar(undefined)
        }
      )
    }
    return () => {
      isCancelled = true
    }
  }, [isOpen, shouldAnimate, panelRef, defaultSize])

  useEffect(() => {
    if (!isMobile) {
      setMobileSheetContent(null)
      return
    }
    if (activeSidebar?.component) {
      setMobileSheetContent(activeSidebar.id)
    } else if (isSidebarId(sheetContent)) {
      setMobileSheetContent(null)
    }
  }, [isMobile, activeSidebar, sheetContent, setMobileSheetContent])

  if (!displayedSidebar?.component) return null
  if (isMobile) return null

  // `isMaximised` only has meaning for the AI Assistant sidebar
  const isMaximisedSidebar = isMaximised && displayedSidebar.id === SIDEBAR_KEYS.AI_ASSISTANT

  return (
    <>
      <ResizableHandle withHandle />
      <ResizablePanel
        id="panel-side"
        key={displayedSidebar.id ?? 'default'}
        panelRef={panelRef}
        elementRef={panelElementRef}
        collapsible
        collapsedSize="0"
        // Mounted closed when it's about to animate open, so it can grow from nothing.
        defaultSize={shouldAnimate && !wasOpenRef.current ? '0' : defaultSize}
        minSize={minSize}
        maxSize={maxSize}
        className={cn(
          'border-l bg fixed z-40 right-0 top-0 bottom-0',
          'h-dvh',
          isMaximisedSidebar ? 'md:absolute md:h-auto md:w-full' : 'md:absolute md:h-auto md:w-1/2',
          !isMaximisedSidebar && 'lg:w-2/5',
          'xl:relative xl:border-l-0',
          className
        )}
      >
        <div className="h-full w-full overflow-hidden">
          <div ref={contentRef} className="h-full w-full">
            {displayedSidebar.component()}
          </div>
        </div>
      </ResizablePanel>
    </>
  )
}
