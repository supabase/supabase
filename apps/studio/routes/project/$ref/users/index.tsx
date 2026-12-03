import { createFileRoute } from '@tanstack/react-router'

import { ProjectUsersIndex } from '@/components/interfaces/ProjectShell/ProjectShellPages'

export const Route = createFileRoute('/project/$ref/users/')({
  component: ProjectUsersIndex,
})
