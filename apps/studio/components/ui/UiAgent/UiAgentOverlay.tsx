import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Button, cn } from 'ui'

import { useUiAgentHighlightSnapshot } from '@/lib/ui-agent/ui-agent-highlight-state'

type Box = { top: number; left: number; width: number; height: number }

const PADDING = 3

function measure(element: HTMLElement): Box | null {
  if (!element.isConnected) return null
  const rect = element.getBoundingClientRect()
  if (rect.width === 0 && rect.height === 0) return null
  return {
    top: rect.top - PADDING,
    left: rect.left - PADDING,
    width: rect.width + PADDING * 2,
    height: rect.height + PADDING * 2,
  }
}

/** Follows an element's box every frame, since the page can scroll or reflow while it's shown. */
function useTrackedBox(element: HTMLElement | undefined): Box | null {
  const [box, setBox] = useState<Box | null>(null)

  useEffect(() => {
    if (!element) {
      setBox(null)
      return
    }
    let frame = 0
    const update = () => {
      setBox((previous) => {
        const next = measure(element)
        if (
          previous &&
          next &&
          previous.top === next.top &&
          previous.left === next.left &&
          previous.width === next.width &&
          previous.height === next.height
        ) {
          return previous
        }
        return next
      })
      frame = requestAnimationFrame(update)
    }
    update()
    return () => cancelAnimationFrame(frame)
  }, [element])

  return box
}

/**
 * Menus, popovers and selects open on the browser's top layer, above anything a z-index can
 * reach. The overlay sits there too, and goes back on top each time it shows a new step, so it's
 * above whatever popup that step opened.
 */
const TopLayer = ({ stepKey, children }: { stepKey: string; children: ReactNode }) => {
  const ref = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const layer = ref.current
    if (!layer || typeof layer.showPopover !== 'function') return
    if (layer.matches(':popover-open')) layer.hidePopover()
    layer.showPopover()
  }, [stepKey])
  return (
    <div
      ref={ref}
      popover="manual"
      className="pointer-events-none fixed inset-0 m-0 h-full max-h-none w-full max-w-none overflow-visible border-0 bg-transparent p-0"
    >
      {children}
    </div>
  )
}

const Outline = ({ box, children }: { box: Box; children?: React.ReactNode }) => (
  <div
    aria-hidden={children ? undefined : true}
    className="pointer-events-none fixed z-[9999] rounded-md ring-1 ring-brand-600 bg-brand-400/10 animate-in fade-in duration-200 motion-reduce:animate-none"
    style={{ top: box.top, left: box.left, width: box.width, height: box.height }}
  >
    {children}
  </div>
)

const Tag = ({ className, children }: { className?: string; children: React.ReactNode }) => (
  <div
    className={cn(
      'pointer-events-auto absolute left-0 flex items-center gap-1.5 whitespace-nowrap rounded-md border border-brand-600/40 bg-surface-100 px-1.5 py-0.5 text-[11px] text-foreground-light shadow-sm',
      className
    )}
  >
    <span className="h-1.5 w-1.5 rounded-full bg-brand-600" />
    {children}
  </div>
)

/**
 * Shows what the Assistant is touching: a thin outline on the control it's about to use, with a
 * small tag naming the step. For a step that needs a person, the tag asks them to approve it.
 */
export const UiAgentOverlay = () => {
  const { target, confirm } = useUiAgentHighlightSnapshot()
  const element = confirm ? confirm.element : target?.element
  const box = useTrackedBox(element as HTMLElement | undefined)

  if (typeof document === 'undefined') return null

  if (confirm) {
    const approve = () => confirm.resolve(true)
    const decline = () => confirm.resolve(false)
    const prompt = (
      <div className="flex items-center gap-2">
        <span>
          <span className="text-foreground">Assistant</span> wants to: {confirm.message}
        </span>
        <Button size="tiny" variant="primary" onClick={approve}>
          Allow
        </Button>
        <Button size="tiny" variant="default" onClick={decline}>
          Cancel
        </Button>
      </div>
    )

    // Keep the prompt on screen for controls near the bottom or right edge, like a panel's Save.
    const isNearBottom = box ? box.top + box.height + 48 > window.innerHeight : false
    const isOnRight = box ? box.left + box.width / 2 > window.innerWidth / 2 : false

    return createPortal(
      <TopLayer stepKey={`confirm:${confirm.message}`}>
        {box ? (
          <Outline box={box}>
            <Tag
              className={cn(
                'py-1',
                isNearBottom ? 'bottom-full mb-1.5' : 'top-full mt-1.5',
                isOnRight && 'left-auto right-0'
              )}
            >
              {prompt}
            </Tag>
          </Outline>
        ) : (
          <div className="fixed bottom-4 left-1/2 z-[9999] -translate-x-1/2">
            <Tag className="relative py-1">{prompt}</Tag>
          </div>
        )}
      </TopLayer>,
      document.body
    )
  }

  if (!target || !box) return null

  return createPortal(
    <TopLayer stepKey={String(target.id)}>
      <Outline key={target.id} box={box}>
        <Tag className="-top-6">
          <span className="text-foreground">Assistant</span>
          <span>{target.label}</span>
        </Tag>
      </Outline>
    </TopLayer>,
    document.body
  )
}
