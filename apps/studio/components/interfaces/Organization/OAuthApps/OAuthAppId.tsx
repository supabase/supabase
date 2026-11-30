import { cn } from 'ui'

import CopyButton from '@/components/ui/CopyButton'

export const OAuthAppId = ({ id, className }: { id: string; className?: string }) => (
  <div className={cn('flex items-center gap-x-2', className)}>
    <p className="text-xs font-mono whitespace-nowrap">{id}</p>
    <CopyButton variant="default" iconOnly text={id} className="px-1" />
  </div>
)
