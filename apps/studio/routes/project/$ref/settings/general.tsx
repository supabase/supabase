import { createFileRoute, Link } from '@tanstack/react-router'
import { IS_PLATFORM } from 'common'
import { Button } from 'ui'
import { Admonition } from 'ui-patterns/Admonition'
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
  PageSectionMeta,
  PageSectionSummary,
  PageSectionTitle,
} from 'ui-patterns/PageSection'

import { useIsLogVolumeControlEnabled } from '@/components/interfaces/App/FeaturePreview/FeaturePreviewContext'
import { subscriptionHasHipaaAddon } from '@/components/interfaces/Billing/Subscription/Subscription.utils'
import { CollationSection } from '@/components/interfaces/Database/Collation/CollationSection'
import { ComplianceConfig } from '@/components/interfaces/Settings/General/ComplianceConfig/ProjectComplianceMode'
import { CustomDomainConfig } from '@/components/interfaces/Settings/General/CustomDomainConfig/CustomDomainConfig'
import { DeleteBranchPanel } from '@/components/interfaces/Settings/General/DeleteBranchPanel'
import { DeleteProjectPanel } from '@/components/interfaces/Settings/General/DeleteProjectPanel/DeleteProjectPanel'
import { General } from '@/components/interfaces/Settings/General/General'
import { LogVolumeControlSettings } from '@/components/interfaces/Settings/General/LogVolumeControlSettings'
import { Project } from '@/components/interfaces/Settings/General/Project'
import { TransferProjectPanel } from '@/components/interfaces/Settings/General/TransferProjectPanel/TransferProjectPanel'
import { useOrgSubscriptionQuery } from '@/data/subscriptions/org-subscription-query'
import { useIsFeatureEnabled } from '@/hooks/misc/useIsFeatureEnabled'
import { useSelectedOrganizationQuery } from '@/hooks/misc/useSelectedOrganization'
import { useSelectedProjectQuery } from '@/hooks/misc/useSelectedProject'

export const Route = createFileRoute('/project/$ref/settings/general')({
  component: ProjectSettings,
  staticData: { settingsLayoutTitle: 'General' },
})

function ProjectSettings() {
  const { ref } = Route.useParams()
  const { data: project } = useSelectedProjectQuery()
  const { data: selectedOrganization } = useSelectedOrganizationQuery()

  const isBranch = !!project?.parent_project_ref
  const { projectsTransfer: projectTransferEnabled, projectSettingsCustomDomains } =
    useIsFeatureEnabled(['projects:transfer', 'project_settings:custom_domains'])

  const { data: subscription } = useOrgSubscriptionQuery(
    { orgSlug: selectedOrganization?.slug },
    { enabled: IS_PLATFORM }
  )
  const hasHipaaAddon = subscriptionHasHipaaAddon(subscription)
  const isLogVolumeControlsEnabled = useIsLogVolumeControlEnabled()

  return (
    <>
      <PageHeader size="small">
        <PageHeaderMeta>
          <PageHeaderSummary>
            <PageHeaderTitle>Project Settings</PageHeaderTitle>
            <PageHeaderDescription>
              General configuration, domains, ownership, and lifecycle
            </PageHeaderDescription>
          </PageHeaderSummary>
        </PageHeaderMeta>
      </PageHeader>
      <PageContainer size="small">
        <General />
        {IS_PLATFORM && (
          <>
            <Project />
            <PageSection id="service-versions">
              <PageSectionMeta>
                <PageSectionSummary>
                  <PageSectionTitle>Service versions</PageSectionTitle>
                </PageSectionSummary>
              </PageSectionMeta>
              <PageSectionContent>
                <Admonition
                  type="default"
                  layout="responsive"
                  title="Service versions have moved"
                  description="View installed versions and available upgrades on the Service versions page."
                  actions={
                    <Button asChild>
                      <Link to="/project/$ref/settings/service-versions" params={{ ref }}>
                        View service versions
                      </Link>
                    </Button>
                  }
                />
              </PageSectionContent>
            </PageSection>
            <CollationSection />
            {isLogVolumeControlsEnabled && <LogVolumeControlSettings />}
            {/* this is only settable on compliance orgs, currently that means HIPAA orgs */}
            {!isBranch && hasHipaaAddon && <ComplianceConfig />}
            {projectSettingsCustomDomains && <CustomDomainConfig />}
            {!isBranch && projectTransferEnabled && <TransferProjectPanel />}
            {isBranch ? <DeleteBranchPanel /> : <DeleteProjectPanel />}
          </>
        )}
      </PageContainer>
    </>
  )
}
