import { Button } from 'ui'

import type { SqlSnippetSource } from '@/components/interfaces/SQLEditor/querySource'
import { AlertError } from '@/components/ui/AlertError'
import { isStudioError } from '@/lib/errors/studio-errors'
import { getErrorMessage } from '@/lib/get-error-message'

interface ContentSearchErrorProps {
  projectRef?: string
  source?: SqlSnippetSource
  error: unknown
  onRetry: () => void
}

export const ContentSearchError = ({
  projectRef,
  source,
  error,
  onRetry,
}: ContentSearchErrorProps) => {
  const details = isStudioError(error)
    ? error
    : { message: getErrorMessage(error, 'Request failed') }

  return (
    <AlertError
      className="mx-4 mb-2 w-auto"
      projectRef={projectRef}
      error={details}
      subject={source ? `Failed to load ${source} queries` : 'Failed to load queries'}
      showInstructions={false}
      additionalActions={
        <Button variant="default" onClick={onRetry}>
          Retry
        </Button>
      }
    />
  )
}
