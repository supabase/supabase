import { createFileRoute } from '@tanstack/react-router'

import { ProjectBucketPage } from '@/components/interfaces/ProjectShell/ProjectShellPages'

export const Route = createFileRoute('/project/$ref/files/$bucketId')({
  component: ProjectBucketRoute,
})

function ProjectBucketRoute() {
  const { bucketId } = Route.useParams()
  // Keyed by bucket, so the file browser starts fresh in each one
  return <ProjectBucketPage key={bucketId} />
}
