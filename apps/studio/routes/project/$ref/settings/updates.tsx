import { createFileRoute, notFound } from '@tanstack/react-router'
import { PageContainer } from 'ui-patterns/PageContainer'
import {
  PageHeader,
  PageHeaderAside,
  PageHeaderDescription,
  PageHeaderMeta,
  PageHeaderSummary,
  PageHeaderTitle,
} from 'ui-patterns/PageHeader'

import { SHOW_PROJECT_UPDATES_PREVIEW } from '@/components/interfaces/ProjectUpdates/preview'
import { ProjectUpdates } from '@/components/interfaces/ProjectUpdates/ProjectUpdates'
import { DocsButton } from '@/components/ui/DocsButton'
import { DOCS_URL } from '@/lib/constants'

export const Route = createFileRoute('/project/$ref/settings/updates')({
  beforeLoad: () => {
    if (!SHOW_PROJECT_UPDATES_PREVIEW) throw notFound()
  },
  component: ProjectUpdatesPage,
  staticData: { settingsLayoutTitle: 'Updates' },
})

function ProjectUpdatesPage() {
  const { ref } = Route.useParams()
  return (
    <>
      <PageHeader size="small">
        <PageHeaderMeta>
          <PageHeaderSummary>
            <PageHeaderTitle>Updates</PageHeaderTitle>
            <PageHeaderDescription>Routine security and reliability updates</PageHeaderDescription>
          </PageHeaderSummary>
          <PageHeaderAside>
            <DocsButton href={`${DOCS_URL}/guides/platform/maintenance-windows`} />
          </PageHeaderAside>
        </PageHeaderMeta>
      </PageHeader>
      <PageContainer size="small">
        <ProjectUpdates key={ref} projectRef={ref} />
      </PageContainer>
    </>
  )
}
