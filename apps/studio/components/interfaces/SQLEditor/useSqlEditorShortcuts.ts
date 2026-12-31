import { useNavigate } from '@tanstack/react-router'
import { useCallback, useEffect } from 'react'

import { resolveDiffKeyAction } from './SQLEditor.utils'
import { useSQLEditorContext } from './SQLEditorContext'
import { useProjectRef } from '@/hooks/misc/routeParams'
import { detectOS } from '@/lib/helpers'
import { navigateToUrl } from '@/lib/navigation'
import { useTrack } from '@/lib/telemetry/track'
import { SHORTCUT_IDS } from '@/state/shortcuts/registry'
import { useShortcut } from '@/state/shortcuts/useShortcut'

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
  const ref = useProjectRef()
  const { editor, refocusEditor } = useSQLEditorContext()
  const track = useTrack()

  const openNewSnippet = useCallback(() => {
    // skip=true bypasses the "load last visited snippet" redirect on /sql/new.
    // Without it, the effect in routes/project/$ref/sql/$id.tsx bounces back
    // to the previous snippet.
    void navigateToUrl(navigate, `/project/${ref}/sql/new?skip=true`)
  }, [navigate, ref])

  useShortcut(SHORTCUT_IDS.SQL_EDITOR_FOCUS_EDITOR, refocusEditor, {
    registerInCommandMenu: true,
  })

  useShortcut(SHORTCUT_IDS.SQL_EDITOR_NEW_SNIPPET, openNewSnippet, {
    registerInCommandMenu: true,
  })

  const prettifyFromShortcut = useCallback(async () => {
    if (await prettifyQuery()) {
      track('sql_editor_prettify_clicked', { trigger: 'shortcut' })
    }
  }, [prettifyQuery, track])

  useShortcut(SHORTCUT_IDS.SQL_EDITOR_FORMAT, prettifyFromShortcut, {
    registerInCommandMenu: true,
  })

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
