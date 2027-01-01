import { CheckIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from 'ui'

export type CliLoginStep = 'approve' | 'failed' | 'code'

const STEP_ONE_MARK: Record<CliLoginStep, ReactNode> = {
  approve: '1',
  failed: '!',
  code: <CheckIcon className="size-3" strokeWidth={3} />,
}

export const CliLoginSteps = ({ step }: { step: CliLoginStep }) => {
  const isCodeStep = step === 'code'

  return (
    <ol aria-label="Sign-in steps" className="mt-3 flex items-center justify-center gap-2 text-xs">
      <li
        aria-current={isCodeStep ? undefined : 'step'}
        className="flex items-center gap-1.5 text-foreground"
      >
        <span
          aria-hidden="true"
          className={cn(
            'flex size-[18px] items-center justify-center rounded-full text-xs font-medium text-background',
            step === 'failed' ? 'bg-destructive' : 'bg-brand'
          )}
        >
          {STEP_ONE_MARK[step]}
        </span>
        Approve
      </li>
      <li aria-hidden="true" className="h-px w-6 bg-border-strong" />
      <li
        aria-current={isCodeStep ? 'step' : undefined}
        className={cn(
          'flex items-center gap-1.5',
          isCodeStep ? 'text-foreground' : 'text-foreground-lighter'
        )}
      >
        <span
          aria-hidden="true"
          className={cn(
            'flex size-[18px] items-center justify-center rounded-full border text-xs font-medium',
            isCodeStep
              ? 'border-brand bg-brand text-background'
              : 'border-foreground-muted text-foreground-lighter'
          )}
        >
          2
        </span>
        Enter code
      </li>
    </ol>
  )
}
