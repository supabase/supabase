import { createFileRoute } from '@tanstack/react-router'
import { useParams } from 'common'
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

import { Destinations } from '@/components/interfaces/Database/Replication/Destinations'
import { ReplicationDiagram } from '@/components/interfaces/Database/Replication/ReplicationDiagram'
import { InstanceConfiguration } from '@/components/interfaces/Settings/Infrastructure/InfrastructureConfiguration/InstanceConfiguration'
import { DocsButton } from '@/components/ui/DocsButton'
import { UnsupportedCapabilityEmptyState } from '@/components/ui/ProjectCapability/UnsupportedCapabilityEmptyState'
import { UnknownInterface } from '@/components/ui/UnknownInterface'
import { useHighAvailability } from '@/hooks/misc/useHighAvailability'
import { useIsFeatureEnabled } from '@/hooks/misc/useIsFeatureEnabled'
import { useProjectCapability } from '@/hooks/misc/useProjectType'
import { DOCS_URL } from '@/lib/constants'

export const Route = createFileRoute('/project/$ref/database/pipelines/')({
  component: DatabasePipelinesPage,
})

function DatabasePipelinesPage() {
  const { ref: projectRef } = useParams()
  const { isHighAvailability } = useHighAvailability()
  const { isSupported: isPipelinesSupported, isPending } = useProjectCapability('pipelines')
  const showPipelines = useIsFeatureEnabled('database:replication')

  if (!showPipelines) {
    return <UnknownInterface urlBack={`/project/${projectRef}/database/schemas`} />
  }

  // High Availability projects show their cluster topology in place of pipelines
  if (!isPipelinesSupported && isHighAvailability) {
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

  if (!isPipelinesSupported) {
    return (
      <PageContainer size="large">
        <PageSection>
          <PageSectionContent>
            <UnsupportedCapabilityEmptyState capability="pipelines" feature="Pipelines" />
          </PageSectionContent>
        </PageSection>
      </PageContainer>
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
                  <GenericTableLoader
                    headers={[null, 'Name', 'Status', 'Lag', 'Publication', null]}
                  />
                </div>
              </>
            ) : (
              <>
                <ReplicationDiagram />
                <Destinations />
              </>
            )}
          </PageSectionContent>
        </PageSection>
      </PageContainer>
    </>
  )
}
