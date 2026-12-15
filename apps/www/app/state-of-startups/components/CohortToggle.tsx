'use client'

import { cn } from 'ui'

export interface CohortToggleOption {
  label: string
  filter: string | string[] | null
}

interface CohortToggleProps {
  eyebrow: string
  options: CohortToggleOption[]
  value: string
  onValueChange: (label: string) => void
}

export function CohortToggle({ eyebrow, options, value, onValueChange }: CohortToggleProps) {
  return (
    <div className="flex flex-col gap-2 px-8 py-6 border-t border-muted">
      <span className="text-foreground-lighter text-xs font-mono uppercase tracking-widest">
        {eyebrow}
      </span>
      <div className="flex flex-wrap gap-1.5">
        {options.map((option) => {
          const isActive = option.label === value
          return (
            <button
              tabIndex={0}
              key={option.label}
              type="button"
              aria-pressed={isActive}
              onClick={() => onValueChange(option.label)}
              className={cn(
                'relative px-3 py-1 text-xs font-mono uppercase tracking-wider border rounded-full transition-colors',
                'after:absolute after:inset-x-0 after:-top-0.5 after:-bottom-4',
                isActive
                  ? 'border-brand-500/40 bg-brand-300/40 text-primary'
                  : 'border-overlay text-foreground-light hover:text-foreground hover:bg-surface-100 focus-visible:text-foreground focus-visible:bg-surface-100'
              )}
            >
              {option.label}
            </button>
          )
        })}
      </div>
    </div>
  )
}
