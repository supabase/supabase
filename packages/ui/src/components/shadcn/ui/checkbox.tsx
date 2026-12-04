'use client'

import { Check } from 'lucide-react'
import { CheckboxIndicator, Checkbox as CheckboxPrimitive } from '@ui-sdk/react/checkbox'
import * as React from 'react'

import { useOwnLabel } from '../../../lib/own-name'
import { cn } from '../../../lib/utils/cn'
import { getExplicitTabIndex } from '../../../lib/utils/getExplicitTabIndex'

export type CheckboxProps = React.ComponentPropsWithoutRef<typeof CheckboxPrimitive>

const Checkbox: React.ForwardRefExoticComponent<
  CheckboxProps & React.RefAttributes<HTMLButtonElement>
> = React.forwardRef<HTMLButtonElement, CheckboxProps>(
  ({ className, disabled, tabIndex, ...props }, ref) => {
    const computedTabIndex = getExplicitTabIndex(tabIndex, disabled)
    const ownLabel = useOwnLabel(props, ref)

    return (
      <CheckboxPrimitive
        className={cn(
          'peer flex cursor-pointer items-center justify-center h-4 w-4 shrink-0 rounded-sm border border-control bg-control/25 ring-offset-background',
          'transition-colors duration-150 ease-in-out',
          'hover:border-strong',
          'focus-ring',
          'disabled:cursor-not-allowed disabled:opacity-50 data-[checked]:bg-foreground data-[checked]:text-background data-[indeterminate]:bg-foreground data-[indeterminate]:text-background',
          className
        )}
        {...props}
        {...ownLabel}
        disabled={disabled}
        tabIndex={computedTabIndex}
      >
        <CheckboxIndicator className={cn('flex items-center justify-center text-current')}>
          <Check className="h-3 w-3 text-background" strokeWidth={4} />
        </CheckboxIndicator>
      </CheckboxPrimitive>
    )
  }
)
Checkbox.displayName = 'Checkbox'

export { Checkbox }
