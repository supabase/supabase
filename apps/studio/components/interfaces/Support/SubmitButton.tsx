import { useFormState } from 'react-hook-form'
import { Button, cn } from 'ui'

interface SubmitButtonProps {
  isSending: boolean
  isRelayEmail: boolean
  userEmail: string | null | undefined
  className?: string
  descriptionClassName?: string
}

export function SubmitButton({
  isSending,
  isRelayEmail,
  userEmail,
  className,
  descriptionClassName,
}: SubmitButtonProps) {
  const { isSubmitting } = useFormState()
  const isPending = isSubmitting || isSending

  return (
    <div className={cn('flex flex-col gap-3', className)}>
      <Button
        variant="primary"
        type="submit"
        size="small"
        block
        disabled={isPending || isRelayEmail}
        loading={isPending}
      >
        Send support request
      </Button>
      <p className={cn('text-xs text-foreground-lighter text-balance pr-4', descriptionClassName)}>
        {isRelayEmail ? (
          'Change your primary email before sending a support request.'
        ) : (
          <>
            We will contact you at{' '}
            <span className="text-foreground font-medium">{userEmail ?? 'your email'}</span>. Please
            ensure emails from supabase.com are allowed.
          </>
        )}
      </p>
    </div>
  )
}
