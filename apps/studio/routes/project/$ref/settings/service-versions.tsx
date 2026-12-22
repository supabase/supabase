import { createFileRoute, notFound } from '@tanstack/react-router'
import { IS_PLATFORM } from 'common'
import { PageContainer } from 'ui-patterns/PageContainer'
import {
  PageHeader,
  PageHeaderAside,
  PageHeaderDescription,
  PageHeaderMeta,
  PageHeaderSummary,
  PageHeaderTitle,
} from 'ui-patterns/PageHeader'

import { ServiceVersionsSection } from '@/components/interfaces/Settings/ServiceVersions/ServiceVersionsSection'
import { DocsButton } from '@/components/ui/DocsButton'
import { DOCS_URL } from '@/lib/constants'

export const Route = createFileRoute('/project/$ref/settings/service-versions')({
  beforeLoad: () => {
    if (!IS_PLATFORM) throw notFound()
  },
  component: ProjectServiceVersions,
  staticData: { settingsLayoutTitle: 'Service Versions' },
})

function ProjectServiceVersions() {
  const { ref } = Route.useParams()

  return (
    <>
      <PageHeader size="small">
        <PageHeaderMeta>
          <PageHeaderSummary>
            <PageHeaderTitle>Service Versions</PageHeaderTitle>
            <PageHeaderDescription>Versions and upgrade status</PageHeaderDescription>
          </PageHeaderSummary>
          <PageHeaderAside>
            <DocsButton href={`${DOCS_URL}/guides/platform/upgrading`} />
          </PageHeaderAside>
        </PageHeaderMeta>
      </PageHeader>
      <PageContainer size="small">
        <ServiceVersionsSection projectRef={ref} />
      </PageContainer>
    </>
  )
}
