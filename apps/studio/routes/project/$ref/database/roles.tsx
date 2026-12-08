import { createFileRoute } from '@tanstack/react-router'
import { PageContainer } from 'ui-patterns/PageContainer'
import {
  PageHeader,
  PageHeaderDescription,
  PageHeaderMeta,
  PageHeaderSummary,
  PageHeaderTitle,
} from 'ui-patterns/PageHeader'
import { PageSection, PageSectionContent } from 'ui-patterns/PageSection'
import { z } from 'zod'

import { RolesList } from '@/components/interfaces/Database/Roles/RolesList'
import { UnknownInterface } from '@/components/ui/UnknownInterface'
import { useIsFeatureEnabled } from '@/hooks/misc/useIsFeatureEnabled'
import { searchBoolean, searchString } from '@/lib/search-params'

const databaseRolesSearchSchema = z.object({
  new: searchBoolean(),
  delete: searchString(),
})

export const Route = createFileRoute('/project/$ref/database/roles')({
  validateSearch: databaseRolesSearchSchema,
  component: DatabaseRoles,
  staticData: {
    databaseLayoutTitle: 'Roles',
  },
})

function DatabaseRoles() {
  const { ref } = Route.useParams()
  const showRoles = useIsFeatureEnabled('database:roles')

  if (!showRoles) {
    return <UnknownInterface urlBack={`/project/${ref}/database/schemas`} />
  }

  return (
    <>
      <PageHeader size="default">
        <PageHeaderMeta>
          <PageHeaderSummary>
            <PageHeaderTitle>Database Roles</PageHeaderTitle>
            <PageHeaderDescription>
              Manage access control to your database through users, groups, and permissions
            </PageHeaderDescription>
          </PageHeaderSummary>
        </PageHeaderMeta>
      </PageHeader>
      <PageContainer size="default">
        <PageSection>
          <PageSectionContent>
            <RolesList />
          </PageSectionContent>
        </PageSection>
      </PageContainer>
    </>
  )
}
