import { act, renderHook } from '@testing-library/react'
import { toast } from 'sonner'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import { parseSpreadsheet, parseSpreadsheetText } from './SpreadsheetImport.utils'
import { useSpreadsheetImport } from './useSpreadsheetImport'

vi.mock('sonner', () => ({ toast: { error: vi.fn() } }))

vi.mock('./SpreadsheetImport.utils', () => ({
  parseSpreadsheet: vi.fn(),
  parseSpreadsheetText: vi.fn(),
}))

vi.mock('@/state/table-editor', () => ({
  useTableEditorStateSnapshot: () => ({ sidePanel: undefined }),
}))

const fileResult = (value: string): Awaited<ReturnType<typeof parseSpreadsheet>> => ({
  headers: ['name'],
  emptyStringAsNullHeaders: ['name'],
  rowCount: 1,
  previewRows: [{ name: value }],
  columnTypeMap: { name: 'text' },
  errors: [],
})

const textResult = (value: string): Awaited<ReturnType<typeof parseSpreadsheetText>> => ({
  headers: ['name'],
  emptyStringAsNullHeaders: ['name'],
  rows: [{ name: value }],
  previewRows: [{ name: value }],
  columnTypeMap: { name: 'text' },
  errors: [],
})

const deferred = <T,>() => {
  let resolve!: (value: T) => void
  const promise = new Promise<T>((done) => {
    resolve = done
  })
  return { promise, resolve }
}

const csvFile = (name: string) => new File(['name\n' + name], name + '.csv', { type: 'text/csv' })

