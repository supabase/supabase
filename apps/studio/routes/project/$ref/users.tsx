import { createFileRoute } from '@tanstack/react-router'

import { ProjectUsersLayout } from '@/components/interfaces/ProjectShell/ProjectShellPages'

export const Route = createFileRoute('/project/$ref/users')({
  component: ProjectUsersLayout,
})
