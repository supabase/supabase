import { Link, useNavigate } from '@tanstack/react-router'
import { parseAsStringLiteral, useQueryState } from 'nuqs'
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
import {
  NEW_PROJECT_TYPE_LABELS,
  ProjectTypePicker,
  type NewProjectType,
} from './ProjectTypePicker'
import { useOrgSparkProjectCount } from './useOrgSparkProjectCount'

const NEW_PROJECT_TYPES = ['spark', 'standard'] as const

const FORM_HEADERS: Record<NewProjectType, { title: string; description: string }> = {
  spark: {
    title: 'Create a Spark project',
    description:
      'Lightweight Postgres with an instant API, ready in seconds. Auth and Storage included, and you can upgrade any time.',
  },
  standard: {
    title: 'Create a Dedicated project',
    description: 'Your own Postgres instance, with every Supabase product.',
  },
}

/** Slugs that stand for "no organization picked yet" rather than an organization */
export const isPlaceholderOrgSlug = (slug: string) => slug === '_' || slug === 'last-visited-org'

/**
 * Creating a project, as a step of the organization's Projects page: pick a type, then fill in
 * the form for it. Laid out per the design system: breadcrumbs, then a page header and content.
 */
export const NewProjectWizard = ({ slug }: { slug: string }) => {
  const navigate = useNavigate()
  const hasOrganization = !isPlaceholderOrgSlug(slug)
  const [projectType, setProjectType] = useQueryState(
    'type',
    parseAsStringLiteral(NEW_PROJECT_TYPES)
  )
  const sparkProjectCount = useOrgSparkProjectCount(hasOrganization ? slug : undefined)

  const handleCancel = () =>
    hasOrganization
      ? navigate({ to: '/org/$slug', params: { slug } })
      : navigate({ to: '/organizations' })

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
          {projectType === null ? (
            <BreadcrumbItem>
              <BreadcrumbPage>New project</BreadcrumbPage>
            </BreadcrumbItem>
          ) : (
            <>
              <BreadcrumbItem>
                <BreadcrumbLink asChild>
                  <button type="button" tabIndex={0} onClick={() => setProjectType(null)}>
                    New project
                  </button>
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbPage>{NEW_PROJECT_TYPE_LABELS[projectType]}</BreadcrumbPage>
              </BreadcrumbItem>
            </>
          )}
        </BreadcrumbList>
      </PageBreadcrumbs>

      {projectType === null ? (
        <ProjectTypePicker
          sparkProjectCount={sparkProjectCount}
          onCreate={(type) => setProjectType(type)}
          onCancel={handleCancel}
        />
      ) : (
        <ProjectFormStep key={projectType} projectType={projectType} />
      )}
    </div>
  )
}

const ProjectFormStep = ({ projectType }: { projectType: NewProjectType }) => {
  const { title, description } = FORM_HEADERS[projectType]
  return (
    <>
      <PageHeader size="small">
        <PageHeaderMeta>
          <PageHeaderSummary>
            <PageHeaderTitle>{title}</PageHeaderTitle>
            <PageHeaderDescription>{description}</PageHeaderDescription>
          </PageHeaderSummary>
        </PageHeaderMeta>
      </PageHeader>
      <PageContainer size="small" className="pb-16 pt-6">
        <ProjectCreationForm projectType={projectType} />
      </PageContainer>
    </>
  )
}
