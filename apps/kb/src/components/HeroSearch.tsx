import { SEARCH_DIALOG_MORPH_CLASS } from 'docs-search/dialog-morph'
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
        SEARCH_DIALOG_MORPH_CLASS.dialog,
        'in-data-hero-search-open:invisible',
        'in-data-hero-search-open:[view-transition-name:none]'
      )}
    >
      <Search
        aria-hidden
        className={cn(
          'size-4.5 shrink-0',
          SEARCH_DIALOG_MORPH_CLASS.icon,
          'in-data-hero-search-open:[view-transition-name:none]'
        )}
        strokeWidth={2.25}
      />
      <span
        className={cn(
          'flex-1 truncate px-2.5',
          SEARCH_DIALOG_MORPH_CLASS.input,
          'in-data-hero-search-open:[view-transition-name:none]'
        )}
      >
        Search guides
      </span>
      <KeyboardShortcut keys={['Meta', 'K']} />
    </button>
  )
}
