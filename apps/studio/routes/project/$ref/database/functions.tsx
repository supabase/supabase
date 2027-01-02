import { createFileRoute } from '@tanstack/react-router'
import { PageContainer } from 'ui-patterns/PageContainer'
import {
  PageHeader,
  PageHeaderAside,
  PageHeaderMeta,
  PageHeaderSummary,
  PageHeaderTitle,
} from 'ui-patterns/PageHeader'
import { PageSection, PageSectionContent } from 'ui-patterns/PageSection'
import { z } from 'zod'

import { FunctionsList } from '@/components/interfaces/Database/Functions/FunctionsList/FunctionsList'
import { AlertError } from '@/components/ui/AlertError'
import { DocsButton } from '@/components/ui/DocsButton'
import { NoPermission } from '@/components/ui/NoPermission'
import { DOCS_URL } from '@/lib/constants'
import { useGrant } from '@/lib/grants'
import { searchBoolean, searchString, searchStringArray } from '@/lib/search-params'

const databaseFunctionsSearchSchema = z.object({
  search: searchString(),
  return_type: searchStringArray(undefined, { acceptLegacyJson: true }),
  security: searchStringArray(undefined, { acceptLegacyJson: true }),
  new: searchBoolean(),
  edit: searchString(),
  duplicate: searchString(),
  delete: searchString(),
})

export const Route = createFileRoute('/project/$ref/database/functions')({
  validateSearch: databaseFunctionsSearchSchema,
  component: DatabaseFunctionsPage,
  staticData: {
    databaseLayoutTitle: 'Functions',
  },
})

function DatabaseFunctionsPage() {
  const { ref: projectRef } = Route.useParams()
  const readGrant = useGrant(
    'POST /platform/pg-meta/{ref}/query',
    { projectRef },
    { variant: 'read' }
  )

  if (readGrant.status === 'denied') {
    return <NoPermission isFullPage resourceText="view database functions" />
  }

  if (readGrant.status === 'error') {
    return (
      <AlertError
        error={readGrant.error}
        subject="Failed to check database functions permissions"
      />
    )
  }

  return (
    <>
      <PageHeader size="default">
        <PageHeaderMeta>
          <PageHeaderSummary>
            <PageHeaderTitle>Database Functions</PageHeaderTitle>
          </PageHeaderSummary>
          <PageHeaderAside>
            <DocsButton href={`${DOCS_URL}/guides/database/functions`} />
          </PageHeaderAside>
        </PageHeaderMeta>
      </PageHeader>
      <PageContainer size="default">
        <PageSection>
          <PageSectionContent>
            <FunctionsList />
          </PageSectionContent>
        </PageSection>
      </PageContainer>
    </>
  )
}
