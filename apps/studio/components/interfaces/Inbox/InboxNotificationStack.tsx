import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useRef, useState } from 'react'
import { useSnapshot } from 'valtio'

import { InboxBannerSlotProvider } from './InboxBannerSlot'
import { InboxNoticeCard } from './InboxNoticeCard'
import { useInbox } from './useInbox'
import { INBOX_BUTTON_ID, inboxState } from '@/state/inbox-state'
import { useSidebarManagerSnapshot } from '@/state/sidebar-manager-state'

const PEEK_OFFSET = 8
const MAX_PEEKS = 2
const SPRING = { type: 'spring', stiffness: 300, damping: 30 } as const

/** How far a card travels, center to center, to land on the inbox button. */
interface Flight {
  id: string
  x: number
  y: number
}

function getFlight(id: string, card: HTMLElement | undefined): Flight | undefined {
  const button = document.getElementById(INBOX_BUTTON_ID)
  if (!card || !button) return undefined

  const from = card.getBoundingClientRect()
  const to = button.getBoundingClientRect()
  // A hidden button (small screens) has nowhere to fly to.
  if (to.width === 0) return undefined

  return {
    id,
    x: to.left + to.width / 2 - (from.left + from.width / 2),
    y: to.top + to.height / 2 - (from.top + from.height / 2),
  }
}

/**
 * New inbox items, shown as notifications in the top right corner. Closing one sends it
 * into the inbox button, where the item stays listed.
 */
export const InboxNotificationStack = () => {
  const { newItems: allNewItems, collapse } = useInbox()
  const { isOpen: isInboxOpen } = useSnapshot(inboxState)
  const { activeSidebar } = useSidebarManagerSnapshot()
  // The open inbox lists the same items in this corner, and a side panel has its title and
  // close button here. Notifications wait in the inbox until both are out of the way.
  const isCornerTaken = isInboxOpen || activeSidebar !== undefined
  const newItems = isCornerTaken ? [] : allNewItems
  const reduceMotion = useReducedMotion()

  const [isHovered, setIsHovered] = useState(false)
  const [isFocused, setIsFocused] = useState(false)
  const [flight, setFlight] = useState<Flight>()
  const cardRefs = useRef(new Map<string, HTMLDivElement>())

  const isExpanded = isHovered || isFocused
  const visibleItems = isExpanded ? newItems : newItems.slice(0, 1)
  const peekCount = isExpanded ? 0 : Math.min(newItems.length - 1, MAX_PEEKS)
  // Deepest sliver first so the closer ones paint on top of it.
  const peeks = Array.from({ length: Math.max(peekCount, 0) }, (_, i) => peekCount - i)

  const transition = reduceMotion ? { duration: 0 } : SPRING

  const handleCollapse = (id: string) => {
    setFlight(getFlight(id, cardRefs.current.get(id)))
    collapse(id)
  }

  // AnimatePresence hands every leaving card the latest flight, so each card checks it is
  // the one flying. Cards that leave for another reason tuck away instead.
  const getCardVariants = (id: string) => ({
    hidden: { opacity: 0, scale: 0.98, y: -8 },
    shown: { opacity: 1, scale: 1, y: 0 },
    exit: (current: Flight | undefined) => {
      if (current?.id !== id || reduceMotion) return { opacity: 0, scale: 0.98, y: -8 }
      return {
        opacity: 0,
        scale: 0.1,
        x: current.x,
        y: current.y,
        transition: { duration: 0.4, ease: [0.5, 0, 0.75, 0] as const },
      }
    },
  })

  return (
    <div
      className="fixed right-4 top-(--header-height) z-50 mt-4 flex w-72 flex-col gap-2"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocus={() => setIsFocused(true)}
      onBlur={(event) => {
        const nextTarget = event.relatedTarget
        if (!(nextTarget instanceof Node) || !event.currentTarget.contains(nextTarget)) {
          setIsFocused(false)
        }
      }}
    >
      <AnimatePresence mode="popLayout" initial={false} custom={flight}>
        {visibleItems.map((item, index) => (
          <motion.div
            key={item.id}
            ref={(element) => {
              if (element) cardRefs.current.set(item.id, element)
              else cardRefs.current.delete(item.id)
            }}
            layout={reduceMotion ? false : 'position'}
            className="relative"
            variants={getCardVariants(item.id)}
            custom={flight}
            initial="hidden"
            animate="shown"
            exit="exit"
            transition={transition}
          >
            <AnimatePresence>
              {index === 0 &&
                peeks.map((depth) => (
                  <motion.div
                    key={`peek-${depth}`}
                    aria-hidden="true"
                    className="absolute inset-0 rounded-2xl border bg-surface-75 shadow-lg"
                    style={{ transformOrigin: 'center bottom' }}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1, y: depth * PEEK_OFFSET, scaleX: 1 - depth * 0.06 }}
                    exit={{ opacity: 0, y: 0, scaleX: 1 }}
                    transition={transition}
                  />
                ))}
            </AnimatePresence>
            <div className="relative z-10">
              <InboxBannerSlotProvider value={{ onCollapse: () => handleCollapse(item.id) }}>
                {item.card ?? (
                  <InboxNoticeCard item={item} onCollapse={() => handleCollapse(item.id)} />
                )}
              </InboxBannerSlotProvider>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}
