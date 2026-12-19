import { createFileRoute } from '@tanstack/react-router'
import { PageContainer } from 'ui-patterns/PageContainer'
import { PageSection, PageSectionContent } from 'ui-patterns/PageSection'
import { z } from 'zod'

import { EventTriggersList } from '@/components/interfaces/Database/Triggers/EventTriggersList/EventTriggersList'
import { searchString, searchStringArray } from '@/lib/search-params'

const eventTriggersSearchSchema = z.object({
  search: searchString(),
  owner: searchStringArray(undefined, { acceptLegacyJson: true }).transform((owners) =>
    owners?.filter((owner) => owner !== '')
  ),
})

// `stringifySearch` omits empty arrays, which would revert an explicitly cleared `owner: []`
// ("all owners") back to the default `['postgres']` filter. Encoding `[]` as `['']` serializes
// `?owner=`, which `eventTriggersSearchSchema` parses back to `[]`.
const preserveEmptyOwnerMiddleware = <TSearch extends { owner?: readonly string[] }>({
  search,
  next,
}: {
  search: TSearch
  next: (newSearch: TSearch) => TSearch
}): TSearch => {
  const result = next(search)
  return Array.isArray(result.owner) && result.owner.length === 0
    ? { ...result, owner: [''] }
    : result
}

export const Route = createFileRoute('/project/$ref/database/triggers/event')({
  validateSearch: eventTriggersSearchSchema,
  search: {
    middlewares: [preserveEmptyOwnerMiddleware],
  },
  component: TriggersSchemaPage,
})

function TriggersSchemaPage() {
  return (
    <PageContainer size="default">
      <PageSection>
        <PageSectionContent>
          <EventTriggersList />
        </PageSectionContent>
      </PageSection>
    </PageContainer>
  )
}
