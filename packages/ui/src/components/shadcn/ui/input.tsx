'use client'

import { Input as InputPrimitive } from '@ui-sdk/react/input'
import { cva, VariantProps } from 'class-variance-authority'
import * as React from 'react'

import { SIZE_VARIANTS, SIZE_VARIANTS_DEFAULT } from '../../../lib/constants'
import { useOwnName } from '../../../lib/own-name'
import { cn } from '../../../lib/utils/cn'

export interface InputProps
  extends
    Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'>,
    VariantProps<typeof InputVariants> {}

export const InputVariants = cva(
  cn(
    'flex h-10 w-full rounded-md border border-control hover:border-control-hover read-only:border-button bg-field px-3 py-2 text-sm file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-foreground-muted read-only:text-foreground-light',
    'focus:border-control-hover focus-ring disabled:cursor-not-allowed disabled:text-foreground-muted transition-colors duration-200',
    'aria-[invalid=true]:bg-destructive-200 aria-[invalid=true]:border-destructive-400 aria-[invalid=true]:hover:border-destructive aria-[invalid=true]:focus:border-destructive aria-[invalid=true]:focus-visible:border-destructive'
  ),
  {
    variants: {
      size: {
        ...SIZE_VARIANTS,
      },
    },
    defaultVariants: {
      size: SIZE_VARIANTS_DEFAULT,
    },
  }
)

function toFieldText(value: InputProps['value']): string | undefined {
  if (value === undefined || value === null) return undefined
  return Array.isArray(value) ? value.join(',') : String(value)
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, size = 'small', value, defaultValue, ...props }, ref) => {
    const ownName = useOwnName(props)
    return (
      <InputPrimitive
        type={type}
        ref={ref}
        // ui-sdk fields hold text; number inputs here pass numbers, which the DOM stores as text anyway.
        value={toFieldText(value)}
        defaultValue={toFieldText(defaultValue)}
        {...props}
        {...ownName}
        className={cn(InputVariants({ size }), className)}
      />
    )
  }
)

Input.displayName = 'Input'

export { Input }
