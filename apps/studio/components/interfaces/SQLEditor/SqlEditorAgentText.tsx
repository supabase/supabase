import type { ReactNode } from 'react'
import { useEffect, useState } from 'react'

import type { IStandaloneCodeEditor } from './SQLEditor.types'
import { useSQLEditorContext } from './SQLEditorContext'
import { AgentText } from '@/components/ui/UiAgent/UiAgentParts'

/**
 * Lets the Assistant read and replace the SQL editor's text through ui-sdk. Monaco stays the
 * source of truth: its content is mirrored into `value`, and the agent's text is written back
 * with an edit, so undo and snippet autosave see it like any other change.
 */
export const SqlEditorAgentText = ({
  editor,
  className,
  children,
}: {
  editor: IStandaloneCodeEditor | null
  className?: string
  children: ReactNode
}) => {
  const { editor: editorController } = useSQLEditorContext()
  const [value, setValue] = useState('')

  useEffect(() => {
    if (!editor) return
    setValue(editor.getValue())
    const subscription = editor.onDidChangeModelContent(() => setValue(editor.getValue()))
    return () => subscription.dispose()
  }, [editor])

  return (
    <AgentText
      aria-label="SQL editor"
      className={className}
      value={value}
      onValueChange={(next) => editorController.replaceAll(next, 'assistant')}
    >
      {children}
    </AgentText>
  )
}
