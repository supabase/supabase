import { useState } from 'react'
import { cn, Tooltip, TooltipContent, TooltipTrigger } from 'ui'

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
}) => {
  const [copyOpererationStatusText, setCopyOpererationStatusText] = useState('')
  return (
    <div className={cn('flex items-center gap-x-2', className)}>
      {shorten ? (
        <Tooltip>
          <TooltipTrigger asChild>
            <p className="text-xs font-mono whitespace-nowrap cursor-default">{shortenId(id)}</p>
          </TooltipTrigger>
          <TooltipContent>{id}</TooltipContent>
        </Tooltip>
      ) : (
        <p className="text-xs font-mono break-all">{id}</p>
      )}
      <CopyButton
        variant="default"
        iconOnly
        text={id}
        className="px-1"
        onClick={() => setCopyOpererationStatusText('')}
        onCopied={() => setCopyOpererationStatusText('App ID copied to clipboard')}
      />
      <span className="sr-only" aria-live="polite">
        {copyOpererationStatusText}
      </span>
    </div>
  )
}
