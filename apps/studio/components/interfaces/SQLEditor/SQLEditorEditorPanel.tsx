import { acceptUntrustedSql } from '@supabase/pg-meta'
import { Loader2Icon } from 'lucide-react'
import { lazy, Suspense, useCallback, useState } from 'react'
import { cn } from 'ui'

import { LegacyLogsRewriteBanner } from './LegacyLogsRewriteBanner'
import type { IStandaloneCodeEditor } from './SQLEditor.types'
import { SqlEditorAgentText } from './SqlEditorAgentText'
import { useSQLEditorContext } from './SQLEditorContext'
import {
  useSqlEditorAssistant,
  useSqlEditorRun,
  useSqlEditorSnippet,
  useSqlEditorUi,
} from './SQLEditorControllers'
import { ResizableAIWidget } from '@/components/ui/AIEditor/ResizableAIWidget'
import { acceptUntrustedLogsSql } from '@/data/logs/safe-analytics-sql'
import { detectOS } from '@/lib/helpers'
import { useIsUiAgentDemoEnabled } from '@/lib/ui-agent/ui-agent-demo'

// Load the monaco editor client-side only (does not behave well server-side)
const MonacoEditor = lazy(() =>
  import('./MonacoEditor').then(({ MonacoEditor }) => ({ default: MonacoEditor }))
)
const DiffEditor = lazy(() =>
  import('../../ui/DiffEditor').then(({ DiffEditor }) => ({ default: DiffEditor }))
)

const generatePlaceholder = (os: string | undefined) =>
  `Hit ${os === 'macos' ? 'CMD+SHIFT+K' : 'CTRL+SHIFT+K'} to generate query or just start typing`

/**
 * The ask-AI widget anchored to the diff editor's modified pane. Reads the diff
 * editor ref from context and assembles the prompt context from the current
 * selection.
 */
const DiffPromptWidget = () => {
  const { diffEditorRef } = useSQLEditorContext()
  const { diff, prompt, ai } = useSqlEditorAssistant()
  const { defaultSqlDiff } = diff
  const { promptState, promptInput, setPromptInput, resetPrompt } = prompt
  const { handlePrompt, acceptAiHandler, discardAiHandler, isCompletionLoading } = ai

  return (
    <ResizableAIWidget
      editor={diffEditorRef.current!}
      id="ask-ai-diff"
      value={promptInput}
      onChange={setPromptInput}
      onSubmit={(value: string) => {
        handlePrompt(value, {
          beforeSelection: promptState.beforeSelection,
          selection: promptState.selection || defaultSqlDiff.modified,
          afterSelection: promptState.afterSelection,
        })
      }}
      onAccept={acceptAiHandler}
      onReject={discardAiHandler}
      onCancel={resetPrompt}
      isDiffVisible={true}
      isLoading={isCompletionLoading}
      startLineNumber={Math.max(0, promptState.startLineNumber)}
      endLineNumber={promptState.endLineNumber}
    />
  )
}

/** The diff editor + its ask-AI widget, shown while a diff is open. */
const SQLEditorDiffView = () => {
  const { diff, ai } = useSqlEditorAssistant()
  const { defaultSqlDiff } = diff
  const { handleDiffEditorMount, showWidget } = ai

  return (
    <div className="w-full h-full">
      <Suspense fallback={null}>
        <DiffEditor
          language="pgsql"
          original={defaultSqlDiff.original}
          modified={defaultSqlDiff.modified}
          onMount={handleDiffEditorMount}
        />
      </Suspense>
      {showWidget && <DiffPromptWidget />}
    </div>
  )
}

/** The ask-AI widget anchored to the main editor. */
const MainPromptWidget = () => {
  const { editorRef } = useSQLEditorContext()
  const { prompt, ai } = useSqlEditorAssistant()
  const { promptState, promptInput, setPromptInput, resetPrompt } = prompt
  const { handlePrompt, isCompletionLoading } = ai

  return (
    <ResizableAIWidget
      editor={editorRef.current!}
      id="ask-ai"
      value={promptInput}
      onChange={setPromptInput}
      onSubmit={(value: string) => {
        handlePrompt(value, {
          beforeSelection: promptState.beforeSelection,
          selection: promptState.selection,
          afterSelection: promptState.afterSelection,
        })
      }}
      onCancel={resetPrompt}
      isDiffVisible={false}
      isLoading={isCompletionLoading}
      startLineNumber={Math.max(0, promptState.startLineNumber)}
      endLineNumber={promptState.endLineNumber}
    />
  )
}

