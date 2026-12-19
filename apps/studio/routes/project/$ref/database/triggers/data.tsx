import { createFileRoute } from '@tanstack/react-router'
import { PageContainer } from 'ui-patterns/PageContainer'
import { PageSection, PageSectionContent } from 'ui-patterns/PageSection'
import { z } from 'zod'

import { TriggersList } from '@/components/interfaces/Database/Triggers/TriggersList/TriggersList'
import { searchBoolean, searchString, searchStringArray } from '@/lib/search-params'

const triggersDataSearchSchema = z.object({
  search: searchString(),
  tables: searchStringArray(undefined, { acceptLegacyJson: true }),
  new: searchBoolean(),
  edit: searchString(),
  duplicate: searchString(),
  delete: searchString(),
})

export const Route = createFileRoute('/project/$ref/database/triggers/data')({
  validateSearch: triggersDataSearchSchema,
  component: TriggersDataPage,
})

function TriggersDataPage() {
  return (
    <PageContainer size="default">
      <PageSection>
        <PageSectionContent>
          <TriggersList />
        </PageSectionContent>
      </PageSection>
    </PageContainer>
  )
}
