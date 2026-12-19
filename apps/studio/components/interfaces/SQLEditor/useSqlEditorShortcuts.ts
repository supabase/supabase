import { useHotkey } from '@tanstack/react-hotkeys'
import { useNavigate } from '@tanstack/react-router'
import { useParams } from 'common'
import { useCallback, useEffect } from 'react'

import { resolveDiffKeyAction } from './SQLEditor.utils'
import { useSQLEditorContext } from './SQLEditorContext'
import { detectOS } from '@/lib/helpers'
import { navigateToUrl } from '@/lib/navigation'
import { useTrack } from '@/lib/telemetry/track'
import { appHotkeys } from '@/state/shortcuts/appHotkeys'

type UseSqlEditorShortcutsArgs = {
  isDiffOpen: boolean
  isPromptOpen: boolean
  prettifyQuery: () => Promise<boolean>
  acceptAiHandler: () => void
  discardAiHandler: () => void
  resetPrompt: () => void
}

/**
 * Registers the SQL editor's keyboard shortcuts (focus editor, new snippet,
 * format) plus the window keydown that accepts/discards an open AI diff
 * or dismisses the prompt.
 */
export function useSqlEditorShortcuts({
  isDiffOpen,
  isPromptOpen,
  prettifyQuery,
  acceptAiHandler,
  discardAiHandler,
  resetPrompt,
}: UseSqlEditorShortcutsArgs) {
  const os = detectOS()
  const navigate = useNavigate()
  const { ref } = useParams()
  const { editor, refocusEditor } = useSQLEditorContext()
  const track = useTrack()

  const openNewSnippet = useCallback(() => {
    if (!ref) return
    // skip=true bypasses the "load last visited snippet" redirect on /sql/new.
    // Without it, the effect in routes/project/$ref/sql/$id.tsx bounces back
    // to the previous snippet.
    void navigateToUrl(navigate, `/project/${ref}/sql/new?skip=true`)
  }, [navigate, ref])

  useHotkey(appHotkeys['sql-editor.focus-editor'], refocusEditor)

  useHotkey(appHotkeys['sql-editor.new-snippet'], openNewSnippet)

  const prettifyFromShortcut = useCallback(async () => {
    if (await prettifyQuery()) {
      track('sql_editor_prettify_clicked', { trigger: 'shortcut' })
    }
  }, [prettifyQuery, track])

  useHotkey(appHotkeys['sql-editor.format'], prettifyFromShortcut)

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const action = resolveDiffKeyAction(e, { isDiffOpen, isPromptOpen, os })

      switch (action.type) {
        case 'accept':
          acceptAiHandler()
          resetPrompt()
          return
        case 'escape':
          if (action.shouldDiscard) discardAiHandler()
          resetPrompt()
          editor.focus()
          return
        case 'none':
          return
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [editor, os, isDiffOpen, isPromptOpen, acceptAiHandler, discardAiHandler, resetPrompt])
}
