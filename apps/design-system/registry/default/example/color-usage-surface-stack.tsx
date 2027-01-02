'use client'

import { Check, Copy } from 'lucide-react'
import {
  useRef,
  useState,
  type FocusEvent,
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
} from 'react'
import { flushSync } from 'react-dom'
import { cn, copyToClipboard } from 'ui'

const SURFACES = [
  'bg-background',
  'bg-surface-75',
  'bg-surface-100',
  'bg-surface-200',
  'bg-surface-300',
  'bg-surface-400',
]

export default function SurfaceStack() {
  const [hovered, setHovered] = useState<number>()
  const [focused, setFocused] = useState<number>()
  const [copied, setCopied] = useState<number>()
  const copiedTimeout = useRef<number>(undefined)
  const selected = hovered ?? focused

  const handlePointerEnter = (event: PointerEvent<HTMLButtonElement>) => {
    const index = Number(event.currentTarget.dataset.index)
    // flush now so the leave of the outer card and this enter render as one update
    flushSync(() => setHovered(index))
  }

  const handlePointerLeave = () => setHovered(undefined)

  const handleFocus = (event: FocusEvent<HTMLButtonElement>) => {
    if (!event.currentTarget.matches(':focus-visible')) return
    setFocused(Number(event.currentTarget.dataset.index))
  }

  const handleBlur = () => setFocused(undefined)

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    const index = Number(event.currentTarget.dataset.index)
    copyToClipboard(SURFACES[index], () => {
      setCopied(index)
      window.clearTimeout(copiedTimeout.current)
      copiedTimeout.current = window.setTimeout(() => setCopied(undefined), 1500)
    })
  }

  return (
    <>
      {SURFACES.reduceRight<ReactNode>(
        (child, surface, index) => (
          <div
            className={cn(
              'relative flex flex-col gap-4 transition-opacity',
              index === 0
                ? 'w-full max-w-xl p-4 sm:p-10'
                : 'rounded-sm border p-4 shadow-sm dark:shadow-sm/50',
              surface,
              selected !== undefined && index === selected + 1 && 'opacity-45'
            )}
          >
            <button
              type="button"
              tabIndex={0}
              aria-label={`Copy ${surface}`}
              data-index={index}
              className="absolute -inset-px cursor-pointer rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
              onPointerEnter={handlePointerEnter}
              onPointerLeave={handlePointerLeave}
              onFocus={handleFocus}
              onBlur={handleBlur}
              onClick={handleClick}
            />
            <span
              className={cn(
                'pointer-events-none flex items-center gap-2 font-mono text-xs text-foreground-light transition-opacity',
                selected !== undefined && index < selected && 'opacity-45'
              )}
            >
              {surface}
              {copied === index ? (
                <Check aria-hidden="true" className="size-3.5" />
              ) : selected === index ? (
                <Copy aria-hidden="true" className="size-3.5" />
              ) : null}
            </span>
            {child}
          </div>
        ),
        null
      )}
      <span className="sr-only" role="status">
        {copied === undefined ? '' : `Copied ${SURFACES[copied]}`}
      </span>
    </>
  )
}
