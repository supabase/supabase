import { debounce, noop } from 'lodash'
import { useCallback, useEffect, useEffectEvent, useMemo, useRef, useState } from 'react'
import { toast } from 'sonner'

import type { SpreadsheetData } from './SpreadsheetImport.types'
import { parseSpreadsheet, parseSpreadsheetText } from './SpreadsheetImport.utils'
import { useLatest } from '@/hooks/misc/useLatest'
import { useTableEditorStateSnapshot } from '@/state/table-editor'

interface NoFileState {
  _tag: 'no_selected_file'
}

interface NoInputState {
  _tag: 'no_pasted_text'
}

interface ParsingFileState {
  _tag: 'parsing_file'
  file: File
  progress: number
}

interface ParsingTextState {
  _tag: 'parsing_text'
  text: string
  progress: number
}

interface FileParsedState {
  _tag: 'file_parsed'
  file: File
  selectedHeaders: Array<string>
  emptyStringAsNullHeaders: Array<string>
  data: SpreadsheetData
  errors: Array<Papa.ParseError & { data: unknown }>
}

interface TextParsedState {
  _tag: 'text_parsed'
  text: string
  selectedHeaders: Array<string>
  emptyStringAsNullHeaders: Array<string>
  data: SpreadsheetData
  errors: Array<Papa.ParseError & { data: unknown }>
}

type FileTabState = NoFileState | ParsingFileState | FileParsedState
type TextTabState = NoInputState | ParsingTextState | TextParsedState
type FileUploadState = FileTabState | TextTabState

export function isFileTab(
  state: FileUploadState
): state is NoFileState | ParsingFileState | FileParsedState {
  return (
    state._tag === 'no_selected_file' ||
    state._tag === 'parsing_file' ||
    state._tag === 'file_parsed'
  )
}

export function hasAttachedFile(
  state: FileUploadState
): state is ParsingFileState | FileParsedState {
  return state._tag === 'parsing_file' || state._tag === 'file_parsed'
}

export function hasAttachedText(
  state: FileUploadState
): state is ParsingTextState | TextParsedState {
  return state._tag === 'parsing_text' || state._tag === 'text_parsed'
}

export function isEmptyState(state: FileUploadState): state is NoFileState | NoInputState {
  return state._tag === 'no_selected_file' || state._tag === 'no_pasted_text'
}

export function isParsingState(
  state: FileUploadState
): state is ParsingFileState | ParsingTextState {
  return state._tag === 'parsing_file' || state._tag === 'parsing_text'
}

export function isParsedState(state: FileUploadState): state is FileParsedState | TextParsedState {
  return state._tag === 'file_parsed' || state._tag === 'text_parsed'
}

const csvFileParseErrorMessage =
  'Some issues have been detected in the uploaded file. See the Upload CSV tab for details.'
const csvTextParseErrorMessage =
  'Some issues have been detected in the pasted text. See the Paste text tab for details.'

interface UseSpreadsheetImportParameters {
  markDirty?: (dirty: boolean) => void
  debounceDuration?: number
}

