import Editor, { EditorProps, Monaco, OnChange, OnMount, useMonaco } from '@monaco-editor/react'
import { merge, noop } from 'lodash'
import { ClipboardPasteIcon, Loader2Icon } from 'lucide-react'
import type { editor } from 'monaco-editor'
import { RefObject, useEffect, useRef, useState } from 'react'
import { toast } from 'sonner'
import { Button, cn } from 'ui'
import { useSetCommandMenuOpen } from 'ui-patterns/CommandMenu'

import {
  alignEditor,
  BASE_MONACO_EDITOR_OPTIONS,
  getEditorValueOrSelection,
  isIOSDevice,
  pasteClipboardIntoEditor,
  shouldShowPasteButton,
} from './CodeEditor.utils'
import { Markdown } from '@/components/interfaces/Markdown'
import { useLatest } from '@/hooks/misc/useLatest'
import { useSelectedProjectQuery } from '@/hooks/misc/useSelectedProject'
import { formatSql } from '@/lib/formatSql'
import { SHORTCUT_IDS } from '@/state/shortcuts/registry'
import { useIsShortcutEnabled } from '@/state/shortcuts/useIsShortcutEnabled'

type CodeEditorActions = { enabled: boolean; callback: (value: any) => void }

const PASTE_PERMISSION_DENIED_MESSAGE =
  'Clipboard access was denied. Allow paste access and try again.'
const PASTE_FAILED_MESSAGE = 'Unable to read the clipboard. Copy the text again and retry.'
const PASTE_EMPTY_MESSAGE = 'Your clipboard is empty'

const DEFAULT_ACTIONS = {
  runQuery: { enabled: false, callback: noop },
  formatDocument: { enabled: true, callback: noop },
  placeholderFill: { enabled: true },
}

export type ValidLanguages =
  | 'pgsql'
  | 'json'
  | 'html'
  | 'typescript'
  | 'javascript'
  | 'css'
  | 'csv'
  | 'plaintext'
  | 'markdown'

interface CodeEditorProps {
  id?: string
  language: ValidLanguages
  autofocus?: boolean
  defaultValue?: string
  isReadOnly?: boolean
  hideLineNumbers?: boolean
  className?: string
  wrapperClassName?: string
  placeholderClassName?: string
  loading?: boolean
  options?: EditorProps['options']
  value?: string
  placeholder?: string
  /**
   * Opt-in accessible Paste button shown over an empty, editable editor on iOS, where
   * Monaco's touch layer intercepts touchstart and prevents iOS Safari's native paste callout.
   * Requires a positioned ancestor (e.g. `relative`), matching `placeholder`.
   */
  showPasteButton?: boolean
  /* Determines what actions to add for code editor context menu */
  actions?: Partial<{
    runQuery: CodeEditorActions
    formatDocument: CodeEditorActions
    placeholderFill: Omit<CodeEditorActions, 'callback'>
  }>
  editorRef?: RefObject<editor.IStandaloneCodeEditor | null>
  monacoRef?: RefObject<Monaco | null>
  onInputChange?: (value?: string) => void
  /**
   * Fired after CodeEditor's own mount setup runs, so wrappers can register
   * additional actions/keybindings on the shared editor instance.
   */
  onMount?: OnMount
}

