import { FilterIcon } from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from 'ui'

import { SNIPPET_FILTERS, type SnippetFilter } from './ExplorerLayout.constants'
import { ButtonTooltip } from '@/components/ui/ButtonTooltip'

const isSnippetFilter = (value: string): value is SnippetFilter =>
  SNIPPET_FILTERS.some((filter) => filter.value === value)

export const ExplorerSnippetFilter = ({
  value,
  onChange,
}: {
  value: SnippetFilter
  onChange: (value: SnippetFilter) => void
}) => {
  const isFiltered = value !== 'all'

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <ButtonTooltip
          className="h-[32px] md:h-[28px] px-1.5"
          variant={isFiltered ? 'default' : 'dashed'}
          icon={<FilterIcon />}
          aria-label="Filter"
          tooltip={{ content: { side: 'bottom', text: 'Filter' } }}
        />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-40">
        <DropdownMenuRadioGroup
          value={value}
          onValueChange={(next) => {
            if (isSnippetFilter(next)) onChange(next)
          }}
        >
          {SNIPPET_FILTERS.map((filter) => (
            <DropdownMenuRadioItem key={filter.value} value={filter.value}>
              {filter.label}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
