import { createFileRoute } from '@tanstack/react-router'
import { useEffect, useEffectEvent } from 'react'

import { ExplorerQueryTab } from '@/components/interfaces/Explorer/ExplorerQueryTab'
import { explorerQueryState } from '@/state/explorer-query'
import { createTabId, useTabsStateSnapshot } from '@/state/tabs'

export const Route = createFileRoute('/project/$ref/explorer/query/$id')({
  component: QueryPage,
})

function QueryPage() {
  const { id, ref } = Route.useParams()
  const tabs = useTabsStateSnapshot()

  const registerTab = useEffectEvent(() => {
    const restored = explorerQueryState.restoreDraft({ id, projectRef: ref })
    const draft = explorerQueryState.drafts[id]
    if (restored && draft) {
      tabs.addTab({
        id: createTabId('query', { id }),
        type: 'query',
        label: draft.name,
        metadata: { queryId: id },
        isPreview: true,
      })
    }
  })

  useEffect(() => registerTab(), [id, ref])

  return <ExplorerQueryTab />
}
