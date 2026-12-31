import { createFileRoute } from '@tanstack/react-router'
import { Admonition } from 'ui-patterns/Admonition'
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
import { GenericTableLoader, ShimmeringLoader } from 'ui-patterns/ShimmeringLoader'
import { z } from 'zod'

import { Destinations } from '@/components/interfaces/Database/Replication/Destinations'
import { InstanceConfiguration } from '@/components/interfaces/Settings/Infrastructure/InfrastructureConfiguration/InstanceConfiguration'
import { DocsButton } from '@/components/ui/DocsButton'
import { UnknownInterface } from '@/components/ui/UnknownInterface'
import { useHighAvailability } from '@/hooks/misc/useHighAvailability'
import { useIsFeatureEnabled } from '@/hooks/misc/useIsFeatureEnabled'
import { DOCS_URL } from '@/lib/constants'
import { searchEnum, searchInt, searchString } from '@/lib/search-params'

// Preserve legacy `'Read Replica'` bookmarks so `useRedirectLegacyReadReplicaDestination`
// can forward them to Infrastructure instead of stripping the param before mount.
const pipelinesIndexSearchSchema = z.object({
  search: searchString(),
  edit: searchInt(),
  destinationType: searchEnum(['BigQuery', 'DuckLake', 'Snowflake', 'ClickHouse', 'Read Replica']),
})

export const Route = createFileRoute('/project/$ref/database/pipelines/')({
  validateSearch: pipelinesIndexSearchSchema,
  component: DatabasePipelinesPage,
})

function DatabasePipelinesPage() {
  const { ref: projectRef } = Route.useParams()
  const { isHighAvailability, isPending } = useHighAvailability()
  const showPipelines = useIsFeatureEnabled('database:replication')

  if (!showPipelines) {
    return <UnknownInterface urlBack={`/project/${projectRef}/database/schemas`} />
  }

  if (isHighAvailability) {
    return (
      <>
        <PageHeader size="large">
          <PageHeaderMeta>
            <PageHeaderSummary>
              <PageHeaderTitle>Pipelines</PageHeaderTitle>
              <PageHeaderDescription>High Availability cluster topology</PageHeaderDescription>
            </PageHeaderSummary>
          </PageHeaderMeta>
        </PageHeader>

        <PageContainer size="large">
          <PageSection>
            <PageSectionContent className="space-y-4">
              <Admonition
                type="note"
                title="Pipeline creation is unavailable for High Availability projects"
              />
              <div className="relative h-[500px] w-full overflow-hidden rounded-md border border-muted">
                <InstanceConfiguration />
              </div>
            </PageSectionContent>
          </PageSection>
        </PageContainer>
      </>
    )
  }

  return (
    <>
      <PageHeader size="large">
        <PageHeaderMeta>
          <PageHeaderSummary>
            <PageHeaderTitle>Pipelines</PageHeaderTitle>
            <PageHeaderDescription>Send data to external destinations</PageHeaderDescription>
          </PageHeaderSummary>

          <PageHeaderAside>
            <DocsButton href={`${DOCS_URL}/guides/database/replication/pipelines`} />
          </PageHeaderAside>
        </PageHeaderMeta>
      </PageHeader>

      <PageContainer size="large">
        <PageSection>
          <PageSectionContent>
            {isPending ? (
              <>
                <p className="sr-only" role="status">
                  Loading pipelines
                </p>
                <div className="w-full space-y-4" aria-hidden="true">
                  <div className="flex items-center justify-between">
                    <ShimmeringLoader className="h-[26px] w-full lg:w-52 py-0" />
                    <div className="flex items-center gap-x-2">
                      <ShimmeringLoader className="h-[26px] w-[26px] py-0" />
                      <ShimmeringLoader className="h-[26px] w-28 py-0" />
                    </div>
                  </div>
                  <GenericTableLoader headers={[null, 'Name', 'Status', 'Region', 'Lag', null]} />
                </div>
              </>
            ) : (
              <Destinations />
            )}
          </PageSectionContent>
        </PageSection>
      </PageContainer>
    </>
  )
}
