import { createFileRoute } from '@tanstack/react-router'

import { DedicatedUpgradePage } from '@/components/interfaces/ProjectType/DedicatedUpgradePage'

export const Route = createFileRoute('/project/$ref/upgrade')({
  component: DedicatedUpgradePage,
})
