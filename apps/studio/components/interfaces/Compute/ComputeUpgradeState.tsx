import { Compute } from 'icons'
import { Button } from 'ui'
import { EmptyStatePresentational } from 'ui-patterns/EmptyStatePresentational'
import { PageContainer } from 'ui-patterns/PageContainer'
import {
  PageHeader,
  PageHeaderDescription,
  PageHeaderMeta,
  PageHeaderSummary,
  PageHeaderTitle,
} from 'ui-patterns/PageHeader'
import { PageSection, PageSectionContent } from 'ui-patterns/PageSection'

import { PRODUCT_NAME } from '@/lib/constants/compute'
import { openUpgradeDialog } from '@/state/spark-projects-mock'

interface ComputeUpgradeStateProps {
  projectRef: string
  /** The project type to upgrade to, e.g. "Scale" */
  upgradeLabel: string
}

/** The Compute page for a project type without Compute, leading to the upgrade that adds it */
export const ComputeUpgradeState = ({ projectRef, upgradeLabel }: ComputeUpgradeStateProps) => {
  return (
    <div className="w-full min-h-full flex flex-col items-stretch">
      <PageHeader size="default">
        <PageHeaderMeta>
          <PageHeaderSummary>
            <PageHeaderTitle>{PRODUCT_NAME}</PageHeaderTitle>
            <PageHeaderDescription>
              Run fully managed compute in isolation next to your database
            </PageHeaderDescription>
          </PageHeaderSummary>
        </PageHeaderMeta>
      </PageHeader>

      <PageContainer size="default">
        <PageSection>
          <PageSectionContent>
            <EmptyStatePresentational
              icon={Compute}
              title={`Upgrade to ${upgradeLabel} to use ${PRODUCT_NAME}`}
              description="Run your own servers, workers and APIs next to your database."
            >
              <Button size="tiny" variant="primary" onClick={() => openUpgradeDialog(projectRef)}>
                Upgrade project
              </Button>
            </EmptyStatePresentational>
          </PageSectionContent>
        </PageSection>
      </PageContainer>
    </div>
  )
}