describe('useSpreadsheetImport', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.resetAllMocks()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  test('finishes reading a file in the background without switching away from pasted text', async () => {
    const pendingFile = deferred<Awaited<ReturnType<typeof parseSpreadsheet>>>()
    vi.mocked(parseSpreadsheet).mockReturnValueOnce(pendingFile.promise)
    vi.mocked(parseSpreadsheetText).mockResolvedValueOnce(textResult('pasted'))
    const { result } = renderHook(() => useSpreadsheetImport({ debounceDuration: 250 }))

    act(() => {
      void result.current.handleUploadFile(csvFile('uploaded'))
    })
    act(() => result.current.handleSwitchTab())
    expect(result.current.state._tag).toBe('no_pasted_text')

    await act(async () => {
      void result.current.handleInputText('name\npasted')
      await vi.advanceTimersByTimeAsync(250)
    })
    expect(result.current.state).toMatchObject({
      _tag: 'text_parsed',
      data: { rows: [{ name: 'pasted' }] },
    })

    await act(async () => {
      pendingFile.resolve(fileResult('uploaded'))
      await pendingFile.promise
    })
    expect(result.current.state).toMatchObject({
      _tag: 'text_parsed',
      data: { rows: [{ name: 'pasted' }] },
    })

    act(() => result.current.handleSwitchTab())
    expect(result.current.state).toMatchObject({
      _tag: 'file_parsed',
      data: { rows: [{ name: 'uploaded' }] },
    })
  })

  test('keeps the active tab unchanged when an inactive file finishes reading', async () => {
    const pendingFile = deferred<Awaited<ReturnType<typeof parseSpreadsheet>>>()
    vi.mocked(parseSpreadsheet).mockReturnValueOnce(pendingFile.promise)
    const { result } = renderHook(() => useSpreadsheetImport({}))

    act(() => {
      void result.current.handleUploadFile(csvFile('uploaded'))
    })
    act(() => result.current.handleSwitchTab())
    await act(async () => {
      pendingFile.resolve(fileResult('uploaded'))
      await pendingFile.promise
    })
    expect(result.current.state._tag).toBe('no_pasted_text')

    act(() => result.current.handleSwitchTab())
    expect(result.current.state).toMatchObject({
      _tag: 'file_parsed',
      data: { rows: [{ name: 'uploaded' }] },
    })
  })

  test('ignores progress and completion from a replaced file', async () => {
    const first = deferred<Awaited<ReturnType<typeof parseSpreadsheet>>>()
    const second = deferred<Awaited<ReturnType<typeof parseSpreadsheet>>>()
    vi.mocked(parseSpreadsheet)
      .mockReturnValueOnce(first.promise)
      .mockReturnValueOnce(second.promise)
    const { result } = renderHook(() => useSpreadsheetImport({}))
    const replacement = csvFile('second')

    act(() => {
      void result.current.handleUploadFile(csvFile('first'))
    })
    const oldProgress = vi.mocked(parseSpreadsheet).mock.calls[0][1]
    act(() => {
      void result.current.handleUploadFile(replacement)
    })
    await act(async () => {
      oldProgress(90)
      first.resolve(fileResult('first'))
      await first.promise
    })
    expect(result.current.state).toMatchObject({
      _tag: 'parsing_file',
      file: replacement,
      progress: 0,
    })

    await act(async () => {
      second.resolve(fileResult('second'))
      await second.promise
    })
    expect(result.current.state).toMatchObject({
      _tag: 'file_parsed',
      data: { rows: [{ name: 'second' }] },
    })
  })

  test('ignores an outdated text parse during the debounce delay for newer text', async () => {
    const first = deferred<Awaited<ReturnType<typeof parseSpreadsheetText>>>()
    vi.mocked(parseSpreadsheetText)
      .mockReturnValueOnce(first.promise)
      .mockResolvedValueOnce(textResult('second'))
    const { result } = renderHook(() => useSpreadsheetImport({ debounceDuration: 250 }))

    act(() => result.current.handleSwitchTab())
    await act(async () => {
      void result.current.handleInputText('name\nfirst')
      await vi.advanceTimersByTimeAsync(250)
    })
    act(() => {
      void result.current.handleInputText('name\nsecond')
    })
    await act(async () => {
      first.resolve(textResult('first'))
      await first.promise
    })
    expect(result.current.state).toMatchObject({
      _tag: 'parsing_text',
      text: 'name\nsecond',
    })

    await act(async () => {
      await vi.advanceTimersByTimeAsync(250)
    })
    expect(result.current.state).toMatchObject({
      _tag: 'text_parsed',
      data: { rows: [{ name: 'second' }] },
    })
  })

  test('clearing pasted text cancels a pending debounce without clearing a file', async () => {
    vi.mocked(parseSpreadsheet).mockResolvedValueOnce(fileResult('uploaded'))
    const markDirty = vi.fn()
    const { result } = renderHook(() => useSpreadsheetImport({ debounceDuration: 250, markDirty }))

    await act(async () => {
      await result.current.handleUploadFile(csvFile('uploaded'))
    })
    act(() => result.current.handleSwitchTab())
    act(() => {
      void result.current.handleInputText('name\npasted')
    })
    await act(async () => {
      await result.current.handleInputText('')
      await vi.advanceTimersByTimeAsync(250)
    })
    expect(result.current.state._tag).toBe('no_pasted_text')
    expect(parseSpreadsheetText).not.toHaveBeenCalled()
    expect(markDirty).toHaveBeenLastCalledWith(true)

    act(() => result.current.handleSwitchTab())
    expect(result.current.state).toMatchObject({
      _tag: 'file_parsed',
      data: { rows: [{ name: 'uploaded' }] },
    })
  })

  test('identifies file errors when pasted text is active', async () => {
    const pendingFile = deferred<Awaited<ReturnType<typeof parseSpreadsheet>>>()
    vi.mocked(parseSpreadsheet).mockReturnValueOnce(pendingFile.promise)
    vi.mocked(parseSpreadsheetText).mockResolvedValueOnce(textResult('pasted'))
    const { result } = renderHook(() => useSpreadsheetImport({ debounceDuration: 250 }))

    act(() => {
      void result.current.handleUploadFile(csvFile('uploaded'))
    })
    act(() => result.current.handleSwitchTab())
    await act(async () => {
      void result.current.handleInputText('name\npasted')
      await vi.advanceTimersByTimeAsync(250)
    })
    await act(async () => {
      pendingFile.resolve({
        ...fileResult('uploaded'),
        errors: [
          {
            type: 'FieldMismatch',
            code: 'TooFewFields',
            message: 'Too few fields',
            row: 0,
            data: { name: 'uploaded' },
          },
        ],
      })
      await pendingFile.promise
    })

    expect(result.current.state._tag).toBe('text_parsed')
    expect(toast.error).toHaveBeenCalledWith(expect.stringContaining('Upload CSV'))
    expect(toast.error).toHaveBeenCalledTimes(1)
    act(() => result.current.handleSwitchTab())
    expect(result.current.state).toMatchObject({
      _tag: 'file_parsed',
      errors: [{ code: 'TooFewFields' }],
    })
  })

  test('identifies pasted text errors when the file tab is active', async () => {
    const pendingText = deferred<Awaited<ReturnType<typeof parseSpreadsheetText>>>()
    vi.mocked(parseSpreadsheetText).mockReturnValueOnce(pendingText.promise)
    vi.mocked(parseSpreadsheet).mockResolvedValueOnce(fileResult('uploaded'))
    const { result } = renderHook(() => useSpreadsheetImport({ debounceDuration: 250 }))

    act(() => result.current.handleSwitchTab())
    await act(async () => {
      void result.current.handleInputText('name\npasted')
      await vi.advanceTimersByTimeAsync(250)
    })
    act(() => result.current.handleSwitchTab())
    await act(async () => {
      await result.current.handleUploadFile(csvFile('uploaded'))
    })
    await act(async () => {
      pendingText.resolve({
        ...textResult('pasted'),
        errors: [
          {
            type: 'FieldMismatch',
            code: 'TooFewFields',
            message: 'Too few fields',
            row: 0,
            data: { name: 'pasted' },
          },
        ],
      })
      await pendingText.promise
    })

    expect(result.current.state._tag).toBe('file_parsed')
    expect(toast.error).toHaveBeenCalledWith(expect.stringContaining('Paste text'))
    expect(toast.error).toHaveBeenCalledTimes(1)
    act(() => result.current.handleSwitchTab())
    expect(result.current.state).toMatchObject({
      _tag: 'text_parsed',
      errors: [{ code: 'TooFewFields' }],
    })
  })
})
