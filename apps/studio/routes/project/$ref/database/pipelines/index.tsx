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
import { ReplicationDiagram } from '@/components/interfaces/Database/Replication/ReplicationDiagram'
import { useReplicationClusters } from '@/components/interfaces/Database/Replication/useReplicationClusters'
import { InstanceConfiguration } from '@/components/interfaces/Settings/Infrastructure/InfrastructureConfiguration/InstanceConfiguration'
import { DocsButton } from '@/components/ui/DocsButton'
import { UnknownInterface } from '@/components/ui/UnknownInterface'
import { useHighAvailability } from '@/hooks/misc/useHighAvailability'
import { useIsFeatureEnabled } from '@/hooks/misc/useIsFeatureEnabled'
import { DOCS_URL } from '@/lib/constants'
import { searchEnum, searchInt } from '@/lib/search-params'

// Preserve legacy `'Read Replica'` bookmarks so `useRedirectLegacyReadReplicaDestination`
// can forward them to Infrastructure instead of stripping the param before mount.
const pipelinesIndexSearchSchema = z.object({
  edit: searchInt(),
  destinationType: searchEnum(['BigQuery', 'DuckLake', 'Snowflake', 'ClickHouse', 'Read Replica']),
})

export const Route = createFileRoute('/project/$ref/database/pipelines/')({
  validateSearch: pipelinesIndexSearchSchema,
  component: DatabasePipelinesPage,
})

function DatabasePipelinesPage() {
  const { ref: projectRef } = Route.useParams()
  const { hasMultipleRegions } = useReplicationClusters()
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
          <PageSectionContent className="flex flex-col gap-12">
            {isPending ? (
              <>
                <p className="sr-only" role="status">
                  Loading pipelines
                </p>
                <div
                  className="flex h-[350px] items-center justify-center gap-8 rounded-md border border-muted"
                  aria-hidden="true"
                >
                  <ShimmeringLoader className="h-14 w-36 py-0" />
                  <ShimmeringLoader className="h-14 w-36 py-0" />
                </div>
                <div className="w-full space-y-4" aria-hidden="true">
                  <div className="flex items-center justify-between">
                    <ShimmeringLoader className="h-8 w-52 py-0" />
                    <div className="flex items-center gap-x-2">
                      <ShimmeringLoader className="h-8 w-8 py-0" />
                      <ShimmeringLoader className="h-8 w-32 py-0" />
                    </div>
                  </div>
                  <GenericTableLoader headers={[null, 'Name', 'Status', 'Region', 'Lag', null]} />
                </div>
              </>
            ) : (
              <>
                <div className="space-y-2">
                  {hasMultipleRegions && (
                    <p className="text-xs text-foreground-light">
                      The diagram shows pipelines in the default region. The list includes all
                      regions.
                    </p>
                  )}
                  <ReplicationDiagram />
                </div>
                <Destinations />
              </>
            )}
          </PageSectionContent>
        </PageSection>
      </PageContainer>
    </>
  )
}
