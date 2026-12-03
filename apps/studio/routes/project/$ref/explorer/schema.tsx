import { createFileRoute } from '@tanstack/react-router'

import { ExplorerSchemaTab } from '@/components/interfaces/Explorer/ExplorerSchemaTab'

export const Route = createFileRoute('/project/$ref/explorer/schema')({
  component: ExplorerSchemaTab,
})
