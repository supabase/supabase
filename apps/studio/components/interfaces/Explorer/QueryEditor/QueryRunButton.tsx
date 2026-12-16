import { ChevronDownIcon, PlayIcon } from 'lucide-react'
import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  KeyboardShortcut,
  SplitButtonGroup,
} from 'ui'

import { ButtonTooltip } from '@/components/ui/ButtonTooltip'

/**
 * Run is the main action of a tab, but one of many inside a notebook or chat, so the
 * surface rendering the query says how much weight it gets.
 */
export type QueryRunVariant = 'primary' | 'default'

interface QueryRunButtonProps {
  isExecuting: boolean
  disabled: boolean
  hasSelection: boolean
  variant: QueryRunVariant
  onRun: () => void
  onRunSelected: () => void
}

export const QueryRunButton = ({
  isExecuting,
  disabled,
  hasSelection,
  variant,
  onRun,
  onRunSelected,
}: QueryRunButtonProps) => {
  return (
    <SplitButtonGroup className="ml-1 w-fit">
      <ButtonTooltip
        type="button"
        variant={variant}
        size="tiny"
        loading={isExecuting}
        disabled={disabled}
        icon={<PlayIcon size={16} strokeWidth={2} />}
        onClick={onRun}
        tooltip={{
          content: {
            side: 'bottom',
            text: (
              <div className="flex items-center gap-2.5">
                <span>Run query</span>
                <KeyboardShortcut keys={['Meta', 'Enter']} />
              </div>
            ),
          },
        }}
      >
        Run
      </ButtonTooltip>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            type="button"
            variant={variant}
            size="tiny"
            disabled={disabled}
            aria-label="More actions"
            className="shrink-0 px-1 py-1.25"
            icon={<ChevronDownIcon />}
          />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-48">
          <DropdownMenuItem disabled={!hasSelection} onClick={onRunSelected}>
            Run selected SQL
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </SplitButtonGroup>
  )
}
