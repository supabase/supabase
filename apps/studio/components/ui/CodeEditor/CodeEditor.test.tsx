import { act, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { editor } from 'monaco-editor'
import { toast } from 'sonner'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { CodeEditor } from './CodeEditor'
import { render } from '@/tests/helpers'

vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn(), info: vi.fn() } }))

type MockEditorProps = {
  className?: string
  value?: string
  defaultValue?: string
  onMount: (editorInstance: editor.IStandaloneCodeEditor, monaco: unknown) => void
  onChange: (value?: string) => void
}

const monacoProps = vi.hoisted(() => ({
  current: undefined as MockEditorProps | undefined,
}))

vi.mock('@monaco-editor/react', () => ({
  __esModule: true,
  default: (props: MockEditorProps) => {
    monacoProps.current = props
    return <div data-testid="mock-monaco-editor" className={props.className} />
  },
  useMonaco: () => null,
}))

/**
 * CodeEditor applies a default `h-full` so editors with no explicit height fill their container
 * (GraphiQL, etc.). Callers that DO set a height (e.g. the email template editor's `h-96`) must
 * win — otherwise the editor collapses to a single line.
 *
 * This regressed once already: #47339 appended the default as `cn(className, 'monaco-editor',
 * 'h-full')`, and `cn` keeps the *last* conflicting height utility, so the trailing
 * `h-full` clobbered caller heights. #47350 fixed it by passing `className` last. These tests
 * lock that ordering in.
 */
describe('CodeEditor height class precedence', () => {
  const getEditorEl = (container: HTMLElement) => container.querySelector('.monaco-editor')

  afterEach(() => {
    monacoProps.current = undefined
  })

  it('lets a caller-supplied height win over the default h-full (regression #47350)', () => {
    const { container } = render(<CodeEditor language="pgsql" className="h-96" />)

    const editorEl = getEditorEl(container)
    expect(editorEl, 'editor wrapper should render').toBeTruthy()
    expect(editorEl).toHaveClass('h-96')
    expect(editorEl, 'default h-full must not override the caller height').not.toHaveClass('h-full')
  })

  it('falls back to the default h-full when the caller sets no height', () => {
    const { container } = render(<CodeEditor language="pgsql" />)

    const editorEl = getEditorEl(container)
    expect(editorEl, 'editor wrapper should render').toBeTruthy()
    expect(editorEl).toHaveClass('h-full')
  })
})

