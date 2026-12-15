'use client'

import { useRef, useState, type PointerEvent, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { cn } from 'ui'

interface Shown {
  trigger: Element
  text: string
  isPath: boolean
  left: number
  top: number
}

const triggerOf = (target: EventTarget | null) =>
  target instanceof Element ? target.closest('[data-detail]') : null

export const HoverDetails = ({ children }: { children: ReactNode }) => {
  const [shown, setShown] = useState<Shown | null>(null)
  const [size, setSize] = useState<{ width: number; height: number } | null>(null)
  const [isMoving, setIsMoving] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)

  const show = (trigger: Element, wasShown: boolean) => {
    const rect = trigger.getBoundingClientRect()
    setIsMoving(wasShown)
    setShown({
      trigger,
      text: trigger.getAttribute('data-detail') ?? '',
      isPath: trigger.hasAttribute('data-detail-path'),
      left: rect.left + rect.width / 2 + window.scrollX,
      top: rect.top + window.scrollY - 8,
    })
  }

  const handlePointerOver = (event: PointerEvent) => {
    const trigger = triggerOf(event.target)
    if (!trigger) {
      // a fold can remove the trigger under the pointer, and a removed node gets no pointerout
      if (shown && !shown.trigger.isConnected) {
        setShown(null)
        setSize(null)
      }
      return
    }
    clearTimeout(timer.current)
    if (trigger === shown?.trigger) return
    // the first card waits, so a pointer that passes over the page does not flash it
    if (shown) show(trigger, true)
    else timer.current = setTimeout(() => show(trigger, false), 150)
  }

  const handlePointerOut = (event: PointerEvent) => {
    const trigger = triggerOf(event.target)
    if (!trigger || triggerOf(event.relatedTarget) === trigger) return
    clearTimeout(timer.current)
    // the pointer can cross the gap between two triggers before the card closes
    timer.current = setTimeout(() => {
      setShown(null)
      setSize(null)
    }, 120)
  }

  const measure = (node: HTMLDivElement | null) => {
    if (!node) return
    const next = { width: node.offsetWidth, height: node.offsetHeight }
    if (next.width !== size?.width || next.height !== size?.height) setSize(next)
  }

  const separator = shown?.isPath ? shown.text.lastIndexOf('.') + 1 : 0
  const half = (size?.width ?? 0) / 2 + 8
  const left = shown
    ? Math.max(
        Math.min(shown.left, window.scrollX + document.documentElement.clientWidth - half),
        window.scrollX + half
      )
    : undefined

  return (
    <div className="contents" onPointerOver={handlePointerOver} onPointerOut={handlePointerOut}>
      {children}
      {shown
        ? createPortal(
            <div
              role="tooltip"
              style={{ left, top: shown.top, width: size?.width, height: size?.height }}
              className={cn(
                'pointer-events-none absolute z-50 -translate-x-1/2 -translate-y-full overflow-hidden',
                'rounded-md bg-overlay floating-surface-shadow-md',
                isMoving && 'transition-[left,top,width,height] duration-150 ease-out',
                'motion-reduce:transition-none'
              )}
            >
              <div
                key={shown.text}
                ref={measure}
                className="w-max max-w-md animate-in px-2 py-1 font-mono text-xs fade-in-0 duration-150"
              >
                {shown.isPath ? (
                  <>
                    <span className="text-tertiary-foreground">
                      {shown.text.slice(0, separator)}
                    </span>
                    <span className="text-foreground">{shown.text.slice(separator)}</span>
                  </>
                ) : (
                  <span className="text-muted-foreground">{shown.text}</span>
                )}
              </div>
            </div>,
            document.body
          )
        : null}
    </div>
  )
}
