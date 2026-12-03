import { createFileRoute } from '@tanstack/react-router'

import { ProjectDataIndex } from '@/components/interfaces/ProjectShell/ProjectShellPages'

export const Route = createFileRoute('/project/$ref/data/')({
  component: ProjectDataIndex,
})
