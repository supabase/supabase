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
import { PageSection, PageSectionContent } from 'ui-patterns/PageSection'

import { OrganizationProjectUpdates } from '@/components/interfaces/ProjectUpdates/OrganizationProjectUpdates'
import { SHOW_PROJECT_UPDATES_PREVIEW } from '@/components/interfaces/ProjectUpdates/preview'
import { OrganizationSettingsLayout } from '@/components/layouts/ProjectLayout/OrganizationSettingsLayout'
import { DocsButton } from '@/components/ui/DocsButton'
import { DOCS_URL } from '@/lib/constants'

export const Route = createFileRoute('/_app/org/$slug/project-updates')({
  beforeLoad: () => {
    if (!SHOW_PROJECT_UPDATES_PREVIEW) throw notFound()
  },
  component: OrganizationUpdatesPage,
  staticData: { orgLayoutTitle: 'Project Updates' },
})

function OrganizationUpdatesPage() {
  const { slug } = Route.useParams()
  return (
    <OrganizationSettingsLayout>
      <PageHeader size="small">
        <PageHeaderMeta>
          <PageHeaderSummary>
            <PageHeaderTitle>Project updates</PageHeaderTitle>
            <PageHeaderDescription>
              Scheduled updates across your organization
            </PageHeaderDescription>
          </PageHeaderSummary>
          <PageHeaderAside>
            <DocsButton href={`${DOCS_URL}/guides/platform/maintenance-windows`} />
          </PageHeaderAside>
        </PageHeaderMeta>
      </PageHeader>
      <PageContainer size="small">
        <PageSection>
          <PageSectionContent>
            <OrganizationProjectUpdates slug={slug} />
          </PageSectionContent>
        </PageSection>
      </PageContainer>
    </OrganizationSettingsLayout>
  )
}
