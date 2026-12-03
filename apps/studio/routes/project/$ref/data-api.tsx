import { createFileRoute } from '@tanstack/react-router'

import { ProjectApiPage } from '@/components/interfaces/ProjectShell/ProjectApiPage'

// Not `/api`: a site-wide redirect sends that to the Data API docs before any route renders
export const Route = createFileRoute('/project/$ref/data-api')({
  component: ProjectApiPage,
})
