import { createFileRoute } from '@tanstack/react-router'
import { PageContainer } from 'ui-patterns/PageContainer'
import {
  PageHeader,
  PageHeaderAside,
  PageHeaderDescription,
  PageHeaderMeta,
  PageHeaderSummary,
  PageHeaderTitle,
} from 'ui-patterns/PageHeader'
import { PageSection, PageSectionContent } from 'ui-patterns/PageSection'
import { z } from 'zod'

import { EnumeratedTypes } from '@/components/interfaces/Database/EnumeratedTypes/EnumeratedTypes'
import { DocsButton } from '@/components/ui/DocsButton'
import { DOCS_URL } from '@/lib/constants'
import { searchBoolean, searchString } from '@/lib/search-params'

const databaseTypesSearchSchema = z.object({
  search: searchString(),
  new: searchBoolean(),
  edit: searchString(),
  delete: searchString(),
})

export const Route = createFileRoute('/project/$ref/database/types')({
  validateSearch: databaseTypesSearchSchema,
  component: DatabaseEnumeratedTypes,
  staticData: {
    databaseLayoutTitle: 'Enumerated Types',
  },
})

function DatabaseEnumeratedTypes() {
  return (
    <>
      <PageHeader size="default">
        <PageHeaderMeta>
          <PageHeaderSummary>
            <PageHeaderTitle>Database Enumerated Types</PageHeaderTitle>
            <PageHeaderDescription>
              Custom data types that you can use in your database tables or functions
            </PageHeaderDescription>
          </PageHeaderSummary>
          <PageHeaderAside>
            <DocsButton href={`${DOCS_URL}/guides/database/postgres/enums`} />
          </PageHeaderAside>
        </PageHeaderMeta>
      </PageHeader>
      <PageContainer size="default">
        <PageSection>
          <PageSectionContent>
            <EnumeratedTypes />
          </PageSectionContent>
        </PageSection>
      </PageContainer>
    </>
  )
}
