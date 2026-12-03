import type { ReactNode } from 'react'
import { cn } from 'ui'

/**
 * Shared grids for invoice line items. On wide screens:
 * - `default`: leading · name · quantity · amount · links
 * - `projected`: leading · name · usage · so far · projected · links (upcoming invoice)
 * On narrow screens the name and amount share the first line, with the rest below.
 */
const GRID_CLASSNAMES = {
  default:
    'grid grid-cols-[1.75rem_minmax(0,1fr)_auto] gap-x-3 gap-y-1 md:grid-cols-[1.75rem_minmax(0,1fr)_minmax(0,13rem)_7rem_7rem] md:gap-x-4',
  projected:
    'grid grid-cols-[1.75rem_minmax(0,1fr)_auto] gap-x-3 gap-y-1 md:grid-cols-[1.75rem_minmax(0,1fr)_minmax(0,11rem)_6rem_9rem_5rem] md:gap-x-4',
}

export type LineItemRowVariant = keyof typeof GRID_CLASSNAMES

interface LineItemRowProps {
  variant?: LineItemRowVariant
  leading?: ReactNode
  name: ReactNode
  quantity?: ReactNode
  amount: ReactNode
  /** `projected` variant only. */
  projected?: ReactNode
  links?: ReactNode
  className?: string
}

export const LineItemRow = ({
  variant = 'default',
  leading,
  name,
  quantity,
  amount,
  projected,
  links,
  className,
}: LineItemRowProps) => {
  const isProjected = variant === 'projected'
  return (
    <div className={cn(GRID_CLASSNAMES[variant], 'items-center px-4 py-3 md:px-6', className)}>
      <div className="col-start-1 row-start-1 flex items-center">{leading}</div>
      <div className="col-start-2 row-start-1 min-w-0">{name}</div>
      <div className="col-start-2 row-start-2 min-w-0 md:col-start-3 md:row-start-1">
        {quantity}
      </div>
      <div className="col-start-3 row-start-1 text-right font-mono text-sm text-foreground md:col-start-4">
        {amount}
      </div>
      {isProjected && (
        <div className="col-start-3 row-start-2 text-right md:col-start-5 md:row-start-1">
          {projected}
        </div>
      )}
      <div
        className={cn(
          'col-start-2 row-start-3 flex items-center gap-x-3 text-sm md:row-start-1 md:justify-end',
          isProjected ? 'gap-x-2 md:col-start-6' : 'md:col-start-5'
        )}
      >
        {links}
      </div>
    </div>
  )
}

/** Column headers after the expand and name columns. The links column has none. */
const HEADER_LABELS: Record<LineItemRowVariant, string[]> = {
  default: ['Quantity', 'Amount'],
  projected: ['Quantity', 'Amount so far', 'Projected amount'],
}

/**
 * Visual column headers. Empty cells keep every label over its column: screen-reader-only text
 * would be positioned absolutely and drop out of the grid, shifting the labels left.
 */
export const LineItemHeaderRow = ({ variant = 'default' }: { variant?: LineItemRowVariant }) => (
  <div
    className={cn(
      GRID_CLASSNAMES[variant],
      'hidden border-b px-4 py-2 font-mono text-xs uppercase tracking-wide text-foreground-lighter md:grid md:px-6'
    )}
    aria-hidden="true"
  >
    <span />
    <span />
    {HEADER_LABELS[variant].map((label, idx) => (
      <span key={label} className={cn(idx > 0 && 'text-right')}>
        {label}
      </span>
    ))}
    <span />
  </div>
)
