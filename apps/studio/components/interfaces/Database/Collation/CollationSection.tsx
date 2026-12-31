import { useQuery } from '@tanstack/react-query'
import {
  PageSection,
  PageSectionAside,
  PageSectionDescription,
  PageSectionMeta,
  PageSectionSummary,
  PageSectionTitle,
} from 'ui-patterns/PageSection'

import { COLLATION_SECTION_ID } from './Collation.constants'
import { hasCollationIssues } from './Collation.utils'
import { CollationIssuesDialog } from './CollationIssuesDialog'
import { useIsCollationUpgradeUxEnabled } from './useIsCollationUpgradeUxEnabled'
import { dbIntegrityQueryOptions } from '@/data/database/db-integrity-query'
import { useProjectRef } from '@/hooks/misc/routeParams'
import { IS_PLATFORM } from '@/lib/constants'

const CollationSectionContent = () => {
  const projectRef = useProjectRef()
  // A check result only changes when a new check runs, so reuse what the project load already read
  const { data: check } = useQuery({
    ...dbIntegrityQueryOptions({ projectRef, operation: 'collation_check' }),
    staleTime: Infinity,
    refetchOnWindowFocus: false,
  })

  if (!check || !hasCollationIssues(check)) return null

  return (
    <PageSection id={COLLATION_SECTION_ID}>
      <PageSectionMeta>
        <PageSectionSummary>
          <PageSectionTitle>Remaining collation drift issues</PageSectionTitle>
          <PageSectionDescription>
            A Postgres upgrade changed your database's collation, and some indexes still need to be
            rebuilt.
          </PageSectionDescription>
        </PageSectionSummary>
        <PageSectionAside>
          <CollationIssuesDialog check={check} />
        </PageSectionAside>
      </PageSectionMeta>
    </PageSection>
  )
}

export const CollationSection = () => {
  const isCollationUxEnabled = useIsCollationUpgradeUxEnabled()

  if (!IS_PLATFORM || !isCollationUxEnabled) return null

  return <CollationSectionContent />
}
