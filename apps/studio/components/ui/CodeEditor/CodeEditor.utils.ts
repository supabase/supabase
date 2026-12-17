import type { editor } from 'monaco-editor'

/**
 * Base Monaco editor options shared across Studio's editors so font size, indentation and
 * chrome stay consistent everywhere a Monaco editor is rendered. CodeEditor layers per-instance
 * options (read-only, line numbers) on top; GraphiQL (which runs its own Monaco instance) layers
 * its own padding/glyphMargin on top via `editor.updateOptions`.
 *
 * Keep this as the single source of truth — don't redeclare these values at call sites.
 */
export const BASE_MONACO_EDITOR_OPTIONS: editor.IStandaloneEditorConstructionOptions = {
  tabSize: 2,
  fontSize: 13,
  minimap: { enabled: false },
  wordWrap: 'on',
  fixedOverflowWidgets: false,
  contextmenu: true,
  scrollBeyondLastLine: false,
}

export const alignEditor = (editor: editor.IStandaloneCodeEditor) => {
  // Add margin above first line
  editor.changeViewZones((accessor) => {
    accessor.addZone({
      afterLineNumber: 0,
      heightInPx: 4,
      domNode: document.createElement('div'),
    })
  })
}

/**
 * The text a "run" gesture should act on: the current selection if there is one
 * (a collapsed cursor has an empty range, so `getValueInRange` returns `''` and
 * this falls through), otherwise the full editor value.
 */
export const getEditorValueOrSelection = (
  editor: editor.IStandaloneCodeEditor
): string | undefined => {
  const selection = editor.getSelection()
  const selectedValue = selection ? editor.getModel()?.getValueInRange(selection) : undefined
  return selectedValue || editor.getValue()
}

type NavigatorLike = Pick<Navigator, 'userAgent' | 'platform' | 'maxTouchPoints'>

/**
 * Detects iPhone, iPad, and iPadOS 13+ (which reports a Macintosh user agent with multi-touch).
 */
export const isIOSDevice = (nav: Partial<NavigatorLike> | undefined): boolean => {
  if (!nav) return false
  const userAgent = nav.userAgent ?? ''
  if (/iPhone|iPad|iPod/.test(userAgent)) return true
  const isMacLike = /Macintosh/.test(userAgent) || nav.platform === 'MacIntel'
  return isMacLike && (nav.maxTouchPoints ?? 0) > 1
}

export type ShouldShowPasteButtonInput = {
  showPasteButton: boolean
  isIOS: boolean
  isEmpty: boolean
  isReadOnly: boolean
  hasClipboard: boolean
  isEditorMounted: boolean
}

/**
 * Shows the accessible Paste button only for an opted-in, empty, editable, mounted editor on iOS
 * when Clipboard text reading is supported.
 */
export const shouldShowPasteButton = ({
  showPasteButton,
  isIOS,
  isEmpty,
  isReadOnly,
  hasClipboard,
  isEditorMounted,
}: ShouldShowPasteButtonInput): boolean =>
  showPasteButton && isIOS && isEmpty && !isReadOnly && hasClipboard && isEditorMounted

export type PasteClipboardResult =
  | 'pasted'
  | 'empty'
  | 'permission-denied'
  | 'read-only'
  | 'unavailable'
  | 'failed'

export type PasteClipboardOptions = {
  isReadOnly?: () => boolean
  isEditorActive?: () => boolean
}

const tryFocusEditor = (editorInstance: editor.IStandaloneCodeEditor) => {
  try {
    editorInstance.focus()
  } catch {
    // Ignore focus errors if the underlying Monaco instance was disposed mid-gesture.
  }
}

/**
 * Reads clipboard text inside the caller's user gesture and inserts it at the current selection
 * wrapped in undo stops. Never throws.
 */
export const pasteClipboardIntoEditor = async (
  editorInstance: editor.IStandaloneCodeEditor | null,
  clipboard: Partial<Pick<Clipboard, 'readText'>> | undefined,
  options?: PasteClipboardOptions
): Promise<PasteClipboardResult> => {
  if (!editorInstance || options?.isEditorActive?.() === false) return 'unavailable'
  if (options?.isReadOnly?.()) return 'read-only'
  if (typeof clipboard?.readText !== 'function') {
    tryFocusEditor(editorInstance)
    return 'failed'
  }

  // Invoke readText synchronously before any await so iOS Safari preserves transient user activation.
  let rawText: string | undefined
  try {
    rawText = await clipboard.readText()
  } catch (error) {
    if (options?.isEditorActive?.() === false) return 'unavailable'
    if (options?.isReadOnly?.()) return 'read-only'
    tryFocusEditor(editorInstance)
    const errorName = error instanceof Error ? error.name : undefined
    if (errorName === 'NotAllowedError' || errorName === 'SecurityError') {
      return 'permission-denied'
    }
    return 'failed'
  }

  if (options?.isEditorActive?.() === false) return 'unavailable'
  if (options?.isReadOnly?.()) {
    tryFocusEditor(editorInstance)
    return 'read-only'
  }

  const text = rawText ?? ''
  if (text.length === 0) {
    tryFocusEditor(editorInstance)
    return 'empty'
  }

  try {
    const model = editorInstance.getModel()
    if (model?.isDisposed?.()) {
      return 'unavailable'
    }
    const selection = editorInstance.getSelection()
    if (!selection) {
      tryFocusEditor(editorInstance)
      return 'failed'
    }

    editorInstance.pushUndoStop()
    const applied = editorInstance.executeEdits('paste-button', [
      { range: selection, text, forceMoveMarkers: true },
    ])
    editorInstance.pushUndoStop()
    tryFocusEditor(editorInstance)
    return applied === false ? 'failed' : 'pasted'
  } catch {
    return 'failed'
  }
}