describe('CodeEditor iOS Paste button', () => {
  const IPHONE_UA =
    'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1'
  const IPADOS_DESKTOP_UA =
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15'
  const MACOS_DESKTOP_UA =
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15'
  const ANDROID_UA =
    'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 Chrome/130.0.0.0 Mobile Safari/537.36'

  const mockNavigator = (overrides: {
    userAgent: string
    platform: string
    maxTouchPoints: number
    clipboard?: { readText: () => Promise<string> }
  }) => {
    vi.stubGlobal('navigator', overrides)
  }

  const mockIOS = (clipboard?: { readText: () => Promise<string> }) =>
    mockNavigator({ userAgent: IPHONE_UA, platform: 'iPhone', maxTouchPoints: 5, clipboard })

  const readable = (text = 'SELECT 1;') => ({ readText: vi.fn().mockResolvedValue(text) })

  type EditorModelStub = {
    isDisposed?: () => boolean
    getAlternativeVersionId?: () => number
    getPositionAt?: (offset: number) => { lineNumber: number; column: number }
  }

  const buildEditorInstance = (initialContent = '') => {
    let content = initialContent
    return {
      getValue: vi.fn(() => content),
      getModel: vi.fn<() => EditorModelStub | null>(() => null),
      getSelection: vi.fn(() => ({
        startLineNumber: 1,
        startColumn: 1,
        endLineNumber: 1,
        endColumn: 1,
      })),
      changeViewZones: vi.fn(),
      createContextKey: vi.fn(() => ({ set: vi.fn() })),
      addCommand: vi.fn(),
      addAction: vi.fn(),
      setPosition: vi.fn(),
      executeEdits: vi.fn((_source: string, edits: Array<{ text: string }>) => {
        content = edits.map((e) => e.text).join('')
        return true
      }),
      pushUndoStop: vi.fn(),
      focus: vi.fn(),
    }
  }

  const fakeMonaco = {
    KeyMod: { CtrlCmd: 1 },
    KeyCode: { KeyK: 2, Tab: 3, Enter: 4 },
    Range: class {
      constructor(
        public startLineNumber: number,
        public startColumn: number,
        public endLineNumber: number,
        public endColumn: number
      ) {}
    },
  }

  const mountEditor = (instance = buildEditorInstance()) => {
    act(() => {
      void monacoProps.current?.onMount(
        instance as unknown as editor.IStandaloneCodeEditor,
        fakeMonaco
      )
    })
    return instance
  }

  const changeContent = (value: string) =>
    act(() => {
      monacoProps.current?.onChange(value)
    })

  const queryPasteButton = () => screen.queryByRole('button', { name: 'Paste from clipboard' })

  afterEach(() => {
    vi.unstubAllGlobals()
    vi.clearAllMocks()
    monacoProps.current = undefined
  })

  it('renders an accessible Paste button on iPhone when opted in, empty, editable, mounted, and clipboard readable', () => {
    const clipboard = readable()
    mockIOS(clipboard)
    render(<CodeEditor language="pgsql" showPasteButton />)
    expect(queryPasteButton()).not.toBeInTheDocument()

    mountEditor()

    const button = screen.getByRole('button', { name: 'Paste from clipboard' })
    expect(button).toBeInTheDocument()
    expect(button).toHaveAttribute('type', 'button')
    expect(button).toHaveTextContent('Paste')
    expect(button).toHaveClass('min-h-11', 'min-w-11')
    expect(clipboard.readText).not.toHaveBeenCalled()
  })

  it('renders the Paste button on iPadOS reporting a Macintosh UA with multi-touch', () => {
    mockNavigator({
      userAgent: IPADOS_DESKTOP_UA,
      platform: 'MacIntel',
      maxTouchPoints: 5,
      clipboard: readable(),
    })
    render(<CodeEditor language="pgsql" showPasteButton />)
    mountEditor()

    expect(queryPasteButton()).toBeInTheDocument()
  })

  it('does not render on desktop macOS, Android, when opted out, read-only, non-empty, or without Clipboard API', () => {
    mockNavigator({
      userAgent: MACOS_DESKTOP_UA,
      platform: 'MacIntel',
      maxTouchPoints: 0,
      clipboard: readable(),
    })
    const { unmount } = render(<CodeEditor language="pgsql" showPasteButton />)
    mountEditor()
    expect(queryPasteButton()).not.toBeInTheDocument()
    unmount()

    mockNavigator({
      userAgent: ANDROID_UA,
      platform: 'Linux armv81',
      maxTouchPoints: 5,
      clipboard: readable(),
    })
    const androidRender = render(<CodeEditor language="pgsql" showPasteButton />)
    mountEditor()
    expect(queryPasteButton()).not.toBeInTheDocument()
    androidRender.unmount()

    mockIOS(readable())
    const optOutRender = render(<CodeEditor language="pgsql" />)
    mountEditor()
    expect(queryPasteButton()).not.toBeInTheDocument()
    optOutRender.unmount()

    const readOnlyRender = render(<CodeEditor language="pgsql" showPasteButton isReadOnly />)
    mountEditor()
    expect(queryPasteButton()).not.toBeInTheDocument()
    readOnlyRender.unmount()

    const nonEmptyRender = render(
      <CodeEditor language="pgsql" showPasteButton defaultValue="SELECT 1;" />
    )
    mountEditor(buildEditorInstance('SELECT 1;'))
    expect(queryPasteButton()).not.toBeInTheDocument()
    nonEmptyRender.unmount()

    mockIOS()
    const noClipboardRender = render(<CodeEditor language="pgsql" showPasteButton />)
    mountEditor()
    expect(queryPasteButton()).not.toBeInTheDocument()
    noClipboardRender.unmount()
  })

  it('updates visibility on controlled value changes and uncontrolled onChange updates', () => {
    mockIOS(readable())
    const { rerender, unmount } = render(
      <CodeEditor language="pgsql" showPasteButton value="SELECT 1;" />
    )
    mountEditor(buildEditorInstance('SELECT 1;'))
    expect(queryPasteButton()).not.toBeInTheDocument()

    rerender(<CodeEditor language="pgsql" showPasteButton value="" />)
    expect(queryPasteButton()).toBeInTheDocument()
    unmount()

    render(<CodeEditor language="pgsql" showPasteButton defaultValue="" />)
    mountEditor(buildEditorInstance(''))
    expect(queryPasteButton()).toBeInTheDocument()

    changeContent('SELECT 2;')
    expect(queryPasteButton()).not.toBeInTheDocument()

    changeContent('')
    expect(queryPasteButton()).toBeInTheDocument()
  })

  it('pastes clipboard SQL on tap, inserts with undo stops, focuses editor, and hides the button', async () => {
    const user = userEvent.setup()
    const clipboard = readable('SELECT id FROM users;')
    mockIOS(clipboard)
    let versionId = 1
    const model = {
      isDisposed: () => false,
      getAlternativeVersionId: () => versionId,
      getPositionAt: () => ({ lineNumber: 1, column: 1 }),
    }
    const baseInstance = buildEditorInstance('')
    const editorInstance = {
      ...baseInstance,
      getModel: vi.fn(() => model),
      executeEdits: vi.fn((source: string, edits: Array<{ text: string }>) => {
        versionId += 1
        const applied = baseInstance.executeEdits(source, edits)
        // Mirror Monaco's edit -> onChange boundary instead of manually changing
        // the component state after the paste interaction has finished.
        act(() => monacoProps.current?.onChange(baseInstance.getValue()))
        return applied
      }),
    }
    render(<CodeEditor language="pgsql" autofocus={false} showPasteButton />)
    mountEditor(editorInstance)

    await user.click(screen.getByRole('button', { name: 'Paste from clipboard' }))

    await waitFor(() => {
      expect(clipboard.readText).toHaveBeenCalledTimes(1)
      expect(editorInstance.executeEdits).toHaveBeenCalledWith('paste-button', [
        {
          range: { startLineNumber: 1, startColumn: 1, endLineNumber: 1, endColumn: 1 },
          text: 'SELECT id FROM users;',
          forceMoveMarkers: true,
        },
      ])
    })
    expect(editorInstance.pushUndoStop).toHaveBeenCalledTimes(2)
    expect(editorInstance.focus).toHaveBeenCalledTimes(1)

    expect(baseInstance.getValue()).toBe('SELECT id FROM users;')
    expect(queryPasteButton()).not.toBeInTheDocument()
  })

  it('shows targeted feedback for permission denial, empty clipboard, and generic clipboard errors', async () => {
    const user = userEvent.setup()
    const deniedErr = Object.assign(new Error('Permission denied'), { name: 'NotAllowedError' })
    const readText = vi
      .fn()
      .mockRejectedValueOnce(deniedErr)
      .mockResolvedValueOnce('')
      .mockRejectedValueOnce(new Error('Clipboard unavailable'))

    mockIOS({ readText })
    render(<CodeEditor language="pgsql" showPasteButton />)
    mountEditor()

    const button = screen.getByRole('button', { name: 'Paste from clipboard' })

    await user.click(button)
    await waitFor(() =>
      expect(toast.error).toHaveBeenCalledWith(
        'Clipboard access was denied. Allow paste access and try again.'
      )
    )

    await user.click(button)
    await waitFor(() => expect(toast.info).toHaveBeenCalledWith('Your clipboard is empty'))

    await user.click(button)
    await waitFor(() =>
      expect(toast.error).toHaveBeenCalledWith(
        'Unable to read the clipboard. Copy the text again and retry.'
      )
    )
  })

  it('guards against concurrent double-taps while clipboard read is pending', async () => {
    const user = userEvent.setup()
    let resolveRead!: (value: string) => void
    const clipboard = {
      readText: vi.fn(
        () =>
          new Promise<string>((resolve) => {
            resolveRead = resolve
          })
      ),
    }
    mockIOS(clipboard)
    render(<CodeEditor language="pgsql" showPasteButton />)
    const editorInstance = mountEditor()

    const button = screen.getByRole('button', { name: 'Paste from clipboard' })
    await user.click(button)
    expect(button).toBeDisabled()
    await user.click(button)
    expect(clipboard.readText).toHaveBeenCalledTimes(1)

    await act(async () => {
      resolveRead('SELECT 42;')
    })
    await waitFor(() => expect(editorInstance.executeEdits).toHaveBeenCalledTimes(1))
    expect(button).not.toBeDisabled()
  })

  it('aborts paste if showPasteButton becomes false or id changes while clipboard read is pending', async () => {
    const user = userEvent.setup()
    let resolveRead!: (value: string) => void
    const clipboard = {
      readText: vi.fn(
        () =>
          new Promise<string>((resolve) => {
            resolveRead = resolve
          })
      ),
    }
    mockIOS(clipboard)
    const { rerender } = render(
      <CodeEditor id="q1" language="pgsql" autofocus={false} showPasteButton />
    )
    const editorInstance = mountEditor()

    await user.click(screen.getByRole('button', { name: 'Paste from clipboard' }))
    rerender(<CodeEditor id="q1" language="pgsql" autofocus={false} showPasteButton={false} />)

    await act(async () => {
      resolveRead('SELECT 99;')
    })
    expect(editorInstance.executeEdits).not.toHaveBeenCalled()
    expect(editorInstance.focus).not.toHaveBeenCalled()

    const read2 = {
      readText: vi.fn(
        () =>
          new Promise<string>((resolve) => {
            resolveRead = resolve
          })
      ),
    }
    mockIOS(read2)
    rerender(<CodeEditor id="q1" language="pgsql" autofocus={false} showPasteButton />)
    await user.click(screen.getByRole('button', { name: 'Paste from clipboard' }))
    rerender(<CodeEditor id="q2" language="pgsql" autofocus={false} showPasteButton />)

    await act(async () => {
      resolveRead('SELECT 100;')
    })
    expect(editorInstance.executeEdits).not.toHaveBeenCalled()
    expect(editorInstance.focus).not.toHaveBeenCalled()
  })

  it('aborts paste and suppresses stale error toasts if user types or AI diff opens while clipboard read is pending', async () => {
    const user = userEvent.setup()
    let currentContent = ''
    let versionId = 1
    const model = {
      isDisposed: () => false,
      getAlternativeVersionId: () => versionId,
      getPositionAt: () => ({ lineNumber: 1, column: 1 }),
    }
    const editorInstance = {
      ...buildEditorInstance(),
      getValue: vi.fn(() => currentContent),
      getModel: vi.fn(() => model),
    }

    let resolveRead!: (value: string) => void
    mockIOS({
      readText: vi.fn(
        () =>
          new Promise<string>((resolve) => {
            resolveRead = resolve
          })
      ),
    })

    const { rerender } = render(
      <CodeEditor id="q1" language="pgsql" autofocus={false} showPasteButton />
    )
    mountEditor(editorInstance)

    await user.click(screen.getByRole('button', { name: 'Paste from clipboard' }))
    // User types before iOS clipboard permission resolves
    currentContent = 'SELECT typed_first;'
    versionId = 2
    changeContent(currentContent)

    await act(async () => {
      resolveRead('SELECT from_clipboard;')
    })
    expect(editorInstance.executeEdits).not.toHaveBeenCalled()
    expect(editorInstance.focus).not.toHaveBeenCalled()
    expect(currentContent).toBe('SELECT typed_first;')

    // Now test stale permission-denial toast suppression if AI diff opens mid-read
    currentContent = ''
    versionId = 3
    changeContent('')
    let rejectRead!: (err: Error) => void
    mockIOS({
      readText: vi.fn(
        () =>
          new Promise<string>((_resolve, reject) => {
            rejectRead = reject
          })
      ),
    })
    rerender(<CodeEditor id="q1" language="pgsql" autofocus={false} showPasteButton />)
    await user.click(screen.getByRole('button', { name: 'Paste from clipboard' }))
    rerender(<CodeEditor id="q1" language="pgsql" autofocus={false} showPasteButton={false} />)

    await act(async () => {
      rejectRead(Object.assign(new Error('Denied'), { name: 'NotAllowedError' }))
    })
    expect(toast.error).not.toHaveBeenCalled()
    expect(editorInstance.focus).not.toHaveBeenCalled()
  })
})
