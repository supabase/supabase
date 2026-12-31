import { TimestampInfo } from 'ui-patterns/TimestampInfo'

export const NoticeDate = ({ date, label }: { date: string; label: string }) => (
  <TimestampInfo
    className="border-dashed border-foreground-light! text-sm whitespace-nowrap"
    utcTimestamp={date}
    label={label}
  />
)
