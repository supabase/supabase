import { cn, CriticalIcon, InfoIcon, WarningIcon } from 'ui'

import type { InboxSeverity } from '@/state/inbox-state'

const SEVERITY_ICON = {
  critical: { Icon: CriticalIcon, className: 'text-destructive-200 bg-destructive-600' },
  warning: { Icon: WarningIcon, className: 'text-warning-200 bg-warning-600' },
  info: { Icon: InfoIcon, className: undefined },
} as const

export const InboxSeverityIcon = ({
  severity,
  className,
}: {
  severity: InboxSeverity
  className?: string
}) => {
  const { Icon, className: severityClassName } = SEVERITY_ICON[severity]
  return <Icon aria-hidden="true" className={cn('shrink-0', severityClassName, className)} />
}
