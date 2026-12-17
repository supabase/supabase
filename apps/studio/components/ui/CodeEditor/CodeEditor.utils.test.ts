import type { editor } from 'monaco-editor'
import { describe, expect, it, vi } from 'vitest'

import {
  getEditorValueOrSelection,
  isIOSDevice,
  pasteClipboardIntoEditor,
  shouldShowPasteButton,
} from './CodeEditor.utils'

const buildEditor = ({
  value,
  selectedValue,
  hasSelection,
}: {
  value: string
  selectedValue?: string
  hasSelection: boolean
}): editor.IStandaloneCodeEditor => {
  return {
    getValue: () => value,
    getSelection: () => (hasSelection ? {} : null),
    getModel: () => ({ getValueInRange: () => selectedValue }),
  } as unknown as editor.IStandaloneCodeEditor
}

describe('getEditorValueOrSelection', () => {
  it('returns the selected text when there is a non-empty selection', () => {
    const editorInstance = buildEditor({
      value: 'select * from a;\nselect * from b;',
      selectedValue: 'select * from b;',
      hasSelection: true,
    })

    expect(getEditorValueOrSelection(editorInstance)).toBe('select * from b;')
  })

  it('falls back to the full value when there is no selection', () => {
    const editorInstance = buildEditor({
      value: 'select * from a;',
      hasSelection: false,
    })

    expect(getEditorValueOrSelection(editorInstance)).toBe('select * from a;')
  })

  it('falls back to the full value when the selection is collapsed (empty range)', () => {
    const editorInstance = buildEditor({
      value: 'select * from a;',
      selectedValue: '',
      hasSelection: true,
    })

    expect(getEditorValueOrSelection(editorInstance)).toBe('select * from a;')
  })
})

describe('isIOSDevice', () => {
  it('detects iPhone, iPad, and iPod user agents', () => {
    expect(
      isIOSDevice({
        userAgent:
          'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1',
        platform: 'iPhone',
        maxTouchPoints: 5,
      })
    ).toBe(true)
    expect(
      isIOSDevice({
        userAgent:
          'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/130.0.0.0 Mobile/15E148 Safari/604.1',
        platform: 'iPhone',
        maxTouchPoints: 5,
      })
    ).toBe(true)
    expect(
      isIOSDevice({
        userAgent:
          'Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1',
        platform: 'iPad',
        maxTouchPoints: 5,
      })
    ).toBe(true)
    expect(
      isIOSDevice({
        userAgent: 'Mozilla/5.0 (iPod touch; CPU iPhone OS 15_0 like Mac OS X)',
        platform: 'iPod',
        maxTouchPoints: 5,
      })
    ).toBe(true)
  })

  it('detects iPadOS 13+ reporting Macintosh with multi-touch', () => {
    expect(
      isIOSDevice({
        userAgent:
          'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15',
        platform: 'MacIntel',
        maxTouchPoints: 5,
      })
    ).toBe(true)
  })

  it('returns false on macOS desktop, Windows, Linux, Android, and undefined', () => {
    expect(
      isIOSDevice({
        userAgent:
          'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15',
        platform: 'MacIntel',
        maxTouchPoints: 0,
      })
    ).toBe(false)
    expect(
      isIOSDevice({
        userAgent:
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/130.0.0.0 Safari/537.36',
        platform: 'Win32',
        maxTouchPoints: 10,
      })
    ).toBe(false)
    expect(
      isIOSDevice({
        userAgent:
          'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 Chrome/130.0.0.0 Mobile Safari/537.36',
        platform: 'Linux armv81',
        maxTouchPoints: 5,
      })
    ).toBe(false)
    expect(isIOSDevice(undefined)).toBe(false)
  })
})

describe('shouldShowPasteButton', () => {
  const base = {
    showPasteButton: true,
    isIOS: true,
    isEmpty: true,
    isReadOnly: false,
    hasClipboard: true,
    isEditorMounted: true,
  }

  it('returns true when all eligibility conditions hold', () => {
    expect(shouldShowPasteButton(base)).toBe(true)
  })

  it.each([
    ['showPasteButton is false', { showPasteButton: false }],
    ['isIOS is false', { isIOS: false }],
    ['isEmpty is false', { isEmpty: false }],
    ['isReadOnly is true', { isReadOnly: true }],
    ['hasClipboard is false', { hasClipboard: false }],
    ['isEditorMounted is false', { isEditorMounted: false }],
  ])('returns false when %s', (_label, override) => {
    expect(shouldShowPasteButton({ ...base, ...override })).toBe(false)
  })
})

