import { useParams } from 'common'
import { cn } from 'ui'
import { Input } from 'ui-patterns/DataInputs/Input'
import { PageContainer } from 'ui-patterns/PageContainer'
import {
  PageHeader,
  PageHeaderDescription,
  PageHeaderMeta,
  PageHeaderSummary,
  PageHeaderTitle,
} from 'ui-patterns/PageHeader'
import {
  PageSection,
  PageSectionContent,
  PageSectionDescription,
  PageSectionMeta,
  PageSectionSummary,
  PageSectionTitle,
} from 'ui-patterns/PageSection'
import { ShimmeringLoader } from 'ui-patterns/ShimmeringLoader'

import { ApiExposureSection } from './ProjectApiExposure'
import { getApiEndpoint } from '@/components/interfaces/Integrations/DataApi/DataApi.utils'
import { DataApiEnableSwitch } from '@/components/interfaces/Settings/API/DataApiEnableSwitch'
import { ProjectLayoutWithAuth } from '@/components/layouts/ProjectLayout'
import { AlertError } from '@/components/ui/AlertError'
import { useProjectApiUrl } from '@/data/config/project-endpoint-query'
import { useProjectPostgrestConfigQuery } from '@/data/config/project-postgrest-config-query'

/**
 * The project's API in one place for a lightweight project: whether it's on, where it lives, and
 * what it serves. Finer settings stay on the Data API page of a Dedicated project.
 */
export const ProjectApiPage = () => {
  const { ref: projectRef } = useParams()
  const { data: config } = useProjectPostgrestConfigQuery({ projectRef })
  const isEnabled = !!config?.db_schema?.trim()

  return (
    <ProjectLayoutWithAuth product="API" browserTitle={{ section: 'API' }}>
      <PageHeader size="small">
        <PageHeaderMeta>
          <PageHeaderSummary>
            <PageHeaderTitle>API</PageHeaderTitle>
            <PageHeaderDescription>
              Your tables and functions over HTTP, through the Data API
            </PageHeaderDescription>
          </PageHeaderSummary>
        </PageHeaderMeta>
      </PageHeader>
      <PageContainer size="small">
        <PageSection>
          <PageSectionContent>
            <DataApiEnableSwitch />
          </PageSectionContent>
        </PageSection>
        <ApiUrlSection isEnabled={isEnabled} />
        <ApiExposureSection />
      </PageContainer>
    </ProjectLayoutWithAuth>
  )
}

/**
 * The project's REST endpoint. A lightweight project has no read replicas or load balancer, so
 * unlike the Data API page there's no database to pick.
 */
const ApiUrlSection = ({ isEnabled }: { isEnabled: boolean }) => {
  const { ref: projectRef } = useParams()
  const { data: resolvedEndpoint, error, isPending, isError } = useProjectApiUrl({ projectRef })
  const endpoint = getApiEndpoint({
    selectedDatabaseId: projectRef,
    projectRef,
    resolvedEndpoint,
    loadBalancers: undefined,
    selectedDatabase: undefined,
  })

  return (
    <PageSection className={cn(!isEnabled && 'pointer-events-none opacity-50')}>
      <PageSectionMeta>
        <PageSectionSummary>
          <PageSectionTitle>API URL</PageSectionTitle>
          <PageSectionDescription>
            RESTful endpoint for querying and managing your database
          </PageSectionDescription>
        </PageSectionSummary>
      </PageSectionMeta>
      <PageSectionContent>
        {isPending && <ShimmeringLoader />}
        {isError && <AlertError error={error} subject="Failed to retrieve the API URL" />}
        {!isPending && !isError && <Input copy readOnly className="font-mono" value={endpoint} />}
      </PageSectionContent>
    </PageSection>
  )
}
