'use client'

import * as PopoverPrimitive from '@ui-sdk/react/popover'
import * as React from 'react'

import { useModalContainer } from '../../../lib/modal-container'
import { cn } from '../../../lib/utils/cn'

/*
 * Built on ui-sdk's Popover, keeping the API Studio already uses: `asChild` on the trigger,
 * `PopoverAnchor` to position against another element, and `sameWidthAsTrigger`. Popovers render
 * in place on the top layer, so there's nothing to portal.
 */

type Measurable = { getBoundingClientRect: () => DOMRect }

type AnchorContextValue = {
  anchor: Measurable | null
  setAnchor: (element: Measurable | null) => void
}

const AnchorContext = React.createContext<AnchorContextValue | null>(null)

type DismissHandlers = {
  onEscapeKeyDown?: (event: KeyboardEvent) => void
  onPointerDownOutside?: (event: Event) => void
  onInteractOutside?: (event: Event) => void
  onFocusOutside?: (event: Event) => void
}

/** Where `PopoverContent` hands its Radix-style dismiss handlers to the root, which runs them. */
const DismissHandlersContext = React.createContext<React.RefObject<DismissHandlers> | null>(null)

type CloseDetails = { reason: string; event?: Event; cancel: () => void }

/**
 * Runs the Radix-style handler for why the popover is closing, with an event whose
 * `preventDefault` keeps it open, as in Radix. Returns whether a handler kept it open.
 */
function isCloseKept(handlers: DismissHandlers, { reason, event }: CloseDetails) {
  let isKept = false
  const dismissEvent = {
    type: event?.type ?? reason,
    target: event?.target ?? null,
    key: event instanceof KeyboardEvent ? event.key : undefined,
    detail: { originalEvent: event },
    get defaultPrevented() {
      return isKept
    },
    preventDefault: () => {
      isKept = true
    },
    stopPropagation: () => event?.stopPropagation(),
  } as unknown as KeyboardEvent

  if (reason === 'escape-key') handlers.onEscapeKeyDown?.(dismissEvent)
  if (reason === 'outside-press') handlers.onPointerDownOutside?.(dismissEvent)
  if (reason === 'focus-out') handlers.onFocusOutside?.(dismissEvent)
  if (reason === 'outside-press' || reason === 'focus-out')
    handlers.onInteractOutside?.(dismissEvent)
  return isKept
}

type PopoverProps = Omit<React.ComponentProps<typeof PopoverPrimitive.Popover>, 'onOpenChange'> & {
  // Method syntax, as Radix declared it, so handlers that only take `open` still fit.
  onOpenChange?(open: boolean): void
}

const Popover = ({ modal = false, onOpenChange, ...props }: PopoverProps) => {
  // Inside the app beside the chat, popovers never trap focus or make the rest of the page,
  // chat included, inert; an outside press just closes them.
  const isBesideChat = useModalContainer() !== null
  const [anchor, setAnchor] = React.useState<Measurable | null>(null)
  const anchorContext = React.useMemo(() => ({ anchor, setAnchor }), [anchor])
  const dismissHandlers = React.useRef<DismissHandlers>({})
  return (
    <AnchorContext.Provider value={anchorContext}>
      <DismissHandlersContext.Provider value={dismissHandlers}>
        <PopoverPrimitive.Popover
          modal={isBesideChat ? false : modal}
          onOpenChange={(open, details) => {
            if (!open && details && isCloseKept(dismissHandlers.current, details)) {
              details.cancel()
              return
            }
            onOpenChange?.(open)
          }}
          {...props}
        />
      </DismissHandlersContext.Provider>
    </AnchorContext.Provider>
  )
}

type TriggerProps = Omit<
  React.ComponentProps<typeof PopoverPrimitive.PopoverTrigger>,
  'render' | 'children'
> & {
  asChild?: boolean
  children?: React.ReactNode
}

const PopoverTrigger = ({ asChild, children, ...props }: TriggerProps) =>
  asChild && React.isValidElement(children) ? (
    <PopoverPrimitive.PopoverTrigger {...props} render={children as React.ReactElement} />
  ) : (
    <PopoverPrimitive.PopoverTrigger {...props}>{children}</PopoverPrimitive.PopoverTrigger>
  )

