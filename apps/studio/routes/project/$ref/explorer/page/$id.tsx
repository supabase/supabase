import { createFileRoute } from '@tanstack/react-router'
import { useParams } from 'common'
import { useEffect, useEffectEvent } from 'react'

import { ExplorerGeneratedPageTab } from '@/components/interfaces/Explorer/ExplorerGeneratedPageTab'
import { getExplorerGeneratedPage } from '@/state/explorer-generated-page'
import { createTabId, useTabsStateSnapshot } from '@/state/tabs'

export const Route = createFileRoute('/project/$ref/explorer/page/$id')({
  component: GeneratedPagePage,
})

function GeneratedPagePage() {
  const { id, ref } = useParams()
  const tabs = useTabsStateSnapshot()

  const registerTab = useEffectEvent(() => {
    const entry = getExplorerGeneratedPage({ id, projectRef: ref })
    if (!id || !entry) return

    tabs.addTab({
      id: createTabId('generated-page', { id }),
      type: 'generated-page',
      label: entry.page.title,
      metadata: { generatedPageId: id },
      isPreview: false,
    })
  })

  useEffect(() => registerTab(), [id, ref])

  return <ExplorerGeneratedPageTab />
}
