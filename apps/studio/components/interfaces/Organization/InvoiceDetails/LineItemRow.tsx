import type { ReactNode } from 'react'
import { cn } from 'ui'

/**
 * Shared grid for invoice line items. On wide screens: leading · name · quantity · amount · links.
 * On narrow screens the name and amount share the first line, with quantity and links below.
 */
const GRID_CLASSNAME =
  'grid grid-cols-[1.75rem_minmax(0,1fr)_auto] gap-x-3 gap-y-1 md:grid-cols-[1.75rem_minmax(0,1fr)_minmax(0,13rem)_7rem_7rem] md:gap-x-4'

interface LineItemRowProps {
  leading?: ReactNode
  name: ReactNode
  quantity?: ReactNode
  amount: ReactNode
  links?: ReactNode
  className?: string
}

export const LineItemRow = ({
  leading,
  name,
  quantity,
  amount,
  links,
  className,
}: LineItemRowProps) => (
  <div className={cn(GRID_CLASSNAME, 'items-center px-4 py-3 md:px-6', className)}>
    <div className="col-start-1 row-start-1 flex items-center">{leading}</div>
    <div className="col-start-2 row-start-1 min-w-0">{name}</div>
    <div className="col-start-2 row-start-2 min-w-0 md:col-start-3 md:row-start-1">{quantity}</div>
    <div className="col-start-3 row-start-1 text-right font-mono text-sm text-foreground md:col-start-4">
      {amount}
    </div>
    <div className="col-start-2 row-start-3 flex items-center gap-x-3 text-sm md:col-start-5 md:row-start-1 md:justify-end">
      {links}
    </div>
  </div>
)

export const LineItemHeaderRow = () => (
  <div
    className={cn(
      GRID_CLASSNAME,
      'hidden border-b px-4 py-2 font-mono text-xs uppercase tracking-wide text-foreground-lighter md:grid md:px-6'
    )}
  >
    <span className="sr-only">Expand</span>
    <span>Line item</span>
    <span>Quantity</span>
    <span className="text-right">Amount</span>
    <span className="text-right">Links</span>
  </div>
)
