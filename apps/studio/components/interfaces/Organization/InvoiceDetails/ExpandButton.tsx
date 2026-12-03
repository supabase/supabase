import { ChevronRightIcon } from 'lucide-react'
import { Button, cn } from 'ui'

interface ExpandButtonProps {
  isExpanded: boolean
  /** Id of the panel the button shows and hides. */
  controls: string
  /** What the button expands, e.g. the line item's name. */
  label: string
  onToggle: () => void
}

export const ExpandButton = ({ isExpanded, controls, label, onToggle }: ExpandButtonProps) => (
  <Button
    variant="default"
    size="tiny"
    className="h-6 w-6 p-0"
    aria-expanded={isExpanded}
    aria-controls={controls}
    aria-label={`${isExpanded ? 'Collapse' : 'Expand'} ${label}`}
    onClick={onToggle}
    icon={
      <ChevronRightIcon
        className={cn('transition-transform', isExpanded && 'rotate-90')}
        aria-hidden="true"
      />
    }
  />
)
