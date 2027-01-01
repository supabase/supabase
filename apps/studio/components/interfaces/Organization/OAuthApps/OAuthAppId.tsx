import { cn, Tooltip, TooltipContent, TooltipTrigger } from 'ui'
import { Input } from 'ui-patterns/DataInputs/Input'

import CopyButton from '@/components/ui/CopyButton'

const shortenId = (id: string) => (id.length > 20 ? `${id.slice(0, 2)}****${id.slice(-4)}` : id)

export const OAuthAppId = ({
  id,
  className,
  shorten = true,
}: {
  id: string
  className?: string
  // Set to false to always show the whole ID (used where there is room, like the edit panel).
  shorten?: boolean
}) =>
  shorten ? (
    <div className={cn('flex items-center gap-x-2', className)}>
      <Tooltip>
        <TooltipTrigger asChild>
          <p className="text-xs font-mono whitespace-nowrap cursor-default">{shortenId(id)}</p>
        </TooltipTrigger>
        <TooltipContent>{id}</TooltipContent>
      </Tooltip>
      <CopyButton variant="default" iconOnly text={id} className="px-1" />
    </div>
  ) : (
    <Input
      copy
      readOnly
      value={id}
      aria-label="ID"
      containerClassName={className}
      className="font-mono text-xs"
    />
  )