/** Positions the popover against its child instead of the trigger. */
const PopoverAnchor = ({
  asChild,
  children,
  className,
  virtualRef,
}: {
  asChild?: boolean
  children?: React.ReactNode
  className?: string
  /** Anything with a box, like a text selection, as in Radix. */
  virtualRef?: React.RefObject<Measurable | null>
}) => {
  const context = React.useContext(AnchorContext)
  const setAnchor = context?.setAnchor
  React.useEffect(() => {
    if (virtualRef) setAnchor?.(virtualRef.current)
  }, [virtualRef, setAnchor])
  // Keeps the child's own ref working alongside the anchor's.
  const childRef =
    asChild && React.isValidElement<{ ref?: React.Ref<HTMLElement> }>(children)
      ? children.props.ref
      : undefined
  const ref = React.useCallback(
    (element: HTMLElement | null) => {
      setAnchor?.(element)
      if (typeof childRef === 'function') childRef(element)
      else if (childRef) (childRef as React.RefObject<HTMLElement | null>).current = element
    },
    [setAnchor, childRef]
  )
  if (virtualRef) return null
  if (asChild && React.isValidElement<{ ref?: React.Ref<HTMLElement> }>(children)) {
    return React.cloneElement(children, { ref })
  }
  return (
    <div ref={context?.setAnchor} className={className}>
      {children}
    </div>
  )
}

// Radix positioning and focus props that ui-sdk handles on its own, accepted so callers keep working.
type RadixOnlyContentProps = {
  avoidCollisions?: boolean
  collisionPadding?: number | Partial<Record<'top' | 'right' | 'bottom' | 'left', number>>
  hideWhenDetached?: boolean
  sticky?: 'partial' | 'always'
  updatePositionStrategy?: 'optimized' | 'always'
  forceMount?: true
  portal?: boolean
  onOpenAutoFocus?: (event: Event) => void
  onCloseAutoFocus?: (event: Event) => void
  onEscapeKeyDown?: (event: KeyboardEvent) => void
  onPointerDownOutside?: (event: Event) => void
  onInteractOutside?: (event: Event) => void
  onFocusOutside?: (event: Event) => void
}

export type PopoverContentProps = Omit<
  React.ComponentProps<typeof PopoverPrimitive.PopoverContent>,
  'children'
> &
  RadixOnlyContentProps & {
    children?: React.ReactNode
    sameWidthAsTrigger?: boolean
  }

const PopoverContent = ({
  className,
  align = 'center',
  sideOffset = 4,
  sameWidthAsTrigger = false,
  avoidCollisions: _avoidCollisions,
  collisionPadding: _collisionPadding,
  hideWhenDetached: _hideWhenDetached,
  sticky: _sticky,
  updatePositionStrategy: _updatePositionStrategy,
  forceMount: _forceMount,
  portal: _portal,
  onOpenAutoFocus,
  onCloseAutoFocus: _onCloseAutoFocus,
  onEscapeKeyDown,
  onPointerDownOutside,
  onInteractOutside,
  onFocusOutside,
  ...props
}: PopoverContentProps) => {
  const context = React.useContext(AnchorContext)
  const dismissHandlers = React.useContext(DismissHandlersContext)
  React.useLayoutEffect(() => {
    if (!dismissHandlers) return
    dismissHandlers.current = {
      onEscapeKeyDown,
      onPointerDownOutside,
      onInteractOutside,
      onFocusOutside,
    }
  })
  // Radix's `onOpenAutoFocus` with `preventDefault` meant "leave focus where it is".
  const keepsFocus = React.useMemo(() => {
    if (!onOpenAutoFocus) return false
    const event = new Event('focus', { cancelable: true })
    onOpenAutoFocus(event)
    return event.defaultPrevented
  }, [onOpenAutoFocus])

  return (
    <PopoverPrimitive.PopoverContent
      align={align}
      sideOffset={sideOffset}
      anchor={context?.anchor ?? undefined}
      initialFocus={keepsFocus ? 'none' : undefined}
      className={cn(
        sameWidthAsTrigger && 'w-(--anchor-width)',
        'z-50 w-72 rounded-md bg-overlay floating-surface-shadow-md p-4 text-popover-foreground outline-hidden ease-enter data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2',
        className
      )}
      {...props}
    />
  )
}

const PopoverSeparator = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, children, ...props }, ref) => (
    <div ref={ref} {...props} className={cn('w-full h-px bg-border-overlay', className)} />
  )
)
PopoverSeparator.displayName = 'PopoverSeparator'

/** A notch that points at the trigger. Render your own shape with `render`. */
const PopoverArrow = (props: React.ComponentProps<typeof PopoverPrimitive.PopoverArrow>) => (
  <PopoverPrimitive.PopoverArrow {...props} />
)

export { Popover, PopoverAnchor, PopoverArrow, PopoverContent, PopoverSeparator, PopoverTrigger }
