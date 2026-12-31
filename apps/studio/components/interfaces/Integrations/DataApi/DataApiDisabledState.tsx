import { AlertCircleIcon } from 'lucide-react'
import { Alert, AlertDescription, AlertTitle } from 'ui'

import { InlineLink } from '@/components/ui/InlineLink'
import { useProjectRef } from '@/hooks/misc/routeParams'

interface DataApiDisabledStateProps {
  description: string
}

export const DataApiDisabledState = ({ description }: DataApiDisabledStateProps) => {
  const projectRef = useProjectRef()

  return (
    <div className="flex w-full p-10">
      <Alert className="max-w-md mx-auto">
        <AlertCircleIcon size={16} />
        <AlertTitle>Data API is disabled</AlertTitle>
        <AlertDescription>
          Enable the Data API in the{' '}
          <InlineLink href={`/project/${projectRef}/integrations/data_api/overview`}>
            Overview
          </InlineLink>{' '}
          tab to {description}.
        </AlertDescription>
      </Alert>
    </div>
  )
}