export const CodeEditor = ({
  id,
  language,
  defaultValue,
  autofocus = true,
  isReadOnly = false,
  hideLineNumbers = false,
  className,
  wrapperClassName,
  placeholderClassName,
  loading,
  options,
  value,
  placeholder,
  showPasteButton = false,
  actions,
  editorRef: editorRefProps,
  monacoRef: monacoRefProps,
  onInputChange = noop,
  onMount: onMountProps,
}: CodeEditorProps) => {
  const monaco = useMonaco()
  const { data: project } = useSelectedProjectQuery()

  const hasValue = useRef<editor.IContextKey<boolean>>(null)
  const ref = useRef<editor.IStandaloneCodeEditor>(null)
  const editorRef = editorRefProps || ref
  const internalMonacoRef = useRef<Monaco | null>(null)
  const monacoRef = monacoRefProps || internalMonacoRef

  const { runQuery, placeholderFill, formatDocument } = {
    ...DEFAULT_ACTIONS,
    ...actions,
  }

  // Monaco claims Cmd+K as a chord prefix, which swallows the global command menu
  // shortcut while the editor is focused. CodeEditor intercepts it for every editor
  // (see handleMount) so it behaves the same inside and outside the editor.
  const commandMenuHotkeyEnabledRef = useLatest(
    useIsShortcutEnabled(SHORTCUT_IDS.COMMAND_MENU_OPEN)
  )
  const setCommandMenuOpenRef = useLatest(useSetCommandMenuOpen())
  const runQueryCallbackRef = useLatest(runQuery.callback)

  const showPlaceholderDefault = placeholder !== undefined && (value ?? '').trim().length === 0
  const [showPlaceholder, setShowPlaceholder] = useState(showPlaceholderDefault)

  const [isUncontrolledEmpty, setIsUncontrolledEmpty] = useState((defaultValue ?? '').length === 0)
  const [isEditorMounted, setIsEditorMounted] = useState(false)
  const [pasteEnv, setPasteEnv] = useState({ isIOS: false, hasClipboard: false })
  const [isPasting, setIsPasting] = useState(false)
  const isPastingRef = useRef(false)
  const isMountedRef = useRef(true)
  const isReadOnlyRef = useLatest(isReadOnly)
  const showPasteButtonRef = useLatest(showPasteButton)
  const idRef = useLatest(id)

  const isEmpty = value !== undefined ? value.length === 0 : isUncontrolledEmpty
  const canShowPasteButton = shouldShowPasteButton({
    showPasteButton,
    isIOS: pasteEnv.isIOS,
    isEmpty,
    isReadOnly,
    hasClipboard: pasteEnv.hasClipboard,
    isEditorMounted,
  })

  useEffect(() => {
    isMountedRef.current = true
    setPasteEnv({
      isIOS: isIOSDevice(navigator),
      hasClipboard: typeof navigator.clipboard?.readText === 'function',
    })
    return () => {
      isMountedRef.current = false
    }
  }, [])

  useEffect(() => {
    if (editorRef.current) {
      setIsUncontrolledEmpty(editorRef.current.getValue().length === 0)
    }
  }, [id, editorRef])

  const handlePasteClick = () => {
    if (isPastingRef.current) return
    const activeEditor = editorRef.current
    const activeModel = activeEditor?.getModel() ?? null
    const initialVersionId = activeModel?.getAlternativeVersionId?.()
    const initialValue = activeEditor?.getValue()
    const activeId = id
    isPastingRef.current = true
    setIsPasting(true)

    const isPasteTargetActive = () => {
      if (!isMountedRef.current || !showPasteButtonRef.current) return false
      if (!activeEditor || editorRef.current !== activeEditor) return false
      if (idRef.current !== activeId) return false
      const currentModel = activeEditor.getModel()
      if (currentModel !== activeModel) return false
      if (currentModel?.isDisposed?.()) return false
      if (
        initialVersionId !== undefined &&
        currentModel?.getAlternativeVersionId?.() !== initialVersionId
      ) {
        return false
      }
      if (activeEditor.getValue() !== initialValue) return false
      return true
    }

    void pasteClipboardIntoEditor(activeEditor, navigator.clipboard, {
      isReadOnly: () => isReadOnlyRef.current,
      isEditorActive: isPasteTargetActive,
    })
      .then((result) => {
        if (!isMountedRef.current) return
        if (result === 'permission-denied') toast.error(PASTE_PERMISSION_DENIED_MESSAGE)
        else if (result === 'failed') toast.error(PASTE_FAILED_MESSAGE)
        else if (result === 'empty') toast.info(PASTE_EMPTY_MESSAGE)
      })
      .finally(() => {
        isPastingRef.current = false
        if (isMountedRef.current) {
          setIsPasting(false)
        }
      })
  }

  const optionsMerged = merge(
    {
      ...BASE_MONACO_EDITOR_OPTIONS,
      domReadOnly: isReadOnly,
      readOnly: isReadOnly,
      lineNumbers: hideLineNumbers ? 'off' : undefined,
      glyphMargin: hideLineNumbers ? false : undefined,
      lineNumbersMinChars: hideLineNumbers ? 0 : 4,
      folding: hideLineNumbers ? false : undefined,
    },
    options
  )

  const handleMount: OnMount = async (editor, monaco) => {
    editorRef.current = editor
    monacoRef.current = monaco
    setIsEditorMounted(true)
    alignEditor(editor)

    hasValue.current = editor.createContextKey('hasValue', false)
    hasValue.current.set(value !== undefined && value.trim().length > 0)
    setShowPlaceholder(showPlaceholderDefault)
    setIsUncontrolledEmpty(editor.getValue().length === 0)

    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyK, () => {
      if (commandMenuHotkeyEnabledRef.current) {
        setCommandMenuOpenRef.current(true)
      }
    })

    if (placeholderFill.enabled) {
      editor.addCommand(
        monaco.KeyCode.Tab,
        () => {
          editor.executeEdits('source', [
            {
              // @ts-ignore
              identifier: 'add-placeholder',
              range: new monaco.Range(1, 1, 1, 1),
              text: (placeholder ?? '').split('\n\n').join('\n').replaceAll('&nbsp;', ' '),
            },
          ])
        },
        '!hasValue'
      )
    }

    if (runQuery.enabled) {
      editor.addAction({
        id: 'run-query',
        label: 'Run Query',
        keybindings: [monaco.KeyMod.CtrlCmd + monaco.KeyCode.Enter],
        contextMenuGroupId: 'operation',
        contextMenuOrder: 0,
        run: () => {
          if (!editorRef.current) return
          runQueryCallbackRef.current(getEditorValueOrSelection(editorRef.current))
        },
      })
    }

    const model = editor.getModel()
    if (model) {
      const position = model.getPositionAt((value ?? '').length)
      editor.setPosition(position)
    }

    // Run last so wrappers can register actions and have the final say on cursor
    // position / focus before CodeEditor's own (timeout-deferred) autofocus.
    onMountProps?.(editor, monaco)

    // auto focus on mount
    setTimeout(() => {
      if (autofocus) {
        if (editor.getValue().length === 1) editor.setPosition({ lineNumber: 1, column: 2 })
        editor.focus()
      }
    }, 0)
  }

  const onChangeContent: OnChange = (value) => {
    if (hasValue.current) {
      hasValue.current.set((value ?? '').length > 0)
    }
    setShowPlaceholder(!value)
    setIsUncontrolledEmpty((value ?? '').length === 0)
    onInputChange(value)
  }

  useEffect(() => {
    setShowPlaceholder(showPlaceholderDefault)
  }, [showPlaceholderDefault])

  useEffect(() => {
    if (
      placeholderFill.enabled &&
      editorRef.current !== undefined &&
      monacoRef.current !== undefined
    ) {
      const editor = editorRef.current
      if (editor == null) return
      const monaco = monacoRef.current
      if (monaco == null) return

      editor.addCommand(
        monaco.KeyCode.Tab,
        () => {
          editor.executeEdits('source', [
            {
              // @ts-ignore
              identifier: 'add-placeholder',
              range: new monaco.Range(1, 1, 1, 1),
              text: (placeholder ?? '  ')
                .split('\n\n')
                .join('\n')
                .replaceAll('*', '')
                .replaceAll('&nbsp;', ''),
            },
          ])
        },
        '!hasValue'
      )
    }
  }, [placeholder, placeholderFill.enabled])

  useEffect(() => {
    if (monaco && project && formatDocument.enabled) {
      const formatProvider = monaco.languages.registerDocumentFormattingEditProvider('pgsql', {
        async provideDocumentFormattingEdits(model: any) {
          const value = model.getValue()
          const formatted = formatSql(value)
          formatDocument.callback(formatted)
          return [{ range: model.getFullModelRange(), text: formatted }]
        },
      })
      return () => formatProvider.dispose()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [monaco, project, formatDocument.enabled])

  return (
    <>
      <Editor
        path={id}
        theme="supabase"
        // `h-full` keeps this wrapper filling its container even if a global `.monaco-editor`
        // rule flips it to `position: absolute` (which happens after visiting GraphiQL, since it
        // injects a second copy of Monaco's CSS onto the shared instance). Without an explicit
        // height, an absolutely-positioned wrapper collapses to 0 and Monaco lays out at ~5px.
        // Order matters: `h-full` is a default, so a caller-supplied height in `className`
        // (e.g. `h-96`) wins via `cn` class merging instead of being clobbered.
        className={cn('monaco-editor', 'h-full', className)}
        wrapperProps={{ className: wrapperClassName }}
        value={value ?? undefined}
        language={language}
        defaultValue={defaultValue ?? undefined}
        loading={loading || <Loader2Icon className="animate-spin" strokeWidth={2} size={20} />}
        options={optionsMerged}
        onMount={handleMount}
        onChange={onChangeContent}
      />
      {canShowPasteButton && (
        <Button
          type="button"
          variant="default"
          size="small"
          disabled={isPasting}
          icon={<ClipboardPasteIcon strokeWidth={1.5} />}
          aria-label="Paste from clipboard"
          className="absolute bottom-3 right-4 z-10 min-h-11 min-w-11 px-3 shadow-sm"
          onClick={handlePasteClick}
        >
          Paste
        </Button>
      )}
      {placeholder !== undefined && (
        <div
          className={cn(
            'monaco-placeholder absolute top-[5px] left-[57px] text-sm pointer-events-none font-mono',
            '[&>div>p]:text-foreground-lighter [&>div>p]:m-0! tracking-tighter',
            showPlaceholder ? 'block' : 'hidden',
            placeholderClassName
          )}
        >
          <Markdown>{placeholder}</Markdown>
        </div>
      )}
    </>
  )
}
