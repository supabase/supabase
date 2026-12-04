import { Search } from 'lucide-react'
import { cn, KeyboardShortcut } from 'ui'

import { openKbSearch } from './KbSearch'

export const HeroSearch = () => {
  return (
    <button
      type="button"
      aria-keyshortcuts="Meta+K Control+K"
      data-hero-search
      onClick={openKbSearch}
      className={cn(
        'relative flex h-12 w-full items-center rounded-lg pl-3 pr-4',
        'border border-default bg-surface-75 text-left text-base text-foreground-lighter shadow-raised',
        'transition-colors hover:border-strong hover:text-foreground-light focus-ring',
        '[view-transition-name:search-dialog] in-data-hero-search-open:invisible',
        'in-data-hero-search-open:[view-transition-name:none]'
      )}
    >
      <Search
        aria-hidden
        className={cn(
          'size-4.5 shrink-0 [view-transition-name:search-dialog-icon]',
          'in-data-hero-search-open:[view-transition-name:none]'
        )}
        strokeWidth={2.25}
      />
      <span
        className={cn(
          'flex-1 truncate px-2.5 [view-transition-name:search-dialog-input]',
          'in-data-hero-search-open:[view-transition-name:none]'
        )}
      >
        Search guides
      </span>
      <KeyboardShortcut keys={['Meta', 'K']} />
    </button>
  )
}
