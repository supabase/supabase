import { createFileRoute } from '@tanstack/react-router'

import { ProjectFilesIndex } from '@/components/interfaces/ProjectShell/ProjectShellPages'

export const Route = createFileRoute('/project/$ref/files/')({
  component: ProjectFilesIndex,
})
