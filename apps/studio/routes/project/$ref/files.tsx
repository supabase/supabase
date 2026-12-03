import { createFileRoute } from '@tanstack/react-router'

import { ProjectFilesLayout } from '@/components/interfaces/ProjectShell/ProjectShellPages'

export const Route = createFileRoute('/project/$ref/files')({
  component: ProjectFilesLayout,
})
