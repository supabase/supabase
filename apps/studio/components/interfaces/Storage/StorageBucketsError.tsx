import { SupportCategories } from '@supabase/shared-types/out/constants'
import { Button } from 'ui'
import { Admonition } from 'ui-patterns/Admonition'

import { SupportLink } from '../Support/SupportLink'
import { useProjectRef } from '@/hooks/misc/routeParams'
import type { StudioError } from '@/lib/errors/studio-errors'

export interface StorageBucketsErrorProps {
  error: StudioError
}

const StorageBucketsError = ({ error }: StorageBucketsErrorProps) => {
  const ref = useProjectRef()

  return (
    <div className="storage-container flex items-center justify-center grow">
      <div>
        <Admonition
          type="warning"
          layout="horizontal"
          title="Failed to fetch buckets"
          description={
            <>
              <p className="mb-1">
                Please try refreshing your browser, or contact support if the issue persists
              </p>
              <p>Error: {(error as any)?.message ?? <span>Unknown</span>}</p>
            </>
          }
          actions={
            <Button key="contact-support" asChild className="ml-4">
              <SupportLink
                queryParams={{
                  projectRef: ref,
                  category: SupportCategories.DASHBOARD_BUG,
                  subject: 'Unable to fetch storage buckets',
                }}
              >
                Contact support
              </SupportLink>
            </Button>
          }
        />
      </div>
    </div>
  )
}

export default StorageBucketsError
