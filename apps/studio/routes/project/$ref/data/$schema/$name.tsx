import { createFileRoute } from '@tanstack/react-router'

import { ProjectTablePage } from '@/components/interfaces/ProjectShell/ProjectShellPages'

export const Route = createFileRoute('/project/$ref/data/$schema/$name')({
  component: ProjectTableRoute,
})

function ProjectTableRoute() {
  const { schema, name } = Route.useParams()
  // Keyed by table, so switching tables starts each one fresh
  return <ProjectTablePage key={`${schema}.${name}`} schema={schema} name={name} />
}
