import { useQueryClient } from '@tanstack/react-query'
import { useParams } from '@tanstack/react-router'
import { useContext, useEffect } from 'react'
import { cn } from 'ui'
import type { Snapshot } from 'valtio'

import {
  evictNotebookFromCaches,
  hasDiscardableChanges,
} from '@/data/content/notebooks/notebook-cache'
import { hasNotebookDraft } from '@/state/notebooks/notebook-drafts'
import { notebooksState, useNotebooksStateSnapshot } from '@/state/notebooks/notebooks-state'
import type { StateNotebook } from '@/state/notebooks/types'
import { TabsStateContext, type Tab } from '@/state/tabs'

function isNotebookTabDirty({
  stateNotebook,
  ref,
  notebookId,
}: {
  stateNotebook: StateNotebook | Snapshot<StateNotebook> | undefined
  ref: string
  notebookId: string | undefined
}): boolean {
  if (!notebookId) return false
  if (stateNotebook) return hasDiscardableChanges(stateNotebook)

  return hasNotebookDraft({ projectRef: ref, id: notebookId })
}

const NotebookTabStatusIndicator = ({ tab }: { tab: Tab }) => {
  const ref = useParams({ from: '/project/$ref', select: (p) => p.ref })
  const notebooksSnap = useNotebooksStateSnapshot()
  const notebookId = tab.metadata?.notebookId
  const stateNotebook = notebookId ? notebooksSnap.notebooks[notebookId] : undefined

  if (!isNotebookTabDirty({ stateNotebook, ref, notebookId })) return null

  const isNewNotebook = ['new', 'new_saving', 'new_save_failed'].includes(
    stateNotebook?.status ?? ''
  )

  return (
    <span
      role="img"
      aria-label="Unsaved changes"
      className={cn(
        'block size-2 shrink-0 rounded-full',
        isNewNotebook ? 'bg-brand-600' : 'bg-warning'
      )}
    />
  )
}

export const ExplorerNotebookTabCoordinator = () => {
  const ref = useParams({ from: '/project/$ref', select: (p) => p.ref })
  const queryClient = useQueryClient()
  const tabs = useContext(TabsStateContext)

  useEffect(() => {
    return tabs.registerTabTypeHandler('notebook', {
      onClose: (tab) => {
        const notebookId = tab.metadata?.notebookId
        if (!notebookId) return

        evictNotebookFromCaches({ queryClient, projectRef: ref, id: notebookId })
      },
      confirmClose: (notebookTabs) => {
        const dirtyCount = notebookTabs.filter((tab) => {
          const notebookId = tab.metadata?.notebookId
          return isNotebookTabDirty({
            stateNotebook: notebookId ? notebooksState.notebooks[notebookId] : undefined,
            ref,
            notebookId,
          })
        }).length

        if (dirtyCount === 0) return null

        return {
          title: 'Unsaved changes',
          description:
            dirtyCount === 1
              ? 'You have unsaved changes in this notebook. Closing it will discard them.'
              : `You have unsaved changes in ${dirtyCount} notebooks. Closing them will discard those changes.`,
        }
      },
      StatusIndicator: NotebookTabStatusIndicator,
    })
  }, [ref, tabs, queryClient])

  return null
}
