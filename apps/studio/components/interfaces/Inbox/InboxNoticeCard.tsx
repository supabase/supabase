import { XIcon } from 'lucide-react'
import { Button, Card, CardContent, cn } from 'ui'

import type { InboxItem } from './Inbox.utils'
import { InboxSeverityIcon } from './InboxSeverityIcon'

export const INBOX_LINK_CLASS_NAME =
  '[&_a]:underline [&_a]:underline-offset-2 [&_a]:decoration-foreground-muted/80 [&_a]:hover:decoration-foreground [&_a]:hover:text-foreground [&_a]:transition-colors'

/**
 * The card a notice shows as a notification. Announcement banners bring their own card.
 */
export const InboxNoticeCard = ({
  item,
  onCollapse,
}: {
  item: InboxItem
  onCollapse: () => void
}) => {
  return (
    <Card className="relative rounded-2xl shadow-lg">
      <CardContent className="flex items-start gap-3 border-none p-4 pr-10">
        <InboxSeverityIcon severity={item.severity} className="mt-0.5" />
        <div className="flex min-w-0 flex-col gap-y-1">
          <p className="text-sm font-medium text-foreground text-balance">{item.title}</p>
          <div className={cn('text-xs text-foreground-light text-pretty', INBOX_LINK_CLASS_NAME)}>
            {item.description}
          </div>
        </div>
        <Button
          variant="text"
          size="tiny"
          className="absolute right-3 top-3 px-1 opacity-75 hover:opacity-100"
          icon={<XIcon size={16} strokeWidth={1.5} />}
          aria-label="Move to inbox"
          onClick={onCollapse}
        />
      </CardContent>
    </Card>
  )
}
