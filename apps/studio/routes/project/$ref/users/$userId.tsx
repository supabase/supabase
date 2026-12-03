import { createFileRoute } from '@tanstack/react-router'

import { ProjectUserPage } from '@/components/interfaces/ProjectShell/ProjectShellPages'

export const Route = createFileRoute('/project/$ref/users/$userId')({
  component: ProjectUserRoute,
})

function ProjectUserRoute() {
  const { userId } = Route.useParams()
  return <ProjectUserPage key={userId} userId={userId} />
}
