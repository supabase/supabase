import { useFormState } from 'react-hook-form'
import { Button, cn } from 'ui'

import type { SupportEmailCheck } from './useSupportEmail'

interface SubmitButtonProps {
  isSending: boolean
  emailCheck: SupportEmailCheck
  className?: string
  descriptionClassName?: string
}

export function SubmitButton({
  isSending,
  emailCheck,
  className,
  descriptionClassName,
}: SubmitButtonProps) {
  const { isSubmitting } = useFormState()
  const isPending = isSubmitting || isSending || emailCheck.status === 'pending'
  const descriptionClasses = cn(
    'text-xs text-foreground-lighter text-balance pr-4',
    descriptionClassName
  )

  return (
    <div className={cn('flex flex-col gap-3', className)}>
      <Button
        variant="primary"
        type="submit"
        size="small"
        block
        disabled={isPending || emailCheck.status !== 'ready'}
        loading={isPending}
      >
        Send support request
      </Button>
      {emailCheck.status === 'error' && (
        <div className="flex flex-wrap items-center gap-2">
          <p role="alert" className="text-xs text-foreground-light">
            Failed to check your primary email.
          </p>
          <Button
            type="button"
            size="tiny"
            onClick={emailCheck.retry}
            disabled={emailCheck.isRetrying}
            loading={emailCheck.isRetrying}
          >
            Retry email check
          </Button>
        </div>
      )}
      {emailCheck.status === 'relay' && (
        <p className={descriptionClasses}>
          Change your primary email before sending a support request.
        </p>
      )}
      {emailCheck.status === 'ready' && (
        <p className={descriptionClasses}>
          We will contact you at{' '}
          <span className="text-foreground font-medium">{emailCheck.email ?? 'your email'}</span>.
          Please ensure emails from supabase.com are allowed.
        </p>
      )}
    </div>
  )
}
