import { createFileRoute, Link, stripSearchParams } from '@tanstack/react-router'
import { useIsMFAEnabled } from 'common'
import { Button } from 'ui'
import { Admonition } from 'ui-patterns/Admonition'
import { PageContainer } from 'ui-patterns/PageContainer'
import {
  PageHeader,
  PageHeaderMeta,
  PageHeaderSummary,
  PageHeaderTitle,
} from 'ui-patterns/PageHeader'
import { PageSection } from 'ui-patterns/PageSection'

import { ProjectList } from '@/components/interfaces/Home/ProjectList/ProjectList'
import {
  PROJECT_LIST_SEARCH_DEFAULTS,
  projectListSearchSchema,
} from '@/components/interfaces/Home/ProjectList/ProjectListSort.utils'
import { HomePageActions } from '@/components/interfaces/HomePageActions'
import { StatusNoticeBanner } from '@/components/interfaces/Notices/StatusNoticeBanner'
import { PlanUsageCard } from '@/components/interfaces/ProjectHome/PlanUsageCard'
import { useSelectedOrganizationQuery } from '@/hooks/misc/useSelectedOrganization'
import { useShowUpgradeCta } from '@/hooks/misc/useShowUpgradeCta'

export const Route = createFileRoute('/_app/org/$slug/')({
  validateSearch: projectListSearchSchema,
  search: {
    middlewares: [stripSearchParams(PROJECT_LIST_SEARCH_DEFAULTS)],
  },
  component: OrgSlugIndex,
  staticData: {
    orgLayoutTitle: 'Projects',
  },
})

function OrgSlugIndex() {
  return (
    <>
      <PageHeader>
        <PageHeaderMeta>
          <PageHeaderSummary>
            <PageHeaderTitle>Projects</PageHeaderTitle>
          </PageHeaderSummary>
        </PageHeaderMeta>
      </PageHeader>
      <ProjectsPage />
    </>
  )
}

function ProjectsPage() {
  const isUserMFAEnabled = useIsMFAEnabled()
  const { data: org } = useSelectedOrganizationQuery()
  const { showUpgradeCta: showOrgProjectsListUsageCard } = useShowUpgradeCta()

  const disableAccessMfa = org?.organization_requires_mfa && !isUserMFAEnabled

  return (
    <PageContainer>
      <PageSection>
        {org ? <StatusNoticeBanner /> : null}
        {disableAccessMfa ? (
          <Admonition
            type="note"
            layout="horizontal"
            title={`${org?.name} requires MFA`}
            description={
              <>
                Set up multi-factor authentication (MFA) on your account to access this
                organization’s projects.
              </>
            }
            actions={
              <Button asChild>
                <Link to="/account/security">Set up MFA</Link>
              </Button>
            }
          />
        ) : (
          <div className="space-y-5">
            <div className="flex flex-col gap-y-4 xl:flex-row xl:gap-x-6">
              <div className="flex flex-col gap-y-4 flex-1 min-w-0">
                <HomePageActions />
                <ProjectList />
              </div>
              {showOrgProjectsListUsageCard && (
                <aside className="xl:w-80 xl:shrink-0">
                  <ul className="list-none p-0 m-0">
                    <PlanUsageCard />
                  </ul>
                </aside>
              )}
            </div>
          </div>
        )}
      </PageSection>
    </PageContainer>
  )
}
