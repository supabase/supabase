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

import { ServiceVersionsSection } from '@/components/interfaces/Settings/Updates/ServiceVersionsSection'
import { DocsButton } from '@/components/ui/DocsButton'
import { DOCS_URL } from '@/lib/constants'

export const Route = createFileRoute('/project/$ref/settings/updates')({
  beforeLoad: () => {
    if (!IS_PLATFORM) throw notFound()
  },
  component: ProjectUpdates,
  staticData: { settingsLayoutTitle: 'Updates' },
})

function ProjectUpdates() {
  return (
    <>
      <PageHeader size="small">
        <PageHeaderMeta>
          <PageHeaderSummary>
            <PageHeaderTitle>Updates</PageHeaderTitle>
            <PageHeaderDescription>Latest versions and available upgrades</PageHeaderDescription>
          </PageHeaderSummary>
          <PageHeaderAside>
            <DocsButton href={`${DOCS_URL}/guides/platform/upgrading`} />
          </PageHeaderAside>
        </PageHeaderMeta>
      </PageHeader>
      <PageContainer size="small">
        <ServiceVersionsSection />
      </PageContainer>
    </>
  )
}
