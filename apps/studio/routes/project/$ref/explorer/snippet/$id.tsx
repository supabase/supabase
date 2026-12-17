import { createFileRoute } from '@tanstack/react-router'

import { ExplorerSnippetTab } from '@/components/interfaces/Explorer/ExplorerSnippetTab'

export const Route = createFileRoute('/project/$ref/explorer/snippet/$id')({
  component: ExplorerSnippetTab,
})