/**
 * The main Monaco editor + its ask-AI widget. Always mounted (hidden behind the
 * diff editor while a diff is open) so the editor instance and its model survive
 * the diff lifecycle. The `editorRef.current` reads in the placeholder and the
 * widget gate happen during render and stay fresh because this component
 * subscribes to `promptState` / `isDiffOpen` via context.
 */
const SQLEditorMainView = () => {
  const { editorRef, monacoRef } = useSQLEditorContext()
  const { id, snippetName } = useSqlEditorSnippet()
  const { diff, prompt } = useSqlEditorAssistant()
  const { isDiffOpen } = diff
  const { promptState, openPrompt } = prompt
  const {
    executeQuery,
    readEditorSql,
    prettifyQuery,
    runSource,
    executeLogsQuery,
    readEditorLogsSql,
  } = useSqlEditorRun()
  const { onMount, setHasSelection } = useSqlEditorUi()
  const isUiAgentDemoEnabled = useIsUiAgentDemoEnabled()
  const [mountedEditor, setMountedEditor] = useState<IStandaloneCodeEditor | null>(null)

  const handleMount = useCallback(
    (editor: IStandaloneCodeEditor) => {
      onMount(editor)
      setMountedEditor(editor)
    },
    [onMount]
  )

  const os = detectOS()

  // Run gesture from the editor — promote here, at the user action.
  const runQuery = useCallback(() => {
    if (runSource._tag === 'logs') {
      const sql = readEditorLogsSql()
      if (sql !== undefined) void executeLogsQuery(acceptUntrustedLogsSql(sql))
    } else {
      const sql = readEditorSql()
      if (sql !== undefined) void executeQuery(acceptUntrustedSql(sql))
    }
  }, [executeLogsQuery, executeQuery, readEditorLogsSql, readEditorSql, runSource._tag])

  const content = (
    <>
      <Suspense fallback={null}>
        <MonacoEditor
          autoFocus
          placeholder={
            !promptState.isOpen && !editorRef.current?.getValue() ? generatePlaceholder(os) : ''
          }
          id={id}
          snippetName={snippetName}
          className={cn(isDiffOpen && 'hidden')}
          editorRef={editorRef}
          monacoRef={monacoRef}
          executeQuery={runQuery}
          prettifyQuery={prettifyQuery}
          onHasSelection={setHasSelection}
          onMount={handleMount}
          onPrompt={openPrompt}
        />
      </Suspense>
      {editorRef.current && promptState.isOpen && !isDiffOpen && <MainPromptWidget />}
    </>
  )

  if (isUiAgentDemoEnabled) {
    return (
      <SqlEditorAgentText key={id} editor={mountedEditor} className="w-full h-full relative">
        {content}
      </SqlEditorAgentText>
    )
  }

  return (
    <div key={id} className="w-full h-full relative">
      {content}
    </div>
  )
}

function LoadingSpinner() {
  return (
    <div className="overflow-y-auto h-full">
      <div className="flex h-full w-full items-center justify-center">
        <Loader2Icon className="animate-spin text-primary" />
      </div>
    </div>
  )
}

/** The top (editor) resizable panel: loading state, diff view, and main editor. */
export const SQLEditorEditorPanel = () => {
  const { id, isLoading } = useSqlEditorSnippet()
  const { diff } = useSqlEditorAssistant()

  if (isLoading) {
    return <LoadingSpinner />
  }

  return (
    <div className="h-full flex flex-col">
      <LegacyLogsRewriteBanner key={id} />
      <div className="grow overflow-y-auto min-h-0">
        {diff.isDiffOpen && <SQLEditorDiffView />}
        <SQLEditorMainView />
      </div>
    </div>
  )
}
