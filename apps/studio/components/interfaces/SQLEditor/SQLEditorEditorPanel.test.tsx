import { render, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { SQLEditorEditorPanel } from './SQLEditorEditorPanel'

const state = vi.hoisted(() => ({
  monacoProps: undefined as Record<string, unknown> | undefined,
  isDiffOpen: false,
  isPromptOpen: false,
}))

vi.mock('./MonacoEditor', () => ({
  MonacoEditor: (props: Record<string, unknown>) => {
    state.monacoProps = props
    return <div data-testid="mock-sql-monaco" />
  },
}))
vi.mock('../../ui/DiffEditor', () => ({
  DiffEditor: () => <div data-testid="mock-diff-editor" />,
}))
vi.mock('./LegacyLogsRewriteBanner', () => ({
  LegacyLogsRewriteBanner: () => null,
}))
vi.mock('@/components/ui/AIEditor/ResizableAIWidget', () => ({
  ResizableAIWidget: () => null,
}))
vi.mock('./SQLEditorContext', () => ({
  useSQLEditorContext: () => ({
    editorRef: { current: null },
    monacoRef: { current: null },
    diffEditorRef: { current: null },
  }),
}))
vi.mock('./SQLEditorControllers', () => ({
  useSqlEditorSnippet: () => ({
    id: 'snippet-1',
    snippetName: 'Untitled',
    isLoading: false,
  }),
  useSqlEditorAssistant: () => ({
    diff: {
      isDiffOpen: state.isDiffOpen,
      defaultSqlDiff: { original: '', modified: '' },
    },
    prompt: {
      promptState: {
        isOpen: state.isPromptOpen,
        beforeSelection: '',
        selection: '',
        afterSelection: '',
        startLineNumber: 1,
        endLineNumber: 1,
      },
      promptInput: '',
      setPromptInput: vi.fn(),
      resetPrompt: vi.fn(),
      openPrompt: vi.fn(),
    },
    ai: {
      handleDiffEditorMount: vi.fn(),
      showWidget: false,
      handlePrompt: vi.fn(),
      acceptAiHandler: vi.fn(),
      discardAiHandler: vi.fn(),
      isCompletionLoading: false,
    },
  }),
  useSqlEditorRun: () => ({
    executeQuery: vi.fn(),
    readEditorSql: vi.fn(),
    prettifyQuery: vi.fn(),
    runSource: { _tag: 'sql' },
    executeLogsQuery: vi.fn(),
    readEditorLogsSql: vi.fn(),
  }),
  useSqlEditorUi: () => ({
    onMount: vi.fn(),
    setHasSelection: vi.fn(),
  }),
}))

describe('SQLEditorEditorPanel Paste button gating', () => {
  beforeEach(() => {
    state.monacoProps = undefined
    state.isDiffOpen = false
    state.isPromptOpen = false
  })

  it('enables showPasteButton when neither AI diff nor inline AI prompt is open', async () => {
    render(<SQLEditorEditorPanel />)

    await waitFor(() => expect(state.monacoProps).toBeDefined())
    expect(state.monacoProps?.showPasteButton).toBe(true)
  })

  it('disables showPasteButton while AI diff view is open', async () => {
    state.isDiffOpen = true
    render(<SQLEditorEditorPanel />)

    await waitFor(() => expect(state.monacoProps).toBeDefined())
    expect(state.monacoProps?.showPasteButton).toBe(false)
  })

  it('disables showPasteButton while inline AI prompt widget is open', async () => {
    state.isPromptOpen = true
    render(<SQLEditorEditorPanel />)

    await waitFor(() => expect(state.monacoProps).toBeDefined())
    expect(state.monacoProps?.showPasteButton).toBe(false)
  })
})
