import { createFileRoute } from '@tanstack/react-router'

import { NewProjectWizard } from '@/components/interfaces/ProjectCreation/NewProjectWizard'

// Creating a project sits under the organization's Projects page, with the org navigation kept
export const Route = createFileRoute('/_app/org/$slug/new')({
  component: OrgNewProjectRoute,
  staticData: {
    orgLayoutTitle: 'New project',
  },
})

function OrgNewProjectRoute() {
  const { slug } = Route.useParams()
  return <NewProjectWizard slug={slug} />
}
