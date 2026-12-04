import { Inbox } from 'icons'
import { AnimatePresence, motion, useAnimationControls, useReducedMotion } from 'motion/react'
import { useEffect, useRef } from 'react'
import { cn, Popover, PopoverContent, PopoverTrigger } from 'ui'
import { useSnapshot } from 'valtio'

import type { InboxIndicator } from './Inbox.utils'
import { InboxPrototypeControls } from './InboxPrototypeControls'
import { useInboxSummary } from './useInboxSummary'
import { AdvisorPanelContent } from '@/components/ui/AdvisorPanel/AdvisorPanel'
import { ButtonTooltip } from '@/components/ui/ButtonTooltip'
import { useTrack } from '@/lib/telemetry/track'
import { INBOX_BUTTON_ID, inboxState } from '@/state/inbox-state'

const INDICATOR_CLASS_NAME: Record<Exclude<InboxIndicator, 'none'>, string> = {
  critical: 'bg-destructive',
  warning: 'bg-warning',
  unseen: 'bg-brand',
}

/**
 * A band of red light that sweeps across the button every few seconds, so something
 * critical keeps drawing the eye without the button flashing.
 */
const CriticalShine = () => (
  <motion.span
    aria-hidden="true"
    className="pointer-events-none absolute inset-y-0 left-0 w-1/2 -skew-x-12 bg-linear-to-r from-transparent via-destructive/40 to-transparent"
    initial={{ x: '-120%' }}
    animate={{ x: '320%' }}
    transition={{ duration: 1.4, ease: 'easeInOut', repeat: Infinity, repeatDelay: 2.6 }}
  />
)

export const InboxButton = () => {
  const track = useTrack()
  const { collapseCount, isOpen } = useSnapshot(inboxState)
  const reduceMotion = useReducedMotion()

  // Notices only move into the inbox while there is a button to open it.
  useEffect(() => {
    inboxState.triggerCount += 1
    return () => {
      inboxState.triggerCount -= 1
      inboxState.isOpen = false
    }
  }, [])

  // Acknowledge a notification landing in the inbox.
  const controls = useAnimationControls()
  const handledCollapseCount = useRef(collapseCount)
  useEffect(() => {
    if (collapseCount === handledCollapseCount.current) return
    handledCollapseCount.current = collapseCount
    if (reduceMotion) return
    void controls.start({
      scale: [1, 1.25, 1],
      transition: { duration: 0.35, delay: 0.3, ease: 'easeOut' },
    })
  }, [collapseCount, controls, reduceMotion])

  const { criticalCount, indicator } = useInboxSummary()
  const hasCritical = criticalCount > 0
  const label = hasCritical ? `Inbox, ${criticalCount} critical` : 'Inbox'

  const setIsOpen = (open: boolean) => {
    if (open) track('header_advisor_button_clicked')
    inboxState.isOpen = open
  }

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <motion.div className="relative" animate={controls}>
        <PopoverTrigger asChild>
          <ButtonTooltip
            id={INBOX_BUTTON_ID}
            variant="outline"
            size="tiny"
            className={cn(
              'group flex h-[32px] items-center justify-center rounded-full',
              // With something critical waiting, the button grows to say how many, in the
              // danger badge's colors.
              hasCritical ? 'overflow-hidden px-2.5' : 'w-[32px] p-0',
              hasCritical &&
                !isOpen &&
                'border-border-destructive bg-destructive/10 text-destructive hover:border-destructive hover:bg-destructive/20',
              // Open, it is filled like the Assistant button, whatever it holds.
              isOpen && 'bg-foreground text-background'
            )}
            aria-label={label}
            // Tooltip repeats the label; screen readers would read it twice
            aria-describedby={undefined}
            tooltip={{ content: { side: 'bottom', text: isOpen ? undefined : 'Inbox' } }}
          >
            {hasCritical && !isOpen && !reduceMotion && <CriticalShine />}
            {/* One row: the button would otherwise stack the icon above the count. */}
            <span className="flex items-center gap-1.5">
              <Inbox
                size={16}
                strokeWidth={1.5}
                className={cn(
                  'shrink-0',
                  // The tray is drawn in the lower two thirds of its box and capitals sit high
                  // in theirs, so beside a label each is nudged a pixel to meet in the middle.
                  hasCritical && '-translate-y-px',
                  !hasCritical && !isOpen && 'text-foreground-light group-hover:text-foreground',
                  isOpen && 'text-background group-hover:text-background'
                )}
              />
              <AnimatePresence initial={false}>
                {hasCritical && (
                  <motion.span
                    key="critical"
                    // The badge's type style, so the count reads as a danger badge.
                    className="translate-y-px overflow-hidden whitespace-nowrap text-[9px] font-medium uppercase leading-none tracking-[0.07em]"
                    initial={{ width: 0, opacity: 0 }}
                    animate={{ width: 'auto', opacity: 1 }}
                    exit={{ width: 0, opacity: 0 }}
                    transition={{ duration: reduceMotion ? 0 : 0.2, ease: 'easeOut' }}
                  >
                    {criticalCount} critical
                  </motion.span>
                )}
              </AnimatePresence>
            </span>
          </ButtonTooltip>
        </PopoverTrigger>
        {/* The count already says there is something to see. */}
        {indicator !== 'none' && !hasCritical && (
          <span
            className={cn(
              'pointer-events-none absolute top-1.5 right-1.5 h-1.5 w-1.5 rounded-full',
              INDICATOR_CLASS_NAME[indicator]
            )}
          />
        )}
      </motion.div>
      {/* As tall as its content, up to a limit and never past the bottom of the window. */}
      <PopoverContent
        side="bottom"
        align="end"
        className="relative flex max-h-(--radix-popover-content-available-height) w-104 flex-col p-0"
      >
        <div className="flex max-h-160 min-h-0 flex-col overflow-hidden rounded-md">
          <AdvisorPanelContent isOpen={isOpen} onClose={() => setIsOpen(false)} />
        </div>
        <InboxPrototypeControls />
      </PopoverContent>
    </Popover>
  )
}
