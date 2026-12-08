import { Link } from '@tanstack/react-router'
import {
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from 'ui'
import { PageBreadcrumbs } from 'ui-patterns/PageBreadcrumbs'
import { PageContainer } from 'ui-patterns/PageContainer'
import {
  PageHeader,
  PageHeaderDescription,
  PageHeaderMeta,
  PageHeaderSummary,
  PageHeaderTitle,
} from 'ui-patterns/PageHeader'

import { ProjectCreationForm } from './ProjectCreationForm'

/** Slugs that stand for "no organization picked yet" rather than an organization */
export const isPlaceholderOrgSlug = (slug: string) => slug === '_' || slug === 'last-visited-org'

/**
 * Creating a project, as a step of the organization's Projects page. Laid out per the design
 * system: breadcrumbs, then a page header and content.
 */
export const NewProjectWizard = ({ slug }: { slug: string }) => {
  const hasOrganization = !isPlaceholderOrgSlug(slug)

  return (
    <div className="flex h-full w-full flex-col overflow-auto">
      <PageBreadcrumbs>
        <BreadcrumbList>
          {hasOrganization && (
            <>
              <BreadcrumbItem>
                <BreadcrumbLink asChild>
                  <Link to="/org/$slug" params={{ slug }}>
                    Projects
                  </Link>
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
            </>
          )}
          <BreadcrumbItem>
            <BreadcrumbPage>New project</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </PageBreadcrumbs>
      <PageHeader size="small">
        <PageHeaderMeta>
          <PageHeaderSummary>
            <PageHeaderTitle>Create a new project</PageHeaderTitle>
            <PageHeaderDescription>
              Your project has its own Postgres database, Data API, Auth and Storage.
            </PageHeaderDescription>
          </PageHeaderSummary>
        </PageHeaderMeta>
      </PageHeader>
      <PageContainer size="small" className="pb-16 pt-6">
        <ProjectCreationForm defaultToSharedCompute />
      </PageContainer>
    </div>
  )
}
