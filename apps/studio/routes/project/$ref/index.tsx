import { createFileRoute } from '@tanstack/react-router'
import { z } from 'zod'

import { ProjectHome } from '@/components/interfaces/ProjectHome/Home'
import { ProjectLayoutWithAuth } from '@/components/layouts/ProjectLayout'
import { searchBoolean } from '@/lib/search-params'

export const Route = createFileRoute('/project/$ref/')({
  validateSearch: z.object({
    enableBranching: searchBoolean(),
  }),
  component: ProjectHomeRoute,
})

function ProjectHomeRoute() {
  return (
    <ProjectLayoutWithAuth>
      <ProjectHome />
    </ProjectLayoutWithAuth>
  )
}
