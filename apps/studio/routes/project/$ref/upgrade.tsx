import { createFileRoute } from '@tanstack/react-router'

import { ScaleUpgradePage } from '@/components/interfaces/ProjectType/ScaleUpgradePage'

export const Route = createFileRoute('/project/$ref/upgrade')({
  component: ScaleUpgradePage,
})
