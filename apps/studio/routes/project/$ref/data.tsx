import { createFileRoute } from '@tanstack/react-router'

import { ProjectDataLayout } from '@/components/interfaces/ProjectShell/ProjectShellPages'

export const Route = createFileRoute('/project/$ref/data')({
  component: ProjectDataLayout,
})
