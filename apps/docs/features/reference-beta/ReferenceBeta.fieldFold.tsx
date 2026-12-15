'use client'

import { useState, type ReactNode } from 'react'
import { cn } from 'ui'

interface FieldFoldProps {
  name: string
  childNames: string[]
  description: ReactNode
  children: ReactNode
}

export const FieldFold = ({ name, childNames, description, children }: FieldFoldProps) => {
  const [isOpen, setIsOpen] = useState(true)
  // a "+1" would take the place of the one key it hides, so up to five show in full
  const shown = childNames.length > 5 ? childNames.slice(0, 4) : childNames
  const rest = childNames.length - shown.length

  const handleFoldClick = () => setIsOpen((wasOpen) => !wasOpen)

  return (
    <>
      <button
        type="button"
        tabIndex={0}
        aria-label={`${name} properties`}
        aria-expanded={isOpen}
        onClick={handleFoldClick}
        className={cn(
          'ms-1 cursor-pointer font-mono text-sm text-tertiary-foreground transition-colors',
          'rounded-sm hover:text-foreground focus-visible:text-foreground focus-ring',
          'hit-area-l-1 hit-area-r-2 hit-area-y-1.5'
        )}
      >
        {isOpen ? '{' : `{ ${shown.join(', ')}${rest > 0 ? `, +${rest}` : ''} }`}
      </button>
      {description}
      {isOpen ? children : null}
    </>
  )
}
