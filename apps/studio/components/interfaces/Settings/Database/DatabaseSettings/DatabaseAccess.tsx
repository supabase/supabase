import {
  PageSection,
  PageSectionContent,
  PageSectionDescription,
  PageSectionMeta,
  PageSectionSummary,
  PageSectionTitle,
} from 'ui-patterns/PageSection'

import { ResetDbPassword } from './ResetDbPassword'
import { JitDbAccessConfiguration } from '@/components/interfaces/Settings/Database/JitDatabaseAccess/JitDbAccessConfiguration'

export function DatabaseAccess() {
  return (
    <PageSection>
      <PageSectionMeta>
        <PageSectionSummary>
          <PageSectionTitle>Database access</PageSectionTitle>
          <PageSectionDescription>
            Manage how members and apps connect to Postgres.
          </PageSectionDescription>
        </PageSectionSummary>
      </PageSectionMeta>
      <PageSectionContent className="space-y-4">
        <ResetDbPassword />
        <JitDbAccessConfiguration />
      </PageSectionContent>
    </PageSection>
  )
}