describe('pasteClipboardIntoEditor', () => {
  const selection = {
    startLineNumber: 1,
    startColumn: 1,
    endLineNumber: 1,
    endColumn: 1,
  }

  const createEditorStub = (overrides?: Partial<Record<string, unknown>>) =>
    ({
      getModel: vi.fn(() => null),
      getSelection: vi.fn(() => selection),
      pushUndoStop: vi.fn(),
      executeEdits: vi.fn(() => true),
      focus: vi.fn(),
      ...overrides,
    }) as unknown as editor.IStandaloneCodeEditor

  it('inserts clipboard text wrapped in undo stops and focuses the editor', async () => {
    const editorInstance = createEditorStub()
    const clipboard = { readText: vi.fn().mockResolvedValue('SELECT 1;') }

    const result = await pasteClipboardIntoEditor(editorInstance, clipboard)

    expect(result).toBe('pasted')
    expect(clipboard.readText).toHaveBeenCalledTimes(1)
    expect(editorInstance.pushUndoStop).toHaveBeenCalledTimes(2)
    expect(editorInstance.executeEdits).toHaveBeenCalledWith('paste-button', [
      { range: selection, text: 'SELECT 1;', forceMoveMarkers: true },
    ])
    expect(editorInstance.focus).toHaveBeenCalledTimes(1)
  })

  it('replaces an existing non-collapsed text selection range', async () => {
    const activeSelection = {
      startLineNumber: 1,
      startColumn: 8,
      endLineNumber: 1,
      endColumn: 14,
    }
    const editorInstance = createEditorStub({
      getSelection: vi.fn(() => activeSelection),
    })
    const clipboard = { readText: vi.fn().mockResolvedValue('email') }

    const result = await pasteClipboardIntoEditor(editorInstance, clipboard)

    expect(result).toBe('pasted')
    expect(editorInstance.executeEdits).toHaveBeenCalledWith('paste-button', [
      { range: activeSelection, text: 'email', forceMoveMarkers: true },
    ])
  })

  it('returns permission-denied when clipboard read rejects with NotAllowedError or SecurityError', async () => {
    const editorInstance = createEditorStub()
    const notAllowed = Object.assign(new Error('Permission denied'), { name: 'NotAllowedError' })
    const clipboard = { readText: vi.fn().mockRejectedValue(notAllowed) }

    expect(await pasteClipboardIntoEditor(editorInstance, clipboard)).toBe('permission-denied')
    expect(editorInstance.executeEdits).not.toHaveBeenCalled()
    expect(editorInstance.focus).toHaveBeenCalledTimes(1)

    const securityErr = Object.assign(new Error('Blocked'), { name: 'SecurityError' })
    expect(
      await pasteClipboardIntoEditor(editorInstance, {
        readText: vi.fn().mockRejectedValue(securityErr),
      })
    ).toBe('permission-denied')
  })

  it('returns failed when clipboard read rejects with a non-permission error', async () => {
    const editorInstance = createEditorStub()
    const clipboard = { readText: vi.fn().mockRejectedValue(new Error('Unknown failure')) }

    expect(await pasteClipboardIntoEditor(editorInstance, clipboard)).toBe('failed')
    expect(editorInstance.executeEdits).not.toHaveBeenCalled()
    expect(editorInstance.focus).toHaveBeenCalledTimes(1)
  })

  it('returns empty when clipboard holds an empty string', async () => {
    const editorInstance = createEditorStub()
    const clipboard = { readText: vi.fn().mockResolvedValue('') }

    expect(await pasteClipboardIntoEditor(editorInstance, clipboard)).toBe('empty')
    expect(editorInstance.executeEdits).not.toHaveBeenCalled()
    expect(editorInstance.focus).toHaveBeenCalledTimes(1)
  })

  it('returns failed when Clipboard API is unsupported', async () => {
    const editorInstance = createEditorStub()

    expect(await pasteClipboardIntoEditor(editorInstance, undefined)).toBe('failed')
    expect(await pasteClipboardIntoEditor(editorInstance, {})).toBe('failed')
    expect(editorInstance.focus).toHaveBeenCalledTimes(2)
  })

  it('returns unavailable without reading clipboard when editor is null or inactive', async () => {
    const clipboard = { readText: vi.fn().mockResolvedValue('SELECT 1;') }

    expect(await pasteClipboardIntoEditor(null, clipboard)).toBe('unavailable')
    expect(
      await pasteClipboardIntoEditor(createEditorStub(), clipboard, {
        isEditorActive: () => false,
      })
    ).toBe('unavailable')
    expect(clipboard.readText).not.toHaveBeenCalled()
  })

  it('returns read-only without reading clipboard when editor is read-only', async () => {
    const editorInstance = createEditorStub()
    const clipboard = { readText: vi.fn().mockResolvedValue('SELECT 1;') }

    const result = await pasteClipboardIntoEditor(editorInstance, clipboard, {
      isReadOnly: () => true,
    })

    expect(result).toBe('read-only')
    expect(clipboard.readText).not.toHaveBeenCalled()
    expect(editorInstance.executeEdits).not.toHaveBeenCalled()
  })

  it('aborts insertion if editor becomes read-only or inactive while clipboard read is pending', async () => {
    let readOnly = false
    const editorA = createEditorStub()
    const clipboardA = {
      readText: vi.fn(async () => {
        readOnly = true
        return 'SELECT 1;'
      }),
    }

    expect(
      await pasteClipboardIntoEditor(editorA, clipboardA, { isReadOnly: () => readOnly })
    ).toBe('read-only')
    expect(editorA.executeEdits).not.toHaveBeenCalled()

    let active = true
    const editorB = createEditorStub()
    const clipboardB = {
      readText: vi.fn(async () => {
        active = false
        return 'SELECT 1;'
      }),
    }

    expect(
      await pasteClipboardIntoEditor(editorB, clipboardB, { isEditorActive: () => active })
    ).toBe('unavailable')
    expect(editorB.executeEdits).not.toHaveBeenCalled()
    expect(editorB.focus).not.toHaveBeenCalled()

    // Disposed model returns unavailable without editing
    const disposedModelEditor = createEditorStub({
      getModel: vi.fn(() => ({ isDisposed: () => true })),
    })
    expect(
      await pasteClipboardIntoEditor(disposedModelEditor, {
        readText: vi.fn().mockResolvedValue('SELECT 1;'),
      })
    ).toBe('unavailable')
    expect(disposedModelEditor.executeEdits).not.toHaveBeenCalled()

    // Rejected clipboard read while editor became inactive returns unavailable without focusing
    let activeForErr = true
    const errEditor = createEditorStub()
    expect(
      await pasteClipboardIntoEditor(
        errEditor,
        {
          readText: vi.fn(async () => {
            activeForErr = false
            throw Object.assign(new Error('Denied'), { name: 'NotAllowedError' })
          }),
        },
        { isEditorActive: () => activeForErr }
      )
    ).toBe('unavailable')
    expect(errEditor.focus).not.toHaveBeenCalled()

    // Rejected clipboard read while editor became read-only returns read-only without focusing
    let becameReadOnly = false
    const readOnlyErrEditor = createEditorStub()
    expect(
      await pasteClipboardIntoEditor(
        readOnlyErrEditor,
        {
          readText: vi.fn(async () => {
            becameReadOnly = true
            throw Object.assign(new Error('Denied'), { name: 'NotAllowedError' })
          }),
        },
        { isReadOnly: () => becameReadOnly }
      )
    ).toBe('read-only')
    expect(readOnlyErrEditor.focus).not.toHaveBeenCalled()
  })

  it('returns failed when selection is missing, executeEdits returns false, or executeEdits throws', async () => {
    const noSelectionEditor = createEditorStub({ getSelection: vi.fn(() => null) })
    expect(
      await pasteClipboardIntoEditor(noSelectionEditor, {
        readText: vi.fn().mockResolvedValue('SELECT 1;'),
      })
    ).toBe('failed')

    const falseEditEditor = createEditorStub({ executeEdits: vi.fn(() => false) })
    expect(
      await pasteClipboardIntoEditor(falseEditEditor, {
        readText: vi.fn().mockResolvedValue('SELECT 1;'),
      })
    ).toBe('failed')

    const throwingEditor = createEditorStub({
      executeEdits: vi.fn(() => {
        throw new Error('Model disposed')
      }),
    })
    expect(
      await pasteClipboardIntoEditor(throwingEditor, {
        readText: vi.fn().mockResolvedValue('SELECT 1;'),
      })
    ).toBe('failed')

    const throwingFocusEditor = createEditorStub({
      focus: vi.fn(() => {
        throw new Error('Disposed')
      }),
    })
    expect(await pasteClipboardIntoEditor(throwingFocusEditor, undefined)).toBe('failed')
    expect(
      await pasteClipboardIntoEditor(throwingFocusEditor, {
        readText: vi.fn().mockResolvedValue(''),
      })
    ).toBe('empty')
  })
})
