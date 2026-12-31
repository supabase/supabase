import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useRef, useState, type MouseEvent, type PointerEvent, type ReactNode } from 'react'
import { Button, cn, Popover, PopoverAnchor, PopoverContent, PopoverTrigger, StatusIcon } from 'ui'

import { DynamicLink } from '@/components/ui/DynamicLink'
import { isAbsoluteUrl } from '@/lib/internal-url'

export interface Notice {
  id: string
  variant: 'danger' | 'warning' | 'note'
  title: string
  description: ReactNode
  action: { label: string; href: string }
  onDismiss?: () => void
}

interface NoticeBadgeProps {
  notices: Notice[]
  label: string
  children?: ReactNode
  className?: string
}

const EXIT_EASE = [0.16, 1, 0.3, 1] as const

const STATUS_VARIANT = { danger: 'destructive', warning: 'warning', note: 'default' } as const

export const NoticeBadge = ({ notices, label, children, className }: NoticeBadgeProps) => {
  const [isOpen, setIsOpen] = useState(false)
  const hoverTimer = useRef(0)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)
  const badgeRef = useRef<HTMLDivElement>(null)
  const hasMovedFocus = useRef(false)
  const isMouse = useRef(false)
  const shouldReduceMotion = useReducedMotion()

  const setOpenAfter = (open: boolean, delay: number) => {
    window.clearTimeout(hoverTimer.current)
    hoverTimer.current = window.setTimeout(() => setIsOpen(open), delay)
  }
  // a tap also sends these events, and it opens the list with its click
  const handlePointerEnter = (event: PointerEvent) => {
    isMouse.current = event.pointerType === 'mouse'
    // a pointer that only crosses the header must not open the list
    if (isMouse.current) setOpenAfter(true, 150)
  }
  const handlePointerLeave = (event: PointerEvent) => {
    // the pointer needs this time to cross the gap between the badge and the list
    if (event.pointerType === 'mouse') setOpenAfter(false, 300)
  }
  const handleOpenChange = (open: boolean) => {
    // a hover that still waits must not open the list again
    window.clearTimeout(hoverTimer.current)
    setIsOpen(open)
  }
  const handleTriggerClick = (event: MouseEvent) => {
    if (!isOpen) return
    // a key press sends a click with no detail
    const isKeyboard = event.detail === 0
    if (isKeyboard && !hasMovedFocus.current) {
      event.preventDefault()
      hasMovedFocus.current = true
      contentRef.current?.focus()
    }
    // the hover opened the list already, so a mouse click must not close it
    if (!isKeyboard && isMouse.current) event.preventDefault()
  }
  const handleAction = () => handleOpenChange(false)
  const handleDismiss = (onDismiss: () => void) => () => {
    // the badge goes with its last notice, so the focus moves to the control beside it
    if (notices.length === 1)
      badgeRef.current?.parentElement?.querySelector<HTMLElement>('a, button')?.focus()
    onDismiss()
  }
  const handleOpenAutoFocus = (event: Event) => {
    event.preventDefault()
    // a hover must not take the focus from the field in use
    hasMovedFocus.current = document.activeElement === triggerRef.current
    // the first button can be Dismiss, and a second Enter must not press it
    if (hasMovedFocus.current) contentRef.current?.focus()
  }
  const handleCloseAutoFocus = (event: Event) => {
    // radix does not give the focus back when the badge had it after a hover opened the list
    event.preventDefault()
    const isFocusLost = document.activeElement === document.body
    if (hasMovedFocus.current && isFocusLost) triggerRef.current?.focus()
  }
  // the Dismiss button that has the focus is about to go
  const handleExitComplete = () => {
    const content = contentRef.current
    if (content?.contains(document.activeElement)) content.focus()
  }

  const icons = notices.slice(0, 3)
  const cornerClassName = children
    ? 'rounded-l-xl rounded-r-lg'
    : 'rounded-md md:rounded-l-lg md:rounded-r-xl'

  return (
    <Popover open={isOpen} onOpenChange={handleOpenChange}>
      <PopoverAnchor asChild>
        <div
          ref={badgeRef}
          data-state={isOpen ? 'open' : 'closed'}
          className={cn(
            'control-surface-shadows raised-control-surface',
            'group relative isolate z-1 flex h-6.5 shrink-0 items-center',
            'transition-[margin,background-color] duration-150 motion-reduce:transition-none',
            icons.length === 2 && 'md:hover:-mr-1.5 md:data-open:-mr-1.5',
            icons.length === 3 && 'md:hover:-mr-3 md:data-open:-mr-3',
            cornerClassName,
            className
          )}
        >
          {children ? (
            <span
              className={cn(
                'flex pl-0.75 *:m-0 *:flex *:rounded-full *:bg-card *:focus-ring',
                '*:*:mt-0 *:*:h-5 *:*:px-1.75 *:*:transition-colors',
                '*:hover:*:border-strong *:hover:*:bg-foreground/20 *:hover:*:text-foreground',
                '*:focus-visible:*:bg-foreground/20 *:focus-visible:*:text-foreground'
              )}
            >
              {children}
            </span>
          ) : null}
          <PopoverTrigger asChild>
            <button
              ref={triggerRef}
              type="button"
              tabIndex={0}
              aria-label={`${label}: ${notices.map(({ title }) => title).join(', ')}`}
              onClick={handleTriggerClick}
              onPointerEnter={handlePointerEnter}
              onPointerLeave={handlePointerLeave}
              className={cn(
                'group/notices flex h-full cursor-pointer items-center px-1.25 focus-ring',
                cornerClassName
              )}
            >
              {notices[0].variant === 'note' ? null : (
                <span
                  className={cn(
                    'pointer-events-none absolute inset-0 -z-1',
                    'from-current/25 to-transparent to-60%',
                    'group-hover/notices:from-current/45 group-data-open/notices:from-current/45',
                    'group-focus-visible/notices:from-current/45',
                    children ? 'bg-linear-to-l' : 'bg-linear-to-r',
                    notices[0].variant === 'danger' ? 'text-destructive-600' : 'text-warning-600',
                    cornerClassName
                  )}
                />
              )}
              <AnimatePresence>
                {icons.map(({ id, variant }, index) => (
                  <motion.span
                    key={id}
                    exit={{ width: 0, marginLeft: 0, opacity: 0, scale: 0.9 }}
                    transition={{ duration: shouldReduceMotion ? 0 : 0.15, ease: EXIT_EASE }}
                    className={cn(
                      'shrink-0 overflow-hidden',
                      'transition-[margin,clip-path] duration-150 motion-reduce:transition-none',
                      index > 0 && '-ml-1 md:group-hover:ml-0.5 md:group-data-open:ml-0.5',
                      index < icons.length - 1 && [
                        '[clip-path:path("M-1_-1H17.33A6.33_6.33_0_0_0_11_5.33V10.67A6.33_6.33_0_0_0_17.33_17H-1Z")]',
                        'md:group-[:is(:hover,[data-state=open])]:[clip-path:path("M-1_-1H23.33A6.33_6.33_0_0_0_17_5.33V10.67A6.33_6.33_0_0_0_23.33_17H-1Z")]',
                      ]
                    )}
                  >
                    <StatusIcon variant={STATUS_VARIANT[variant]} />
                  </motion.span>
                ))}
              </AnimatePresence>
              {children ? null : (
                <span className="mr-1 ml-1.5 truncate text-xs max-md:hidden md:max-w-32 xl:max-w-64">
                  {notices[0].title}
                </span>
              )}
            </button>
          </PopoverTrigger>
        </div>
      </PopoverAnchor>
      <PopoverContent
        ref={contentRef}
        align="start"
        sideOffset={14}
        collisionPadding={8}
        className="w-80 max-w-[calc(100vw-16px)] p-0"
        aria-label="Active notices"
        onPointerEnter={handlePointerEnter}
        onPointerLeave={handlePointerLeave}
        onOpenAutoFocus={handleOpenAutoFocus}
        onCloseAutoFocus={handleCloseAutoFocus}
      >
        <ul className="max-h-(--radix-popover-content-available-height) divide-y overflow-y-auto">
          <AnimatePresence onExitComplete={handleExitComplete}>
            {notices.map(({ id, variant, title, description, action, onDismiss }) => (
              <motion.li
                key={id}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: shouldReduceMotion ? 0 : 0.2, ease: EXIT_EASE }}
                className="overflow-hidden text-sm"
              >
                <div className="flex items-start gap-3 p-4">
                  <StatusIcon variant={STATUS_VARIANT[variant]} className="mt-px shrink-0" />
                  <div className="flex min-w-0 flex-1 flex-col gap-1">
                    <p className="heading-default">{title}</p>
                    <p className="line-clamp-4 text-foreground-light">{description}</p>
                    <div className="mt-2 flex gap-2">
                      <Button asChild>
                        <DynamicLink
                          href={action.href}
                          {...(isAbsoluteUrl(action.href) && {
                            target: '_blank',
                            rel: 'noreferrer noopener',
                          })}
                          onClick={handleAction}
                        >
                          {action.label}
                        </DynamicLink>
                      </Button>
                      {onDismiss ? (
                        <Button variant="text" onClick={handleDismiss(onDismiss)}>
                          Dismiss
                        </Button>
                      ) : null}
                    </div>
                  </div>
                </div>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      </PopoverContent>
    </Popover>
  )
}
