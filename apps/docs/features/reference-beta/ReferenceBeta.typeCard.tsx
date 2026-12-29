'use client'

import Link from 'next/link'
import { useRef, useState, type MouseEvent, type PointerEvent } from 'react'
import { cn, Popover, PopoverContent, PopoverTrigger } from 'ui'

export interface TypeInfo {
  href: string
  summary: string
}

export const TypeCard = ({ name, href, summary }: TypeInfo & { name: string }) => {
  const [isOpen, setIsOpen] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  // a card that hover opened does not take focus and closes when the pointer leaves
  const isHoverOpen = useRef(false)

  const handlePointerEnter = (event: PointerEvent) => {
    if (event.pointerType === 'touch') return
    clearTimeout(timer.current)
    if (isOpen) return
    timer.current = setTimeout(() => {
      isHoverOpen.current = true
      setIsOpen(true)
    }, 150)
  }

  const handlePointerLeave = (event: PointerEvent) => {
    clearTimeout(timer.current)
    if (event.pointerType === 'touch' || !isHoverOpen.current) return
    // the pointer can cross the gap between the name and the card before the card closes
    timer.current = setTimeout(() => setIsOpen(false), 120)
  }

  const handleTriggerClick = (event: MouseEvent) => {
    if (!isOpen || !isHoverOpen.current) return
    // a click keeps a hover card open, so the pointer can leave it
    event.preventDefault()
    clearTimeout(timer.current)
    isHoverOpen.current = false
  }

  const handleOpenChange = (open: boolean) => {
    clearTimeout(timer.current)
    if (open) isHoverOpen.current = false
    setIsOpen(open)
  }

  const handleAutoFocus = (event: Event) => {
    if (isHoverOpen.current) event.preventDefault()
  }

  const { hostname } = new URL(href, 'https://supabase.com')
  const isOut = !/(^|\.)supabase\.com$/.test(hostname)

  return (
    <Popover open={isOpen} onOpenChange={handleOpenChange}>
      <PopoverTrigger
        onPointerEnter={handlePointerEnter}
        onPointerLeave={handlePointerLeave}
        onClick={handleTriggerClick}
        className={cn(
          'cursor-pointer rounded-sm underline decoration-input decoration-dotted',
          'underline-offset-2 hover:text-foreground focus-visible:text-foreground',
          'data-open:text-foreground focus-ring'
        )}
      >
        {name}
      </PopoverTrigger>
      <PopoverContent
        align="start"
        onPointerEnter={handlePointerEnter}
        onPointerLeave={handlePointerLeave}
        onOpenAutoFocus={handleAutoFocus}
        onCloseAutoFocus={handleAutoFocus}
        className="flex w-auto max-w-xs flex-col gap-2 p-3 text-sm"
      >
        <p className="text-muted-foreground">
          {/* backticks mark the type names in a summary */}
          {[...summary.matchAll(/`([^`]+)`|[^`]+/g)].map((match) =>
            match[1] ? (
              <span key={match.index} className="font-mono text-foreground">
                {match[1]}
              </span>
            ) : (
              match[0]
            )
          )}
        </p>
        {href.startsWith('/') ? (
          <Link
            href={href}
            className={cn(
              'self-start rounded-sm text-foreground',
              'underline decoration-input underline-offset-2',
              'hover:decoration-foreground focus-visible:decoration-foreground focus-ring'
            )}
          >
            Go to definition
          </Link>
        ) : (
          <a
            href={href}
            className={cn(
              'self-start rounded-sm text-foreground',
              'underline decoration-input underline-offset-2',
              'hover:decoration-foreground focus-visible:decoration-foreground focus-ring'
            )}
            {...(isOut ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
          >
            {hostname.replace(/^www\./, '')}
            {isOut ? (
              <>
                <svg
                  viewBox="0 0 10 10"
                  fill="none"
                  aria-hidden
                  className="relative -top-[0.15em] ms-1 inline size-2"
                >
                  <path
                    d="M2 8 8 2M3.5 2H8v4.5"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <span className="sr-only"> (opens in a new tab)</span>
              </>
            ) : null}
          </a>
        )}
      </PopoverContent>
    </Popover>
  )
}
