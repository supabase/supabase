import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useEffect, useEffectEvent } from 'react'

import {
  ExplorerHomeLoading,
  ExplorerHomeTab,
} from '@/components/interfaces/Explorer/ExplorerHomeTab'
import { useLoadNotebook } from '@/components/interfaces/Explorer/hooks'
import { useDashboardHistory } from '@/hooks/misc/useDashboardHistory'
import { useAiAssistantStateSnapshot } from '@/state/ai-assistant-state'
import { explorerQueryState } from '@/state/explorer-query'
import { EXPLORER_HOME_TAB, useTabsStateSnapshot } from '@/state/tabs'

export const Route = createFileRoute('/project/$ref/explorer/')({
  component: ProjectExplorerPage,
})

function ProjectExplorerPage() {
  const navigate = useNavigate()
  const { ref: projectRef } = Route.useParams()
  const tabs = useTabsStateSnapshot()
  const aiAssistant = useAiAssistantStateSnapshot()
  const { history, isHistoryLoaded, setLastVisitedExplorerTab } = useDashboardHistory()

  const lastVisited = history.explorer
  const lastVisitedNotebookId = lastVisited?.type === 'notebook' ? lastVisited.id : undefined
  const { isNotFound: isNotebookNotFound, isLoading: isNotebookLoading } = useLoadNotebook({
    id: lastVisitedNotebookId,
    projectRef,
  })

  const activateHomeTab = useEffectEvent(() => {
    tabs.activatePinnedTab(EXPLORER_HOME_TAB)
  })

  // Redirects to the last opened Explorer tab if it still exists, otherwise falls
  // back to (and stays on) the Home tab. Existence is checked per tab type: query
  // drafts and chats are local and resolve synchronously, notebooks require the
  // server round trip in `useLoadNotebook` above to resolve first, and snippets are
  // checked by the snippet tab itself.
  const goToLastVisitedTab = useEffectEvent(() => {
    if (!projectRef) return

    if (!lastVisited) {
      activateHomeTab()
      return
    }

    if (lastVisited.type === 'query') {
      const exists = explorerQueryState.restoreDraft({ id: lastVisited.id, projectRef })
      if (exists) {
        void navigate({
          to: '/project/$ref/explorer/query/$id',
          params: { ref: projectRef, id: lastVisited.id },
          replace: true,
        })
      } else {
        setLastVisitedExplorerTab(undefined)
        activateHomeTab()
      }
      return
    }

    // The snippet tab checks the snippet still exists and forgets it if not
    if (lastVisited.type === 'snippet') {
      void navigate({
        to: '/project/$ref/explorer/snippet/$id',
        params: { ref: projectRef, id: lastVisited.id },
        replace: true,
      })
      return
    }

    if (lastVisited.type === 'chat') {
      if (!aiAssistant.isInitialized) return

      if (aiAssistant.chats[lastVisited.id]) {
        void navigate({
          to: '/project/$ref/explorer/chat/$id',
          params: { ref: projectRef, id: lastVisited.id },
          replace: true,
        })
      } else {
        setLastVisitedExplorerTab(undefined)
        activateHomeTab()
      }
      return
    }

    // notebook
    if (isNotebookLoading) return

    if (isNotebookNotFound) {
      setLastVisitedExplorerTab(undefined)
      activateHomeTab()
    } else {
      void navigate({
        to: '/project/$ref/explorer/notebook/$id',
        params: { ref: projectRef, id: lastVisited.id },
        replace: true,
      })
    }
  })

  useEffect(() => {
    if (isHistoryLoaded) goToLastVisitedTab()
  }, [
    isHistoryLoaded,
    projectRef,
    lastVisited?.type,
    lastVisited?.id,
    aiAssistant.isInitialized,
    isNotebookLoading,
    isNotebookNotFound,
  ])

  // The start page waits until there is no last tab left to go to. It can open a new query
  // as soon as it renders, which would otherwise race the redirect above and leave a stray
  // query tab behind on every visit.
  if (!projectRef || !isHistoryLoaded || lastVisited) return <ExplorerHomeLoading />
  return <ExplorerHomeTab />
}