export function useSpreadsheetImport({
  markDirty = noop,
  debounceDuration = 250,
}: UseSpreadsheetImportParameters) {
  // Each tab owns its parse lifecycle. Switching tabs does not cancel the other tab's input.
  const fileAbortRef = useRef(new AbortController())
  const textAbortRef = useRef(new AbortController())
  const resetFileParse = useCallback(() => {
    fileAbortRef.current.abort()
    fileAbortRef.current = new AbortController()
    return fileAbortRef.current.signal
  }, [])
  const resetTextParse = useCallback(() => {
    textAbortRef.current.abort()
    textAbortRef.current = new AbortController()
    return textAbortRef.current.signal
  }, [])

  const tableEditorSnap = useTableEditorStateSnapshot()
  const fileFromGlobalState =
    tableEditorSnap.sidePanel?.type === 'csv-import' ? tableEditorSnap.sidePanel.file : undefined

  const [activeTab, setActiveTab] = useState<'file' | 'text'>('file')
  const [fileState, setFileState] = useState<FileTabState>(() =>
    fileFromGlobalState
      ? { _tag: 'parsing_file', file: fileFromGlobalState, progress: 0 }
      : { _tag: 'no_selected_file' }
  )
  const [textState, setTextState] = useState<TextTabState>({ _tag: 'no_pasted_text' })
  const state = activeTab === 'file' ? fileState : textState

  const handleSwitchTab = useCallback(() => {
    setActiveTab((tab) => (tab === 'file' ? 'text' : 'file'))
  }, [])

  const processFile = useCallback(
    async function processFile(
      file: File,
      { emptyStringAsNullHeaders }: { emptyStringAsNullHeaders?: Array<string> }
    ) {
      const currentSignal = resetFileParse()

      const {
        headers,
        emptyStringAsNullHeaders: resolvedEmptyStringAsNullHeaders,
        rowCount,
        columnTypeMap,
        errors,
        previewRows,
      } = await parseSpreadsheet(
        file,
        (progress) => {
          if (currentSignal.aborted) return
          setFileState((prev) =>
            prev._tag === 'parsing_file' && prev.file === file ? { ...prev, progress } : prev
          )
        },
        emptyStringAsNullHeaders
      )
      if (currentSignal.aborted) return

      if (errors.length > 0) {
        toast.error(csvFileParseErrorMessage)
      }

      setFileState({
        _tag: 'file_parsed',
        file,
        selectedHeaders: headers,
        emptyStringAsNullHeaders: resolvedEmptyStringAsNullHeaders,
        data: { headers, rows: previewRows, rowCount, columnTypeMap },
        errors,
      })
    },
    [resetFileParse]
  )

  const processText = useCallback(
    async function processText(
      text: string,
      { emptyStringAsNullHeaders }: { emptyStringAsNullHeaders: Array<string> | undefined }
    ) {
      const currentSignal = resetTextParse()
      const {
        headers,
        emptyStringAsNullHeaders: resolvedEmptyStringAsNullHeaders,
        rows,
        columnTypeMap,
        errors,
      } = await parseSpreadsheetText({
        text,
        emptyStringAsNullHeaders,
      })
      if (currentSignal.aborted) return

      if (errors.length > 0) {
        toast.error(csvTextParseErrorMessage)
      }

      setTextState({
        _tag: 'text_parsed',
        text,
        selectedHeaders: headers,
        emptyStringAsNullHeaders: resolvedEmptyStringAsNullHeaders,
        data: { headers, rows, rowCount: rows.length, columnTypeMap },
        errors,
      })
    },
    [resetTextParse]
  )
  const processTextRef = useLatest(processText)
  const processTextDebounced = useMemo(
    () =>
      debounce(
        (...args: Parameters<typeof processText>) => processTextRef.current(...args),
        debounceDuration
      ),
    [debounceDuration, processTextRef]
  )

  const cleanup = useEffectEvent(function cleanup() {
    processTextDebounced.cancel()
    fileAbortRef.current.abort()
    textAbortRef.current.abort()
  })
  useEffect(() => {
    return cleanup
  }, [])

  // When the component mounts with a file already in global state (e.g. dropped onto the
  // grid), the useState initializer above sets _tag to 'parsing_file' but does not start
  // the actual parse. Kick it off here. useEffectEvent ensures we always read the
  // latest state/treatEmptyAsNull without re-triggering the effect.
  const processOnMount = useEffectEvent(async function processOnMount() {
    if (fileState._tag === 'parsing_file') {
      await processFile(fileState.file, { emptyStringAsNullHeaders: undefined })
    }
  })
  useEffect(() => {
    processOnMount()
  }, [])

  const processSpreadsheet = useCallback(
    async function processSpreadsheet({
      emptyStringAsNullHeaders,
    }: {
      emptyStringAsNullHeaders: Array<string> | undefined
    }) {
      if (hasAttachedFile(state)) {
        return processFile(state.file, { emptyStringAsNullHeaders })
      } else if (hasAttachedText(state)) {
        return processText(state.text, { emptyStringAsNullHeaders })
      }
    },
    [state, processFile, processText]
  )

  const handleUploadFile = useCallback(
    async function uploadFile(file: File) {
      markDirty(true)
      setFileState({ _tag: 'parsing_file', file, progress: 0 })
      await processFile(file, { emptyStringAsNullHeaders: undefined })
    },
    [markDirty, processFile]
  )

  const handleInputText = useCallback(
    async function inputText(text: string) {
      // Invalidate the previous text parse immediately, not after the debounce delay.
      resetTextParse()
      if (text.length === 0) {
        processTextDebounced.cancel()
        markDirty(hasAttachedFile(fileState))
        setTextState({ _tag: 'no_pasted_text' })
        return
      }

      markDirty(true)
      setTextState({ _tag: 'parsing_text', text, progress: 0 })
      await processTextDebounced(text, {
        emptyStringAsNullHeaders:
          textState._tag === 'text_parsed' ? textState.emptyStringAsNullHeaders : undefined,
      })
    },
    [fileState, textState, resetTextParse, markDirty, processTextDebounced]
  )

  const handleRemoveFile = useCallback(
    function removeFile() {
      resetFileParse()
      markDirty(hasAttachedText(textState))
      setFileState({ _tag: 'no_selected_file' })
    },
    [resetFileParse, markDirty, textState]
  )

  const handleToggleSelectedHeader = useCallback(
    function toggleSelectedHeader(header: string) {
      if (state._tag === 'file_parsed' || state._tag === 'text_parsed') {
        if (!state.data.headers.includes(header)) return

        const selectedHeaders = state.selectedHeaders.includes(header)
          ? state.selectedHeaders.filter((h) => h !== header)
          : [...state.selectedHeaders, header]
        const emptyStringAsNullHeaders = state.emptyStringAsNullHeaders.filter((h) =>
          selectedHeaders.includes(h)
        )
        if (state._tag === 'file_parsed') {
          setFileState({ ...state, selectedHeaders, emptyStringAsNullHeaders })
        } else {
          setTextState({ ...state, selectedHeaders, emptyStringAsNullHeaders })
        }
      }
    },
    [state]
  )

  const handleSetEmptyStringAsNullHeaders = useCallback(
    function setEmptyStringAsNullHeaders(headers: string[]) {
      if (state._tag === 'file_parsed' || state._tag === 'text_parsed') {
        const nextHeaders = headers.filter((header) => state.selectedHeaders.includes(header))
        processSpreadsheet({ emptyStringAsNullHeaders: nextHeaders })
        if (state._tag === 'file_parsed') {
          setFileState({ ...state, emptyStringAsNullHeaders: nextHeaders })
        } else {
          setTextState({ ...state, emptyStringAsNullHeaders: nextHeaders })
        }
      }
    },
    [processSpreadsheet, state]
  )

  return {
    state,
    handleSwitchTab,
    handleToggleSelectedHeader,
    handleSetEmptyStringAsNullHeaders,
    handleUploadFile,
    handleInputText,
    handleRemoveFile,
  }
}
