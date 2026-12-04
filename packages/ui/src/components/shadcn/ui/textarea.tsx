'use client'

import { Textarea as TextareaPrimitive } from '@ui-sdk/react/textarea'
import * as React from 'react'

import { useOwnName } from '../../../lib/own-name'
import { cn } from '../../../lib/utils/cn'

// ui-sdk's Textarea uses `onSubmit` for its own submit-on-Enter callback, not the DOM event.
export interface TextareaProps extends Omit<
  React.TextareaHTMLAttributes<HTMLTextAreaElement>,
  'onSubmit'
> {}

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, value, defaultValue, ...props }, ref) => {
    const ownName = useOwnName(props)
    return (
      <TextareaPrimitive
        // ui-sdk fields hold text.
        value={value === undefined || value === null ? undefined : String(value)}
        defaultValue={
          defaultValue === undefined || defaultValue === null ? undefined : String(defaultValue)
        }
        className={cn(
          'flex min-h-[80px] w-full rounded-md border border-control hover:border-control-hover bg-field px-3 py-2 text-sm placeholder:text-foreground-muted focus:border-control-hover focus-visible:border-control-hover focus-ring disabled:cursor-not-allowed disabled:opacity-50 transition-colors duration-200',
          'aria-[invalid=true]:bg-destructive-200 aria-[invalid=true]:border-destructive-400 aria-[invalid=true]:hover:border-destructive aria-[invalid=true]:focus:border-destructive aria-[invalid=true]:focus-visible:border-destructive',
          className
        )}
        ref={ref}
        {...props}
        {...ownName}
      />
    )
  }
)
Textarea.displayName = 'Textarea'

export { Textarea }
