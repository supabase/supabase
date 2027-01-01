import { AlertCircleIcon, CheckIcon, Loader2Icon, RefreshCcwIcon } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Button, Tooltip, TooltipContent, TooltipTrigger } from 'ui'

import ReadOnlyBadge from './ReadOnlyBadge'
import { useProfile } from '@/lib/profile'
import { isSaveFailed, isSaving } from '@/state/sql-editor/sql-editor-lifecycle'
import { isSnippetOwner } from '@/state/sql-editor/sql-editor-rules'
import { useSqlEditorSaveCoordinator } from '@/state/sql-editor/sql-editor-save-coordinator'
import { useSqlEditorV2StateSnapshot } from '@/state/sql-editor/sql-editor-state'

export type SavingIndicatorProps = { id: string }

const SavingIndicator = ({ id }: SavingIndicatorProps) => {
  const { profile } = useProfile()
  const snapV2 = useSqlEditorV2StateSnapshot()

  const snippet = snapV2.snippets[id]
  const status = snippet?.snippet.status
  const saving = isSaving(status)
  const saveFailed = isSaveFailed(status)
  const savingId = useRef<string | null>(null)
  const [savedId, setSavedId] = useState<string | null>(null)

  const snippetIsOwned = !!snippet && isSnippetOwner(snippet.snippet, profile?.id)
  const { requestSave } = useSqlEditorSaveCoordinator()

  useEffect(() => {
    const hasJustSaved = status === 'saved' && savingId.current === id
    savingId.current = saving ? id : null
    setSavedId(hasJustSaved ? id : null)

    if (hasJustSaved) {
      const timeout = setTimeout(() => setSavedId(null), 5000)
      return () => clearTimeout(timeout)
    }
  }, [id, saving, status])

  const retry = () => requestSave(id)

  return (
    <>
      <div className="mx-2 flex items-center gap-2">
        {snippetIsOwned && saveFailed && (
          <Button
            variant="text"
            size="tiny"
            icon={<RefreshCcwIcon className="text-gray-1100" strokeWidth={2} />}
            onClick={retry}
          >
            Retry
          </Button>
        )}
        {status === 'saved' && savedId === id ? (
          <Tooltip>
            <TooltipTrigger>
              <CheckIcon className="text-primary" size={14} strokeWidth={3} />
            </TooltipTrigger>
            <TooltipContent side="bottom">All changes saved</TooltipContent>
          </Tooltip>
        ) : saving ? (
          <Tooltip>
            <TooltipTrigger>
              <Loader2Icon className="animate-spin" size={14} strokeWidth={2} />
            </TooltipTrigger>
            <TooltipContent>Saving changes...</TooltipContent>
          </Tooltip>
        ) : saveFailed ? (
          snippetIsOwned ? (
            <Tooltip>
              <TooltipTrigger>
                <AlertCircleIcon className="text-red-900" size={14} strokeWidth={2} />
              </TooltipTrigger>
              <TooltipContent>Failed to save changes</TooltipContent>
            </Tooltip>
          ) : (
            <ReadOnlyBadge id={id} />
          )
        ) : null}
      </div>
    </>
  )
}

export default SavingIndicator
