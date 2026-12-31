import { XIcon } from 'lucide-react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { Button, cn } from 'ui'
import { AdmonitionTypeIcon } from 'ui-patterns/Admonition'
import { BannerStripes } from 'ui-patterns/Banners/Banner'

import { useStatusNotices } from './useStatusNotices'
import { InlineLink } from '@/components/ui/InlineLink'

export const StatusNoticeBanner = () => {
  const notices = useStatusNotices()
  const shouldReduceMotion = useReducedMotion()
  const isIncident = notices[0]?.variant === 'warning'

  return (
    <AnimatePresence initial={false}>
      {notices.length > 0 ? (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: shouldReduceMotion ? 0 : 0.2, ease: 'easeOut' }}
          className="-mb-6 overflow-hidden *:mb-6"
        >
          <div
            className={cn(
              'relative overflow-hidden rounded-md border text-sm',
              isIncident ? 'border-warning-400 bg-warning-200' : 'bg-muted/25'
            )}
          >
            <BannerStripes />
            <ul className={cn('relative divide-y', isIncident && 'divide-warning-400')}>
              {notices.map(({ id, variant, title, description, action, onDismiss }) => (
                <li key={id} className="flex items-start gap-3 p-4">
                  <AdmonitionTypeIcon type={variant} />
                  <div className="mt-0.5 flex min-w-0 flex-1 flex-col gap-0.5">
                    <p className="font-medium text-foreground">{title}</p>
                    <div className="flex items-end gap-1.5 text-muted-foreground">
                      <span className="line-clamp-2">{description}</span>
                      <InlineLink href={action.href} className="shrink-0">
                        {action.label}
                      </InlineLink>
                    </div>
                  </div>
                  {onDismiss ? (
                    <Button
                      variant="text"
                      className="mt-px h-auto p-0.5"
                      icon={<XIcon />}
                      aria-label="Dismiss"
                      onClick={onDismiss}
                    />
                  ) : null}
                </li>
              ))}
            </ul>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  )
}
