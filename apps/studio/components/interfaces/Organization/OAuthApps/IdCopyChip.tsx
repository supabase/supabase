import { CheckIcon, CopyIcon } from 'lucide-react'
import { useState } from 'react'
import { copyToClipboard, Tooltip, TooltipContent, TooltipTrigger } from 'ui'

export const IdCopyChip = ({ id, label }: { id: string; label: string }) => {
  const [isCopied, setIsCopied] = useState(false)

  const handleCopy = (e: React.SyntheticEvent) => {
    e.stopPropagation()
    copyToClipboard(id)
    setIsCopied(true)
    setTimeout(() => setIsCopied(false), 2000)
  }

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          tabIndex={0}
          onClick={handleCopy}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault()
              handleCopy(e)
            }
          }}
          className="inline-flex items-center gap-x-1 cursor-pointer border border-transparent border-dashed rounded-sm transition-colors hover:bg-surface-100 hover:border hover:border-strong group font-mono text-xs text-foreground-lighter hover:text-foreground-light px-1 -ml-1 whitespace-nowrap"
        >
          {id}
          {isCopied ? (
            <CheckIcon size={12} strokeWidth={1.25} className="text-primary" />
          ) : (
            <CopyIcon
              size={12}
              strokeWidth={1.25}
              className="opacity-0 group-hover:opacity-100 transition-opacity"
            />
          )}
        </button>
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  )
}
