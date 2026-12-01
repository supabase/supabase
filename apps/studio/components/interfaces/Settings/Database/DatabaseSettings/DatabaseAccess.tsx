import {
  PageSection,
  PageSectionContent,
  PageSectionDescription,
  PageSectionMeta,
  PageSectionSummary,
  PageSectionTitle,
} from 'ui-patterns/PageSection'

import { ResetDbPassword } from './ResetDbPassword'
import { useIsJitDbAccessEnabled } from '@/components/interfaces/App/FeaturePreview/FeaturePreviewContext'
import { JitDbAccessConfiguration } from '@/components/interfaces/Settings/Database/JitDatabaseAccess/JitDbAccessConfiguration'

export function DatabaseAccess() {
  const isJitDbAccessEnabled = useIsJitDbAccessEnabled()

  return (
    <PageSection>
      <PageSectionMeta>
        <PageSectionSummary>
          <PageSectionTitle>Database access</PageSectionTitle>
          <PageSectionDescription>
            Connect to Postgres with a database password or access token.
          </PageSectionDescription>
        </PageSectionSummary>
      </PageSectionMeta>
      <PageSectionContent className="space-y-4">
        <ResetDbPassword />
        {isJitDbAccessEnabled && <JitDbAccessConfiguration />}
      </PageSectionContent>
    </PageSection>
  )
}
