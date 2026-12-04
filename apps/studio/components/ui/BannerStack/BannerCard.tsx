import { XIcon } from 'lucide-react'
import { Button, Card, CardContent, cn } from 'ui'

import { useInboxBannerSlot } from '@/components/interfaces/Inbox/InboxBannerSlot'
import { BASE_PATH } from '@/lib/constants'

interface BannerCardProps {
  onDismiss?: () => void
  children: React.ReactNode
  className?: string
  background?: React.ReactNode
  dismissButtonClassName?: string
}

export const BannerCard = ({
  onDismiss,
  children,
  className,
  background,
  dismissButtonClassName,
}: BannerCardProps) => {
  // As a notification, closing a card sends it to the inbox instead of dismissing it.
  const inboxSlot = useInboxBannerSlot()

  return (
    <Card className={cn('relative overflow-hidden shadow-lg rounded-2xl', className)}>
      {background ?? (
        <div className="absolute -inset-16 z-0 opacity-100 pointer-events-none">
          <img
            src={`${BASE_PATH}/img/reports/bg-grafana-dark.svg`}
            alt=""
            aria-hidden="true"
            className="w-full h-full object-cover object-right hidden dark:block"
          />
          <img
            src={`${BASE_PATH}/img/reports/bg-grafana-light.svg`}
            alt=""
            aria-hidden="true"
            className="w-full h-full object-cover object-right dark:hidden"
          />
          <div className="absolute inset-0 bg-linear-to-r from-background-alternative to-transparent" />
        </div>
      )}

      <CardContent className="relative z-10 p-6">
        {onDismiss && (
          <div className="absolute top-4 right-4 z-20">
            <Button
              variant="text"
              size="tiny"
              type="button"
              icon={<XIcon size={16} strokeWidth={1.5} />}
              onClick={(e) => {
                e.preventDefault()
                if (inboxSlot) return inboxSlot.onCollapse()
                onDismiss()
              }}
              className={cn('opacity-75 hover:opacity-100 px-1', dismissButtonClassName)}
              aria-label={inboxSlot ? 'Move to inbox' : 'Close banner'}
            />
          </div>
        )}
        {children}
      </CardContent>
    </Card>
  )
}
