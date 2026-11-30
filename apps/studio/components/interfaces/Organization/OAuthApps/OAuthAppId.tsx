import { useState } from 'react'
import { cn } from 'ui'

import CopyButton from '@/components/ui/CopyButton'

// Shows the start and end of an ID (e.g. 65****9a71) so two IDs fit in a table row.
// Clicking the ID shows the whole value; the copy button always copies the whole value.
export const shortenId = (id: string) =>
  id.length > 20 ? `${id.slice(0, 2)}****${id.slice(-4)}` : id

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
  const [expanded, setExpanded] = useState(false)

  if (!shorten) {
    return (
      <div className={cn('flex items-center gap-x-2', className)}>
        <p className="text-xs font-mono break-all">{id}</p>
        <CopyButton variant="default" iconOnly text={id} className="px-1" />
      </div>
    )
  }

  return (
    <div className={cn('flex items-center gap-x-2', className)}>
      <button
        type="button"
        tabIndex={0}
        title={expanded ? 'Click to shorten' : 'Click to show the full ID'}
        aria-expanded={expanded}
        onClick={() => setExpanded((value) => !value)}
        className={cn(
          'text-xs font-mono text-left',
          expanded ? 'min-w-[17rem] break-all' : 'whitespace-nowrap'
        )}
      >
        {expanded ? id : shortenId(id)}
      </button>
      <CopyButton variant="default" iconOnly text={id} className="px-1" />
    </div>
  )
}
