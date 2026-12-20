import { untrustedSql } from '@supabase/pg-meta'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { hasUnsavedChanges, wasNeverPersisted } from './sql-editor-lifecycle'
import { createSaveMechanism, type SaveMechanismStore } from './sql-editor-save'
import { sqlEditorState } from './sql-editor-state'
import type { StateSnippet } from './types'
import type { UpsertContentPayload } from '@/data/content/content-upsert-mutation'
import type { SnippetFolder } from '@/data/content/sql-folders-query'
import { classifyResponseError } from '@/data/error-classification'
import type { SqlSnippets } from '@/types'

function createDeferred<T = void>() {
  let resolve!: (value: T | PromiseLike<T>) => void
  let reject!: (reason?: unknown) => void
  const promise = new Promise<T>((res, rej) => {
    resolve = res
    reject = rej
  })
  return { promise, resolve, reject }
}

async function flushMicrotasks(turns = 6) {
  for (let i = 0; i < turns; i += 1) {
    await Promise.resolve()
  }
}

function getSubmittedSql(callArg: { payload: UpsertContentPayload }): string | undefined {
  return 'unchecked_sql' in callArg.payload.content
    ? callArg.payload.content.unchecked_sql
    : undefined
}

function makeStateSnippet(
  overrides: Omit<Partial<StateSnippet['snippet']>, 'type' | 'content'> & {
    content?: SqlSnippets.Content
  } = {}
): StateSnippet {
  return {
    projectRef: 'ref',
    splitSizes: [50, 50],
    snippet: {
      id: 'snippet-1',
      type: 'sql',
      name: 'Query',
      description: '',
      visibility: 'user',
      project_id: 1,
      owner_id: 1,
      folder_id: null,
      favorite: false,
      inserted_at: '2024-01-01T00:00:00.000Z',
      updated_at: '2024-01-01T00:00:00.000Z',
      status: 'new',
      content: {
        content_id: 'snippet-1',
        schema_version: '1',
        unchecked_sql: untrustedSql('select 1'),
      },
      ...overrides,
    },
  }
}

function makeFolder(id: string, name: string): SnippetFolder {
  return { id, name, owner_id: 1, project_id: 1, parent_id: null }
}

function setup(initial?: Partial<SaveMechanismStore>) {
  const state: SaveMechanismStore = {
    snippets: {},
    folders: {},
    removeFolder: vi.fn((id: string) => {
      delete state.folders[id]
    }),
    ...initial,
  }
  const upsertContent = vi.fn(
    async (_vars: { projectRef: string; payload: UpsertContentPayload }): Promise<unknown> => null
  )
  const createSQLSnippetFolder = vi.fn(async () => makeFolder('real-id', 'Folder'))
  const updateSQLSnippetFolder = vi.fn(async () => null)
  const invalidate = vi.fn(async () => {})
  const notify = { success: vi.fn(), error: vi.fn() }

  const mechanism = createSaveMechanism({
    state,
    upsertContent,
    createSQLSnippetFolder,
    updateSQLSnippetFolder,
    invalidate,
    notify,
    debounceMs: 1000,
  })

  return {
    state,
    upsertContent,
    createSQLSnippetFolder,
    updateSQLSnippetFolder,
    invalidate,
    notify,
    mechanism,
  }
}

describe('save mechanism — saveSnippet', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it('debounces and persists a loaded snippet, transitioning new → saving → saved', async () => {
    const t = setup({ snippets: { 'snippet-1': makeStateSnippet() } })

    t.mechanism.saveSnippet({ id: 'snippet-1', projectRef: 'ref', shouldInvalidate: false })
    expect(t.upsertContent).not.toHaveBeenCalled() // debounced, not yet fired

    await vi.runAllTimersAsync()

    expect(t.upsertContent).toHaveBeenCalledTimes(1)
    expect(t.upsertContent).toHaveBeenCalledWith({
      projectRef: 'ref',
      payload: expect.objectContaining({ id: 'snippet-1', type: 'sql' }),
    })
    expect(t.state.snippets['snippet-1']!.snippet.status).toBe('saved')
  })

  it('ends the failure streak when a favorite save succeeds', async () => {
    const t = setup({ snippets: { 'snippet-1': makeStateSnippet() } })
    const save = async () => {
      t.mechanism.saveSnippet({ id: 'snippet-1', projectRef: 'ref', shouldInvalidate: false })
      await vi.runAllTimersAsync()
    }

    t.upsertContent.mockRejectedValueOnce(new Error('boom'))
    await save()
    await t.mechanism.saveFavorite({ id: 'snippet-1', projectRef: 'ref', previousFavorite: false })
    t.upsertContent.mockRejectedValueOnce(new Error('boom'))
    await save()

    expect(t.notify.error).toHaveBeenCalledTimes(2)
  })

  it('tells the user when a snippet is too large to save', async () => {
    const t = setup({ snippets: { 'snippet-1': makeStateSnippet() } })
    t.upsertContent.mockRejectedValueOnce(
      classifyResponseError({ message: 'Request Entity Too Large', code: 413 })
    )

    t.mechanism.saveSnippet({ id: 'snippet-1', projectRef: 'ref', shouldInvalidate: false })
    await vi.runAllTimersAsync()

    expect(t.state.snippets['snippet-1']!.snippet.status).toBe('new_save_failed')
    expect(t.notify.error).toHaveBeenCalledTimes(1)
    expect(t.notify.error).toHaveBeenCalledWith(expect.stringContaining('too large'))
  })

  it('notifies once per failure streak, and again after a successful save', async () => {
    const t = setup({ snippets: { 'snippet-1': makeStateSnippet() } })
    const save = async () => {
      t.mechanism.saveSnippet({ id: 'snippet-1', projectRef: 'ref', shouldInvalidate: false })
      await vi.runAllTimersAsync()
    }

    t.upsertContent.mockRejectedValueOnce(new Error('boom'))
    await save()
    t.upsertContent.mockRejectedValueOnce(new Error('boom'))
    await save()
    expect(t.notify.error).toHaveBeenCalledTimes(1)
    expect(t.notify.error).toHaveBeenCalledWith('Failed to save snippet: boom')

    await save() // succeeds, ending the streak
    t.upsertContent.mockRejectedValueOnce(new Error('boom'))
    await save()
    expect(t.notify.error).toHaveBeenCalledTimes(2)
  })

  it('does NOT call upsertContent for a snippet whose content is not loaded', async () => {
    const snippet = makeStateSnippet({ content: undefined })
    const t = setup({ snippets: { 'snippet-1': snippet } })

    t.mechanism.saveSnippet({ id: 'snippet-1', projectRef: 'ref', shouldInvalidate: false })
    await vi.runAllTimersAsync()

    expect(t.upsertContent).not.toHaveBeenCalled()
    // status is left untouched — nothing was persisted
    expect(t.state.snippets['snippet-1']!.snippet.status).toBe('new')
  })

  it('invalidates the lists only when shouldInvalidate is true', async () => {
    const t = setup({ snippets: { 'snippet-1': makeStateSnippet() } })

    t.mechanism.saveSnippet({ id: 'snippet-1', projectRef: 'ref', shouldInvalidate: false })
    await vi.runAllTimersAsync()
    expect(t.invalidate).not.toHaveBeenCalled()

    t.mechanism.saveSnippet({ id: 'snippet-1', projectRef: 'ref', shouldInvalidate: true })
    await vi.runAllTimersAsync()
    expect(t.invalidate).toHaveBeenCalledWith('ref')
  })

  it('transitions to save_failed when the upsert rejects', async () => {
    const t = setup({ snippets: { 'snippet-1': makeStateSnippet({ status: 'saved' }) } })
    t.upsertContent.mockRejectedValueOnce(new Error('network'))

    t.mechanism.saveSnippet({ id: 'snippet-1', projectRef: 'ref', shouldInvalidate: false })
    await vi.runAllTimersAsync()

    expect(t.state.snippets['snippet-1']!.snippet.status).toBe('save_failed')
  })

  it('keeps an undone paste dirty until the clearing write succeeds', async () => {
    const t = setup({ snippets: { 'snippet-1': makeStateSnippet({ status: 'saved' }) } })
    const pasteRequest = createDeferred<void>()
    const clearRequest = createDeferred<void>()
    t.upsertContent
      .mockImplementationOnce(() => pasteRequest.promise)
      .mockImplementationOnce(() => clearRequest.promise)
    const snippet = t.state.snippets['snippet-1']!.snippet
    snippet.content!.unchecked_sql = untrustedSql('pasted SQL')
    t.mechanism.saveSnippet({ id: 'snippet-1', projectRef: 'ref', shouldInvalidate: false })
    await vi.advanceTimersByTimeAsync(1000)
    expect(t.upsertContent).toHaveBeenCalledTimes(1)
    expect(getSubmittedSql(t.upsertContent.mock.calls[0]![0])).toBe('pasted SQL')

    snippet.content!.unchecked_sql = untrustedSql('')
    t.mechanism.saveSnippet({ id: 'snippet-1', projectRef: 'ref', shouldInvalidate: false })
    await vi.advanceTimersByTimeAsync(1000)
    expect(t.upsertContent).toHaveBeenCalledTimes(1) // queued behind paste request

    pasteRequest.resolve()
    await flushMicrotasks()
    expect(snippet.status).not.toBe('saved')
    expect(t.upsertContent).toHaveBeenCalledTimes(2)
    expect(getSubmittedSql(t.upsertContent.mock.calls[1]![0])).toBe('')

    clearRequest.resolve()
    await flushMicrotasks()
    expect(snippet.status).toBe('saved')
  })

  it('keeps the cleared snippet dirty when its newer save fails', async () => {
    const t = setup({ snippets: { 'snippet-1': makeStateSnippet({ status: 'saved' }) } })
    const pasteRequest = createDeferred<void>()
    t.upsertContent
      .mockImplementationOnce(() => pasteRequest.promise)
      .mockRejectedValueOnce(new Error('clear failed'))
    const snippet = t.state.snippets['snippet-1']!.snippet
    snippet.content!.unchecked_sql = untrustedSql('pasted SQL')
    t.mechanism.saveSnippet({ id: 'snippet-1', projectRef: 'ref', shouldInvalidate: false })
    await vi.advanceTimersByTimeAsync(1000)
    snippet.content!.unchecked_sql = untrustedSql('')
    t.mechanism.saveSnippet({ id: 'snippet-1', projectRef: 'ref', shouldInvalidate: false })
    await vi.advanceTimersByTimeAsync(1000)
    pasteRequest.resolve()
    await flushMicrotasks()
    expect(t.upsertContent).toHaveBeenCalledTimes(2)
    expect(getSubmittedSql(t.upsertContent.mock.calls[0]![0])).toBe('pasted SQL')
    expect(getSubmittedSql(t.upsertContent.mock.calls[1]![0])).toBe('')
    expect(snippet.status).toBe('save_failed')
    expect(t.notify.error).toHaveBeenCalledTimes(1)
  })

  it('debounces per snippet id — distinct snippets save independently', async () => {
    const t = setup({
      snippets: {
        'snippet-1': makeStateSnippet({ id: 'snippet-1' }),
        'snippet-2': makeStateSnippet({ id: 'snippet-2' }),
      },
    })

    t.mechanism.saveSnippet({ id: 'snippet-1', projectRef: 'ref', shouldInvalidate: false })
    t.mechanism.saveSnippet({ id: 'snippet-2', projectRef: 'ref', shouldInvalidate: false })
    await vi.runAllTimersAsync()

    expect(t.upsertContent).toHaveBeenCalledTimes(2)
  })

  it('coalesces rapid saves of the same snippet into one persist', async () => {
    const t = setup({ snippets: { 'snippet-1': makeStateSnippet() } })

    t.mechanism.saveSnippet({ id: 'snippet-1', projectRef: 'ref', shouldInvalidate: false })
    t.mechanism.saveSnippet({ id: 'snippet-1', projectRef: 'ref', shouldInvalidate: false })
    t.mechanism.saveSnippet({ id: 'snippet-1', projectRef: 'ref', shouldInvalidate: false })
    await vi.runAllTimersAsync()

    expect(t.upsertContent).toHaveBeenCalledTimes(1)
  })
})

describe('save mechanism — serialization, metadata replacement, discard, and manual save', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    for (const id of Object.keys(sqlEditorState.snippets)) {
      delete sqlEditorState.snippets[id]
    }
    sqlEditorState.needsSaving.clear()
  })
  afterEach(() => vi.useRealTimers())

  it('serializes three overlapping saves A -> B -> C in strict FIFO order without overtaking', async () => {
    const t = setup({ snippets: { 'snippet-1': makeStateSnippet({ status: 'saved' }) } })
    const snippet = t.state.snippets['snippet-1']!.snippet
    const reqA = createDeferred<void>()
    const reqB = createDeferred<void>()
    const reqC = createDeferred<void>()
    const reqD = createDeferred<void>()
    const order: string[] = []

    t.upsertContent
      .mockImplementationOnce(({ payload }) => {
        order.push(`start:${getSubmittedSql({ payload })}`)
        return reqA.promise
      })
      .mockImplementationOnce(({ payload }) => {
        order.push(`start:${getSubmittedSql({ payload })}`)
        return reqB.promise
      })
      .mockImplementationOnce(({ payload }) => {
        order.push(`start:${getSubmittedSql({ payload })}`)
        return reqC.promise
      })
      .mockImplementationOnce(({ payload }) => {
        order.push(`start:${getSubmittedSql({ payload })}`)
        return reqD.promise
      })

    snippet.content!.unchecked_sql = untrustedSql('v1')
    t.mechanism.saveSnippet({ id: 'snippet-1', projectRef: 'ref', shouldInvalidate: false })
    await vi.advanceTimersByTimeAsync(1000)

    snippet.content!.unchecked_sql = untrustedSql('v2')
    t.mechanism.saveSnippet({ id: 'snippet-1', projectRef: 'ref', shouldInvalidate: false })
    await vi.advanceTimersByTimeAsync(1000)

    snippet.content!.unchecked_sql = untrustedSql('v3')
    t.mechanism.saveSnippet({ id: 'snippet-1', projectRef: 'ref', shouldInvalidate: false })
    await vi.advanceTimersByTimeAsync(1000)

    expect(order).toEqual(['start:v1'])

    reqA.resolve()
    await flushMicrotasks()
    expect(order).toEqual(['start:v1', 'start:v2'])
    expect(snippet.status).toBe('saving')

    reqB.resolve()
    await flushMicrotasks()
    expect(order).toEqual(['start:v1', 'start:v2', 'start:v3'])
    expect(snippet.status).toBe('saving')

    reqC.resolve()
    await flushMicrotasks()
    expect(snippet.status).toBe('saved')

    // Subsequent save D runs cleanly (no stale queue tail entry).
    snippet.content!.unchecked_sql = untrustedSql('v4')
    t.mechanism.saveSnippet({ id: 'snippet-1', projectRef: 'ref', shouldInvalidate: false })
    await vi.advanceTimersByTimeAsync(1000)
    expect(order).toEqual(['start:v1', 'start:v2', 'start:v3', 'start:v4'])
    reqD.resolve()
    await flushMicrotasks()
    expect(snippet.status).toBe('saved')
  })

  it('continues draining queued saves B and C in order when A fails', async () => {
    const t = setup({ snippets: { 'snippet-1': makeStateSnippet({ status: 'saved' }) } })
    const snippet = t.state.snippets['snippet-1']!.snippet
    const reqA = createDeferred<void>()
    const reqB = createDeferred<void>()
    const reqC = createDeferred<void>()

    t.upsertContent
      .mockImplementationOnce(() => reqA.promise)
      .mockImplementationOnce(() => reqB.promise)
      .mockImplementationOnce(() => reqC.promise)

    snippet.content!.unchecked_sql = untrustedSql('v1')
    t.mechanism.saveSnippet({ id: 'snippet-1', projectRef: 'ref', shouldInvalidate: false })
    await vi.advanceTimersByTimeAsync(1000)

    snippet.content!.unchecked_sql = untrustedSql('v2')
    t.mechanism.saveSnippet({ id: 'snippet-1', projectRef: 'ref', shouldInvalidate: false })
    await vi.advanceTimersByTimeAsync(1000)

    snippet.content!.unchecked_sql = untrustedSql('v3')
    t.mechanism.saveSnippet({ id: 'snippet-1', projectRef: 'ref', shouldInvalidate: false })
    await vi.advanceTimersByTimeAsync(1000)

    reqA.reject(new Error('network A'))
    await flushMicrotasks()
    expect(t.notify.error).toHaveBeenCalledTimes(1)
    expect(t.upsertContent).toHaveBeenCalledTimes(2)
    expect(getSubmittedSql(t.upsertContent.mock.calls[1]![0])).toBe('v2')

    reqB.resolve()
    await flushMicrotasks()
    expect(t.upsertContent).toHaveBeenCalledTimes(3)
    expect(getSubmittedSql(t.upsertContent.mock.calls[2]![0])).toBe('v3')

    reqC.resolve()
    await flushMicrotasks()
    expect(snippet.status).toBe('saved')
  })

  it('saves distinct snippet ids independently even while another snippet save is pending', async () => {
    const t = setup({
      snippets: {
        'snippet-1': makeStateSnippet({ id: 'snippet-1', status: 'saved' }),
        'snippet-2': makeStateSnippet({ id: 'snippet-2', status: 'saved' }),
      },
    })
    const req1 = createDeferred<void>()
    t.upsertContent.mockImplementationOnce(() => req1.promise).mockResolvedValueOnce(null)

    t.mechanism.saveSnippet({ id: 'snippet-1', projectRef: 'ref', shouldInvalidate: false })
    await vi.advanceTimersByTimeAsync(1000)
    expect(t.state.snippets['snippet-1']!.snippet.status).toBe('saving')

    t.mechanism.saveSnippet({ id: 'snippet-2', projectRef: 'ref', shouldInvalidate: false })
    await vi.advanceTimersByTimeAsync(1000)
    await flushMicrotasks()

    expect(t.upsertContent).toHaveBeenCalledTimes(2)
    expect(t.state.snippets['snippet-2']!.snippet.status).toBe('saved')
    expect(t.state.snippets['snippet-1']!.snippet.status).toBe('saving')

    req1.resolve()
    await flushMicrotasks()
    expect(t.state.snippets['snippet-1']!.snippet.status).toBe('saved')
  })

  it('persists a queued SQL save after share replaces the snippet object', async () => {
    const t = setup({ snippets: { 'snippet-1': makeStateSnippet({ status: 'saved' }) } })
    const reqA = createDeferred<void>()
    const reqB = createDeferred<void>()
    t.upsertContent
      .mockImplementationOnce(() => reqA.promise)
      .mockImplementationOnce(() => reqB.promise)

    t.state.snippets['snippet-1']!.snippet.content!.unchecked_sql = untrustedSql('initial SQL')
    t.mechanism.saveSnippet({ id: 'snippet-1', projectRef: 'ref', shouldInvalidate: false })
    await vi.advanceTimersByTimeAsync(1000)

    t.state.snippets['snippet-1']!.snippet.content!.unchecked_sql = untrustedSql('edited SQL')
    t.mechanism.saveSnippet({ id: 'snippet-1', projectRef: 'ref', shouldInvalidate: false })
    await vi.advanceTimersByTimeAsync(1000)

    // Share replaces the snippet object via skipSave update while preserving loaded SQL.
    t.state.snippets['snippet-1']!.snippet = {
      ...t.state.snippets['snippet-1']!.snippet,
      visibility: 'project',
      folder_id: null,
    }

    reqA.resolve()
    await flushMicrotasks()

    expect(t.upsertContent).toHaveBeenCalledTimes(2)
    expect(t.upsertContent.mock.calls[1]![0].payload).toMatchObject({
      visibility: 'project',
      folder_id: undefined,
      content: { unchecked_sql: 'edited SQL' },
    })

    reqB.resolve()
    await flushMicrotasks()
    expect(t.state.snippets['snippet-1']!.snippet.status).toBe('saved')
  })

  it('persists a queued SQL save after unshare replaces the snippet object', async () => {
    const t = setup({
      snippets: {
        'snippet-1': makeStateSnippet({ status: 'saved', visibility: 'project', folder_id: null }),
      },
    })
    const reqA = createDeferred<void>()
    const reqB = createDeferred<void>()
    t.upsertContent
      .mockImplementationOnce(() => reqA.promise)
      .mockImplementationOnce(() => reqB.promise)

    t.state.snippets['snippet-1']!.snippet.content!.unchecked_sql = untrustedSql('shared SQL')
    t.mechanism.saveSnippet({ id: 'snippet-1', projectRef: 'ref', shouldInvalidate: false })
    await vi.advanceTimersByTimeAsync(1000)

    t.state.snippets['snippet-1']!.snippet.content!.unchecked_sql = untrustedSql('edited SQL')
    t.mechanism.saveSnippet({ id: 'snippet-1', projectRef: 'ref', shouldInvalidate: false })
    await vi.advanceTimersByTimeAsync(1000)

    // Unshare replaces the snippet object via skipSave update.
    t.state.snippets['snippet-1']!.snippet = {
      ...t.state.snippets['snippet-1']!.snippet,
      visibility: 'user',
      folder_id: null,
    }

    reqA.resolve()
    await flushMicrotasks()

    expect(t.upsertContent).toHaveBeenCalledTimes(2)
    expect(t.upsertContent.mock.calls[1]![0].payload).toMatchObject({
      visibility: 'user',
      folder_id: undefined,
      content: { unchecked_sql: 'edited SQL' },
    })

    reqB.resolve()
    await flushMicrotasks()
    expect(t.state.snippets['snippet-1']!.snippet.status).toBe('saved')
  })

  it('persists a queued favorite save even when a move replaces the snippet with stale favorite', async () => {
    const t = setup({
      snippets: { 'snippet-1': makeStateSnippet({ status: 'saved', favorite: false }) },
    })
    const reqA = createDeferred<void>()
    const reqFav = createDeferred<void>()
    t.upsertContent
      .mockImplementationOnce(() => reqA.promise)
      .mockImplementationOnce(() => reqFav.promise)

    t.mechanism.saveSnippet({ id: 'snippet-1', projectRef: 'ref', shouldInvalidate: false })
    await vi.advanceTimersByTimeAsync(1000)

    t.state.snippets['snippet-1']!.snippet.favorite = true
    const favPromise = t.mechanism.saveFavorite({
      id: 'snippet-1',
      projectRef: 'ref',
      previousFavorite: false,
    })

    // Move replaces the snippet object with a new folder_id and a stale favorite value.
    t.state.snippets['snippet-1']!.snippet = {
      ...t.state.snippets['snippet-1']!.snippet,
      folder_id: 'folder-2',
      favorite: false,
    }

    reqA.resolve()
    await flushMicrotasks()

    expect(t.upsertContent).toHaveBeenCalledTimes(2)
    expect(t.upsertContent.mock.calls[1]![0].payload).toMatchObject({
      folder_id: 'folder-2',
      favorite: true,
    })

    reqFav.resolve()
    await favPromise
    expect(t.state.snippets['snippet-1']!.snippet.favorite).toBe(true)
    expect(t.state.snippets['snippet-1']!.snippet.status).toBe('saved')
    expect(t.invalidate).toHaveBeenCalledWith('ref')
  })

  it('rolls back favorite on the replaced snippet object if a queued favorite save fails after move', async () => {
    const t = setup({
      snippets: { 'snippet-1': makeStateSnippet({ status: 'saved', favorite: false }) },
    })
    const reqA = createDeferred<void>()
    t.upsertContent
      .mockImplementationOnce(() => reqA.promise)
      .mockRejectedValueOnce(new Error('fav failed'))

    t.mechanism.saveSnippet({ id: 'snippet-1', projectRef: 'ref', shouldInvalidate: false })
    await vi.advanceTimersByTimeAsync(1000)

    t.state.snippets['snippet-1']!.snippet.favorite = true
    const favPromise = t.mechanism.saveFavorite({
      id: 'snippet-1',
      projectRef: 'ref',
      previousFavorite: false,
    })

    // Move replaces snippet object while preserving favorite: true.
    t.state.snippets['snippet-1']!.snippet = {
      ...t.state.snippets['snippet-1']!.snippet,
      folder_id: 'folder-2',
      favorite: true,
    }

    reqA.resolve()
    await favPromise

    expect(t.state.snippets['snippet-1']!.snippet.favorite).toBe(false)
    expect(t.state.snippets['snippet-1']!.snippet.status).toBe('save_failed')
    expect(t.notify.error).toHaveBeenCalledWith('Failed to update favorite: fav failed')
    expect(t.invalidate).not.toHaveBeenCalled()
  })

  it('skips a queued save when content is unloaded while waiting (never sends SQL-less payload)', async () => {
    const t = setup({ snippets: { 'snippet-1': makeStateSnippet({ status: 'saved' }) } })
    const reqA = createDeferred<void>()
    t.upsertContent.mockImplementationOnce(() => reqA.promise)

    t.mechanism.saveSnippet({ id: 'snippet-1', projectRef: 'ref', shouldInvalidate: false })
    await vi.advanceTimersByTimeAsync(1000)

    t.state.snippets['snippet-1']!.snippet.content!.unchecked_sql = untrustedSql('unsaved edit')
    t.mechanism.saveSnippet({ id: 'snippet-1', projectRef: 'ref', shouldInvalidate: false })
    await vi.advanceTimersByTimeAsync(1000)

    // Discard unloads content on the same snippet object.
    t.state.snippets['snippet-1']!.snippet.content = undefined
    t.state.snippets['snippet-1']!.snippet.status = 'saved'

    reqA.resolve()
    await flushMicrotasks()

    expect(t.upsertContent).toHaveBeenCalledTimes(1)
    expect(t.state.snippets['snippet-1']!.snippet.content).toBeUndefined()
    expect(t.state.snippets['snippet-1']!.snippet.status).toBe('saved')
  })

  it('does not resurrect discarded edits or overwrite reopened content after cancelPendingSave', async () => {
    const t = setup({ snippets: { 'snippet-1': makeStateSnippet({ status: 'saved' }) } })
    const reqA = createDeferred<void>()
    t.upsertContent.mockImplementationOnce(() => reqA.promise)

    t.state.snippets['snippet-1']!.snippet.content!.unchecked_sql = untrustedSql('stale in-flight')
    t.mechanism.saveSnippet({ id: 'snippet-1', projectRef: 'ref', shouldInvalidate: false })
    await vi.advanceTimersByTimeAsync(1000)

    t.state.snippets['snippet-1']!.snippet.content!.unchecked_sql = untrustedSql('discarded edit')
    t.mechanism.saveSnippet({ id: 'snippet-1', projectRef: 'ref', shouldInvalidate: false })
    await vi.advanceTimersByTimeAsync(1000)

    // User discards tab and immediately reopens the clean server copy before reqA settles.
    t.mechanism.cancelPendingSave('snippet-1')
    t.state.snippets['snippet-1']!.snippet.content = {
      content_id: 'snippet-1',
      schema_version: '1',
      unchecked_sql: untrustedSql('server copy'),
    }
    t.state.snippets['snippet-1']!.snippet.status = 'saved'

    reqA.resolve()
    await flushMicrotasks()

    expect(t.upsertContent).toHaveBeenCalledTimes(1)
    expect(t.state.snippets['snippet-1']!.snippet.content?.unchecked_sql).toBe('server copy')
    expect(t.state.snippets['snippet-1']!.snippet.status).toBe('saved')
  })

  it('does not mark a discarded new snippet as saved when an already-issued save resolves', async () => {
    const t = setup({ snippets: { 'snippet-1': makeStateSnippet({ status: 'new' }) } })
    const reqA = createDeferred<void>()
    t.upsertContent.mockImplementationOnce(() => reqA.promise)

    t.mechanism.saveSnippet({ id: 'snippet-1', projectRef: 'ref', shouldInvalidate: false })
    await vi.advanceTimersByTimeAsync(1000)
    expect(t.state.snippets['snippet-1']!.snippet.status).toBe('new_saving')

    t.mechanism.cancelPendingSave('snippet-1')
    t.state.snippets['snippet-1']!.snippet.content = undefined
    t.state.snippets['snippet-1']!.snippet.status = 'new'

    reqA.resolve()
    await flushMicrotasks()

    expect(t.state.snippets['snippet-1']!.snippet.status).toBe('new')
    expect(t.state.snippets['snippet-1']!.snippet.content).toBeUndefined()
  })

  it('saves loaded empty SQL and skips unloaded content', async () => {
    const t = setup({
      snippets: {
        empty: makeStateSnippet({
          id: 'empty',
          status: 'saved',
          content: {
            content_id: 'empty',
            schema_version: '1',
            unchecked_sql: untrustedSql(''),
          },
        }),
        unloaded: makeStateSnippet({
          id: 'unloaded',
          status: 'new',
          content: undefined,
        }),
      },
    })

    t.mechanism.saveSnippet({ id: 'empty', projectRef: 'ref', shouldInvalidate: false })
    t.mechanism.saveSnippet({ id: 'unloaded', projectRef: 'ref', shouldInvalidate: false })
    await vi.runAllTimersAsync()

    expect(t.upsertContent).toHaveBeenCalledTimes(1)
    expect(t.upsertContent.mock.calls[0]![0].payload.id).toBe('empty')
    expect(getSubmittedSql(t.upsertContent.mock.calls[0]![0])).toBe('')
    expect(t.state.snippets['empty']!.snippet.status).toBe('saved')
    expect(t.state.snippets['unloaded']!.snippet.status).toBe('new')
  })

  it('captures manual save content before waiting in queue so later edits stay local and dirty', async () => {
    const t = setup({ snippets: { 'snippet-1': makeStateSnippet({ status: 'saved' }) } })
    const snippet = t.state.snippets['snippet-1']!.snippet
    const reqA = createDeferred<void>()
    const reqB = createDeferred<void>()
    t.upsertContent
      .mockImplementationOnce(() => reqA.promise)
      .mockImplementationOnce(() => reqB.promise)

    snippet.content!.unchecked_sql = untrustedSql('v1')
    t.mechanism.saveSnippet({ id: 'snippet-1', projectRef: 'ref', shouldInvalidate: false })
    await vi.advanceTimersByTimeAsync(1000)

    // User edits to v2 and clicks Save (Save B queued behind Save A).
    snippet.content!.unchecked_sql = untrustedSql('v2')
    t.mechanism.saveSnippet({ id: 'snippet-1', projectRef: 'ref', shouldInvalidate: false })
    await vi.advanceTimersByTimeAsync(1000)

    // User edits to v3 WITHOUT clicking Save again.
    snippet.content!.unchecked_sql = untrustedSql('v3')

    reqA.resolve()
    await flushMicrotasks()

    expect(t.upsertContent).toHaveBeenCalledTimes(2)
    expect(getSubmittedSql(t.upsertContent.mock.calls[1]![0])).toBe('v2')

    reqB.resolve()
    await flushMicrotasks()

    expect(snippet.content!.unchecked_sql).toBe('v3')
    expect(snippet.status).toBe('unsaved')
  })

  it('captures manual save content before debounce fires so later edits stay local and dirty', async () => {
    const t = setup({ snippets: { 'snippet-1': makeStateSnippet({ status: 'saved' }) } })
    const snippet = t.state.snippets['snippet-1']!.snippet
    const req = createDeferred<void>()
    t.upsertContent.mockImplementationOnce(() => req.promise)

    snippet.content!.unchecked_sql = untrustedSql('v2')
    t.mechanism.saveSnippet({ id: 'snippet-1', projectRef: 'ref', shouldInvalidate: false })

    // User types v3 during debounce window without triggering another save.
    snippet.content!.unchecked_sql = untrustedSql('v3')
    await vi.advanceTimersByTimeAsync(1000)

    expect(t.upsertContent).toHaveBeenCalledTimes(1)
    expect(getSubmittedSql(t.upsertContent.mock.calls[0]![0])).toBe('v2')

    req.resolve()
    await flushMicrotasks()

    expect(snippet.content!.unchecked_sql).toBe('v3')
    expect(snippet.status).toBe('unsaved')
  })

  it('transitions a new snippet to unsaved (not new) when first save succeeds with newer local edits, enabling discard and reopen', async () => {
    const savedSnippet = makeStateSnippet({
      id: 'snippet-new',
      status: 'new',
      content: {
        content_id: 'snippet-new',
        schema_version: '1',
        unchecked_sql: untrustedSql('v1'),
      },
    })
    sqlEditorState.addSnippet({ projectRef: 'ref', snippet: savedSnippet.snippet })
    const reqA = createDeferred<void>()
    const upsertContent = vi.fn(() => reqA.promise)
    const mechanism = createSaveMechanism({
      state: sqlEditorState,
      upsertContent,
      createSQLSnippetFolder: vi.fn(),
      updateSQLSnippetFolder: vi.fn(),
      invalidate: vi.fn(async () => {}),
      notify: { success: vi.fn(), error: vi.fn() },
      debounceMs: 1000,
    })

    mechanism.saveSnippet({ id: 'snippet-new', projectRef: 'ref', shouldInvalidate: false })
    await vi.advanceTimersByTimeAsync(1000)
    expect(sqlEditorState.snippets['snippet-new'].snippet.status).toBe('new_saving')

    // User edits while first save is in flight.
    sqlEditorState.setSql({ id: 'snippet-new', sql: 'v2' })

    reqA.resolve()
    await flushMicrotasks()

    const afterFirstSave = sqlEditorState.snippets['snippet-new'].snippet
    expect(afterFirstSave.status).toBe('unsaved')
    expect(wasNeverPersisted(afterFirstSave.status)).toBe(false)
    expect(hasUnsavedChanges(afterFirstSave.status)).toBe(true)

    // User confirms discard -> status becomes 'saved' and content is unloaded.
    mechanism.cancelPendingSave('snippet-new')
    sqlEditorState.clearSnippetContent('snippet-new')
    expect(sqlEditorState.snippets['snippet-new'].snippet.status).toBe('saved')
    expect(sqlEditorState.snippets['snippet-new'].snippet.content).toBeUndefined()
    expect(wasNeverPersisted(sqlEditorState.snippets['snippet-new'].snippet.status)).toBe(false)

    // Reopening fetches persisted copy v1 and subsequent edits apply cleanly.
    if (afterFirstSave.type !== 'sql') throw new Error('expected sql snippet')
    sqlEditorState.setSnippet('ref', {
      ...afterFirstSave,
      status: 'saved',
      content: {
        content_id: 'snippet-new',
        schema_version: '1',
        unchecked_sql: untrustedSql('v1'),
      },
    })
    sqlEditorState.setSql({ id: 'snippet-new', sql: 'v1 edited' })
    expect(sqlEditorState.snippets['snippet-new'].snippet.content?.unchecked_sql).toBe('v1 edited')
    expect(sqlEditorState.snippets['snippet-new'].snippet.status).toBe('unsaved')
  })

  it('clears failure notification streak after a stale successful write so a subsequent failure notifies again', async () => {
    const t = setup({ snippets: { 'snippet-1': makeStateSnippet({ status: 'saved' }) } })
    const snippet = t.state.snippets['snippet-1']!.snippet
    const req2 = createDeferred<void>()

    // Save 1 fails -> notifies #1.
    t.upsertContent.mockRejectedValueOnce(new Error('fail 1'))
    snippet.content!.unchecked_sql = untrustedSql('v1')
    t.mechanism.saveSnippet({ id: 'snippet-1', projectRef: 'ref', shouldInvalidate: false })
    await vi.advanceTimersByTimeAsync(1000)
    await flushMicrotasks()
    expect(t.notify.error).toHaveBeenCalledTimes(1)

    // Save 2 succeeds while newer edit v3 is already local (stale ack).
    t.upsertContent.mockImplementationOnce(() => req2.promise)
    snippet.content!.unchecked_sql = untrustedSql('v2')
    t.mechanism.saveSnippet({ id: 'snippet-1', projectRef: 'ref', shouldInvalidate: false })
    await vi.advanceTimersByTimeAsync(1000)
    snippet.content!.unchecked_sql = untrustedSql('v3')
    req2.resolve()
    await flushMicrotasks()
    expect(snippet.status).toBe('unsaved')

    // Save 3 fails -> MUST notify #2 because Save 2 persisted successfully.
    t.upsertContent.mockRejectedValueOnce(new Error('fail 3'))
    t.mechanism.saveSnippet({ id: 'snippet-1', projectRef: 'ref', shouldInvalidate: false })
    await vi.advanceTimersByTimeAsync(1000)
    await flushMicrotasks()
    expect(t.notify.error).toHaveBeenCalledTimes(2)
    expect(t.notify.error).toHaveBeenLastCalledWith('Failed to save snippet: fail 3')
    expect(snippet.status).toBe('save_failed')
  })

  it('does not mark newer chart or metadata changes as saved when an older write resolves', async () => {
    const t = setup({ snippets: { 'snippet-1': makeStateSnippet({ status: 'saved' }) } })
    const snippet = t.state.snippets['snippet-1']!.snippet
    if (snippet.type !== 'sql' || !snippet.content) throw new Error('expected loaded sql snippet')
    snippet.content.chart = {
      type: 'bar',
      cumulative: false,
      xKey: 'x',
      yKey: 'y',
    }
    const req = createDeferred<void>()
    t.upsertContent.mockImplementationOnce(() => req.promise)

    t.mechanism.saveSnippet({ id: 'snippet-1', projectRef: 'ref', shouldInvalidate: false })
    await vi.advanceTimersByTimeAsync(1000)

    // Mutate chart config while save is in flight.
    snippet.content.chart.type = 'line'

    req.resolve()
    await flushMicrotasks()

    expect(snippet.status).toBe('unsaved')
  })
})

describe('save mechanism — cross-operation coordination and pending capture tracking', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it('orders Save A (v0) -> queued Save B (v1) -> Share (v2) so persisted SQL ends as v2', async () => {
    const t = setup({ snippets: { 'snippet-1': makeStateSnippet({ status: 'saved' }) } })
    const snippet = t.state.snippets['snippet-1']!.snippet
    const reqA = createDeferred<void>()
    const reqB = createDeferred<void>()
    const reqShare = createDeferred<void>()
    const events: string[] = []
    let persistedSql = 'initial'

    t.upsertContent
      .mockImplementationOnce(({ payload }) => {
        const sql = getSubmittedSql({ payload }) ?? ''
        events.push(`save:${sql}`)
        persistedSql = sql
        return reqA.promise
      })
      .mockImplementationOnce(({ payload }) => {
        const sql = getSubmittedSql({ payload }) ?? ''
        events.push(`save:${sql}`)
        persistedSql = sql
        return reqB.promise
      })

    snippet.content!.unchecked_sql = untrustedSql('v0')
    t.mechanism.saveSnippet({ id: 'snippet-1', projectRef: 'ref', shouldInvalidate: false })
    await vi.advanceTimersByTimeAsync(1000)

    snippet.content!.unchecked_sql = untrustedSql('v1')
    t.mechanism.saveSnippet({ id: 'snippet-1', projectRef: 'ref', shouldInvalidate: false })
    await vi.advanceTimersByTimeAsync(1000)

    snippet.content!.unchecked_sql = untrustedSql('v2')
    const sharePromise = t.mechanism.runSnippetWrite({
      id: 'snippet-1',
      persistsCurrentContent: true,
      submittedSql: 'v2',
      write: async () => {
        events.push('share:v2')
        persistedSql = 'v2'
        await reqShare.promise
        t.state.snippets['snippet-1']!.snippet = {
          ...t.state.snippets['snippet-1']!.snippet,
          visibility: 'project',
          folder_id: null,
        }
      },
    })

    expect(events).toEqual(['save:v0'])

    reqA.resolve()
    await flushMicrotasks()
    expect(events).toEqual(['save:v0', 'save:v1'])
    expect(t.state.snippets['snippet-1']!.snippet.status).toBe('saving')

    reqB.resolve()
    await flushMicrotasks()
    expect(events).toEqual(['save:v0', 'save:v1', 'share:v2'])

    reqShare.resolve()
    await sharePromise
    expect(persistedSql).toBe('v2')
    expect(t.state.snippets['snippet-1']!.snippet.visibility).toBe('project')
    expect(t.state.snippets['snippet-1']!.snippet.status).toBe('saved')
  })

  it('skips a debounced Save B (v1) after Share already persisted newer SQL v2', async () => {
    const t = setup({ snippets: { 'snippet-1': makeStateSnippet({ status: 'saved' }) } })
    const snippet = t.state.snippets['snippet-1']!.snippet
    const reqA = createDeferred<void>()
    const reqShare = createDeferred<void>()
    const events: string[] = []
    let persistedSql = 'initial'

    t.upsertContent.mockImplementation(({ payload }) => {
      const sql = getSubmittedSql({ payload }) ?? ''
      events.push(`save:${sql}`)
      persistedSql = sql
      return reqA.promise
    })

    snippet.content!.unchecked_sql = untrustedSql('v0')
    t.mechanism.saveSnippet({ id: 'snippet-1', projectRef: 'ref', shouldInvalidate: false })
    await vi.advanceTimersByTimeAsync(1000)

    // Save B captures v1 in debounce (timer has NOT fired yet).
    snippet.content!.unchecked_sql = untrustedSql('v1')
    t.mechanism.saveSnippet({ id: 'snippet-1', projectRef: 'ref', shouldInvalidate: false })

    // User edits to v2 and Shares before B's timer fires.
    snippet.content!.unchecked_sql = untrustedSql('v2')
    const sharePromise = t.mechanism.runSnippetWrite({
      id: 'snippet-1',
      persistsCurrentContent: true,
      submittedSql: 'v2',
      write: async () => {
        events.push('share:v2')
        persistedSql = 'v2'
        await reqShare.promise
        t.state.snippets['snippet-1']!.snippet = {
          ...t.state.snippets['snippet-1']!.snippet,
          visibility: 'project',
          folder_id: null,
        }
      },
    })

    reqA.resolve()
    await flushMicrotasks()
    expect(events).toEqual(['save:v0', 'share:v2'])

    reqShare.resolve()
    await sharePromise
    expect(persistedSql).toBe('v2')

    // When B's timer finally fires, B is skipped because Share already persisted seq > B.seq.
    await vi.advanceTimersByTimeAsync(1000)
    await flushMicrotasks()
    expect(events).toEqual(['save:v0', 'share:v2'])
    expect(persistedSql).toBe('v2')
    expect(t.state.snippets['snippet-1']!.snippet.status).toBe('saved')
  })

  it('orders Unshare (v2) with queued and debounced saves identically to Share', async () => {
    const t = setup({
      snippets: {
        'snippet-1': makeStateSnippet({ status: 'saved', visibility: 'project', folder_id: null }),
      },
    })
    const snippet = t.state.snippets['snippet-1']!.snippet
    const reqA = createDeferred<void>()
    const reqUnshare = createDeferred<void>()
    const events: string[] = []
    let persistedSql = 'initial'

    t.upsertContent.mockImplementation(({ payload }) => {
      const sql = getSubmittedSql({ payload }) ?? ''
      events.push(`save:${sql}`)
      persistedSql = sql
      return reqA.promise
    })

    snippet.content!.unchecked_sql = untrustedSql('v0')
    t.mechanism.saveSnippet({ id: 'snippet-1', projectRef: 'ref', shouldInvalidate: false })
    await vi.advanceTimersByTimeAsync(1000)

    snippet.content!.unchecked_sql = untrustedSql('v1')
    t.mechanism.saveSnippet({ id: 'snippet-1', projectRef: 'ref', shouldInvalidate: false })

    snippet.content!.unchecked_sql = untrustedSql('v2')
    const unsharePromise = t.mechanism.runSnippetWrite({
      id: 'snippet-1',
      persistsCurrentContent: true,
      submittedSql: 'v2',
      write: async () => {
        events.push('unshare:v2')
        persistedSql = 'v2'
        await reqUnshare.promise
        t.state.snippets['snippet-1']!.snippet = {
          ...t.state.snippets['snippet-1']!.snippet,
          visibility: 'user',
          folder_id: null,
        }
      },
    })

    reqA.resolve()
    await flushMicrotasks()
    reqUnshare.resolve()
    await unsharePromise
    await vi.advanceTimersByTimeAsync(1000)
    await flushMicrotasks()

    expect(events).toEqual(['save:v0', 'unshare:v2'])
    expect(persistedSql).toBe('v2')
    expect(t.state.snippets['snippet-1']!.snippet.visibility).toBe('user')
    expect(t.state.snippets['snippet-1']!.snippet.status).toBe('saved')
  })

  it('does not advance watermark or deadlock when Share fails while a debounced save is pending', async () => {
    const t = setup({ snippets: { 'snippet-1': makeStateSnippet({ status: 'saved' }) } })
    const snippet = t.state.snippets['snippet-1']!.snippet
    const reqA = createDeferred<void>()
    const reqB = createDeferred<void>()

    t.upsertContent
      .mockImplementationOnce(() => reqA.promise)
      .mockImplementationOnce(() => reqB.promise)

    snippet.content!.unchecked_sql = untrustedSql('v0')
    t.mechanism.saveSnippet({ id: 'snippet-1', projectRef: 'ref', shouldInvalidate: false })
    await vi.advanceTimersByTimeAsync(1000)

    snippet.content!.unchecked_sql = untrustedSql('v1')
    t.mechanism.saveSnippet({ id: 'snippet-1', projectRef: 'ref', shouldInvalidate: false })

    snippet.content!.unchecked_sql = untrustedSql('v2')
    const sharePromise = t.mechanism
      .runSnippetWrite({
        id: 'snippet-1',
        persistsCurrentContent: true,
        submittedSql: 'v2',
        write: async () => {
          throw new Error('share failed')
        },
      })
      .catch((error: unknown) => error)

    reqA.resolve()
    await flushMicrotasks()
    const shareError = await sharePromise
    expect(shareError).toBeInstanceOf(Error)
    expect(t.state.snippets['snippet-1']!.snippet.visibility).toBe('user')

    // Debounced Save B (v1) must still run because Share failed and did not persist v2.
    await vi.advanceTimersByTimeAsync(1000)
    await flushMicrotasks()
    expect(t.upsertContent).toHaveBeenCalledTimes(2)
    expect(getSubmittedSql(t.upsertContent.mock.calls[1]![0])).toBe('v1')

    reqB.resolve()
    await flushMicrotasks()
    // Local SQL is v2 (!== v1), so status remains unsaved.
    expect(t.state.snippets['snippet-1']!.snippet.status).toBe('unsaved')
  })

  it('preserves queued SQL edits when a metadata-only write replaces the snippet object', async () => {
    const t = setup({ snippets: { 'snippet-1': makeStateSnippet({ status: 'saved' }) } })
    const snippet = t.state.snippets['snippet-1']!.snippet
    const reqA = createDeferred<void>()
    const reqB = createDeferred<void>()

    t.upsertContent
      .mockImplementationOnce(() => reqA.promise)
      .mockImplementationOnce(() => reqB.promise)

    snippet.content!.unchecked_sql = untrustedSql('v0')
    t.mechanism.saveSnippet({ id: 'snippet-1', projectRef: 'ref', shouldInvalidate: false })
    await vi.advanceTimersByTimeAsync(1000)

    const movePromise = t.mechanism.runSnippetWrite({
      id: 'snippet-1',
      persistsCurrentContent: false,
      write: async () => {
        t.state.snippets['snippet-1']!.snippet = {
          ...t.state.snippets['snippet-1']!.snippet,
          folder_id: 'folder-9',
        }
      },
    })

    // User edits to v1 and queues Save B behind Move.
    t.state.snippets['snippet-1']!.snippet.content!.unchecked_sql = untrustedSql('v1')
    t.mechanism.saveSnippet({ id: 'snippet-1', projectRef: 'ref', shouldInvalidate: false })
    await vi.advanceTimersByTimeAsync(1000)

    reqA.resolve()
    await movePromise
    await flushMicrotasks()

    expect(t.upsertContent).toHaveBeenCalledTimes(2)
    expect(t.upsertContent.mock.calls[1]![0].payload).toMatchObject({
      folder_id: 'folder-9',
      content: { unchecked_sql: 'v1' },
    })

    reqB.resolve()
    await flushMicrotasks()
    expect(t.state.snippets['snippet-1']!.snippet.status).toBe('saved')
  })

  it('keeps snippet dirty when Save A (v0) resolves while debounced Save B (v1) is pending even after Undo to v0', async () => {
    const t = setup({ snippets: { 'snippet-1': makeStateSnippet({ status: 'saved' }) } })
    const snippet = t.state.snippets['snippet-1']!.snippet
    const reqA = createDeferred<void>()
    const reqB = createDeferred<void>()

    t.upsertContent
      .mockImplementationOnce(() => reqA.promise)
      .mockImplementationOnce(() => reqB.promise)

    // 1. Save A submits v0.
    snippet.content!.unchecked_sql = untrustedSql('v0')
    t.mechanism.saveSnippet({ id: 'snippet-1', projectRef: 'ref', shouldInvalidate: false })
    await vi.advanceTimersByTimeAsync(1000)

    // 2. User edits to v1 and presses Cmd+S -> B captures v1 (debounced).
    snippet.content!.unchecked_sql = untrustedSql('v1')
    t.mechanism.saveSnippet({ id: 'snippet-1', projectRef: 'ref', shouldInvalidate: false })

    // 3. User undoes back to v0.
    snippet.content!.unchecked_sql = untrustedSql('v0')

    // 4. Save A resolves — MUST stay 'unsaved' because Save B is still pending!
    reqA.resolve()
    await flushMicrotasks()
    expect(snippet.status).toBe('unsaved')

    // 5. If B still fires (tab not closed), B persists v1, and because live is v0 !== v1 status stays 'unsaved'.
    await vi.advanceTimersByTimeAsync(1000)
    await flushMicrotasks()
    expect(t.upsertContent).toHaveBeenCalledTimes(2)
    expect(getSubmittedSql(t.upsertContent.mock.calls[1]![0])).toBe('v1')
    reqB.resolve()
    await flushMicrotasks()
    expect(snippet.status).toBe('unsaved')
  })

  it('cancels debounced Save B on discard after Save A (v0) + Undo to v0 so v1 is never persisted', async () => {
    const t = setup({ snippets: { 'snippet-1': makeStateSnippet({ status: 'saved' }) } })
    const snippet = t.state.snippets['snippet-1']!.snippet
    const reqA = createDeferred<void>()

    t.upsertContent.mockImplementationOnce(() => reqA.promise)

    snippet.content!.unchecked_sql = untrustedSql('v0')
    t.mechanism.saveSnippet({ id: 'snippet-1', projectRef: 'ref', shouldInvalidate: false })
    await vi.advanceTimersByTimeAsync(1000)

    snippet.content!.unchecked_sql = untrustedSql('v1')
    t.mechanism.saveSnippet({ id: 'snippet-1', projectRef: 'ref', shouldInvalidate: false })

    snippet.content!.unchecked_sql = untrustedSql('v0')
    reqA.resolve()
    await flushMicrotasks()
    expect(snippet.status).toBe('unsaved')

    // User closes dirty tab -> cancelPendingSave cancels B's pending timer and capture.
    t.mechanism.cancelPendingSave('snippet-1')
    await vi.advanceTimersByTimeAsync(2000)
    await flushMicrotasks()
    expect(t.upsertContent).toHaveBeenCalledTimes(1)
  })

  it('keeps snippet dirty when Save A (v0) resolves while queued Save B (v1) waits after Undo to v0', async () => {
    const t = setup({ snippets: { 'snippet-1': makeStateSnippet({ status: 'saved' }) } })
    const snippet = t.state.snippets['snippet-1']!.snippet
    const reqA = createDeferred<void>()
    const reqB = createDeferred<void>()

    t.upsertContent
      .mockImplementationOnce(() => reqA.promise)
      .mockImplementationOnce(() => reqB.promise)

    snippet.content!.unchecked_sql = untrustedSql('v0')
    t.mechanism.saveSnippet({ id: 'snippet-1', projectRef: 'ref', shouldInvalidate: false })
    await vi.advanceTimersByTimeAsync(1000)

    snippet.content!.unchecked_sql = untrustedSql('v1')
    t.mechanism.saveSnippet({ id: 'snippet-1', projectRef: 'ref', shouldInvalidate: false })
    await vi.advanceTimersByTimeAsync(1000)

    snippet.content!.unchecked_sql = untrustedSql('v0')
    reqA.resolve()
    await flushMicrotasks()
    expect(snippet.status).toBe('saving')
    expect(t.upsertContent).toHaveBeenCalledTimes(2)
    expect(getSubmittedSql(t.upsertContent.mock.calls[1]![0])).toBe('v1')

    reqB.resolve()
    await flushMicrotasks()
    expect(snippet.status).toBe('unsaved')
  })

  it('does not leak superseded debounced capture seq on rapid autosave paste -> undo', async () => {
    const t = setup({ snippets: { 'snippet-1': makeStateSnippet({ status: 'saved' }) } })
    const snippet = t.state.snippets['snippet-1']!.snippet
    const reqA = createDeferred<void>()
    const reqC = createDeferred<void>()

    t.upsertContent
      .mockImplementationOnce(() => reqA.promise)
      .mockImplementationOnce(() => reqC.promise)

    snippet.content!.unchecked_sql = untrustedSql('v0')
    t.mechanism.saveSnippet({ id: 'snippet-1', projectRef: 'ref', shouldInvalidate: false })
    await vi.advanceTimersByTimeAsync(1000)

    // Paste v1 -> immediately undo back to v0 within debounce window.
    snippet.content!.unchecked_sql = untrustedSql('v1')
    t.mechanism.saveSnippet({ id: 'snippet-1', projectRef: 'ref', shouldInvalidate: false })
    snippet.content!.unchecked_sql = untrustedSql('v0')
    t.mechanism.saveSnippet({ id: 'snippet-1', projectRef: 'ref', shouldInvalidate: false })

    // A resolves while debounced C (v0) is still pending -> stays unsaved.
    reqA.resolve()
    await flushMicrotasks()
    expect(snippet.status).toBe('unsaved')

    // C fires and persists v0 -> becomes saved cleanly (no leaked seq from replaced v1).
    await vi.advanceTimersByTimeAsync(1000)
    await flushMicrotasks()
    expect(getSubmittedSql(t.upsertContent.mock.calls[1]![0])).toBe('v0')
    reqC.resolve()
    await flushMicrotasks()
    expect(snippet.status).toBe('saved')
  })

  it('evaluates getSubmittedChart after write finishes so merged chart updates mark status accurately', async () => {
    const t = setup({ snippets: { 'snippet-1': makeStateSnippet({ status: 'saved' }) } })
    const snippet = t.state.snippets['snippet-1']!.snippet
    if (snippet.type !== 'sql' || !snippet.content) throw new Error('expected sql snippet')

    let persistedChart: {
      type: 'bar' | 'line'
      cumulative: boolean
      xKey: string
      yKey: string
    } = { type: 'line', cumulative: false, xKey: 'day', yKey: 'cnt' }

    await t.mechanism.runSnippetWrite({
      id: 'snippet-1',
      persistsCurrentContent: true,
      submittedSql: snippet.content.unchecked_sql,
      getSubmittedChart: () => persistedChart,
      write: async () => {
        snippet.content!.chart = { ...persistedChart }
      },
    })
    expect(snippet.status).toBe('saved')

    // If a newer chart change lands locally while write is in flight, stay 'unsaved'.
    await t.mechanism.runSnippetWrite({
      id: 'snippet-1',
      persistsCurrentContent: true,
      submittedSql: snippet.content.unchecked_sql,
      getSubmittedChart: () => persistedChart,
      write: async () => {
        snippet.content!.chart = { type: 'bar', cumulative: true, xKey: 'day', yKey: 'sum' }
      },
    })
    expect(snippet.status).toBe('unsaved')
  })
})

describe('save mechanism — saveFavorite', () => {
  it('persists the snippet immediately, without debouncing', async () => {
    const t = setup({ snippets: { 'snippet-1': makeStateSnippet({ favorite: true }) } })

    await t.mechanism.saveFavorite({ id: 'snippet-1', projectRef: 'ref', previousFavorite: false })

    expect(t.upsertContent).toHaveBeenCalledTimes(1)
    expect(t.upsertContent).toHaveBeenCalledWith({
      projectRef: 'ref',
      payload: expect.objectContaining({ id: 'snippet-1', favorite: true }),
    })
    expect(t.state.snippets['snippet-1']!.snippet.status).toBe('saved')
  })

  it('cancels a pending debounced content save for the same id', async () => {
    vi.useFakeTimers()
    const t = setup({ snippets: { 'snippet-1': makeStateSnippet({ favorite: true }) } })

    t.mechanism.saveSnippet({ id: 'snippet-1', projectRef: 'ref', shouldInvalidate: false })
    await t.mechanism.saveFavorite({ id: 'snippet-1', projectRef: 'ref', previousFavorite: false })
    await vi.runAllTimersAsync()

    // Only the immediate favorite save fired — the debounced one never ran.
    expect(t.upsertContent).toHaveBeenCalledTimes(1)
    vi.useRealTimers()
  })

  it('invalidates the lists on a successful save, so the Favorites nav section refetches', async () => {
    const t = setup({ snippets: { 'snippet-1': makeStateSnippet({ favorite: true }) } })

    await t.mechanism.saveFavorite({ id: 'snippet-1', projectRef: 'ref', previousFavorite: false })

    expect(t.invalidate).toHaveBeenCalledWith('ref')
  })

  it('rolls back to previousFavorite, notifies, and does NOT invalidate when the save fails', async () => {
    const t = setup({
      snippets: { 'snippet-1': makeStateSnippet({ favorite: true, status: 'saved' }) },
    })
    t.upsertContent.mockRejectedValueOnce(new Error('network'))

    await t.mechanism.saveFavorite({ id: 'snippet-1', projectRef: 'ref', previousFavorite: false })

    expect(t.state.snippets['snippet-1']!.snippet.favorite).toBe(false)
    expect(t.state.snippets['snippet-1']!.snippet.status).toBe('save_failed')
    expect(t.notify.error).toHaveBeenCalled()
    expect(t.invalidate).not.toHaveBeenCalled()
  })

  it('does NOT call upsertContent for a snippet whose content is not loaded', async () => {
    const snippet = makeStateSnippet({ content: undefined })
    const t = setup({ snippets: { 'snippet-1': snippet } })

    await t.mechanism.saveFavorite({ id: 'snippet-1', projectRef: 'ref', previousFavorite: false })

    expect(t.upsertContent).not.toHaveBeenCalled()
  })
})

describe('save mechanism — createFolder', () => {
  it('persists a new folder and swaps the local placeholder for it', async () => {
    const t = setup({
      folders: {
        'local-1': {
          projectRef: 'ref',
          status: 'new_editing',
          folder: makeFolder('local-1', ''),
        },
      },
    })

    await t.mechanism.createFolder({
      projectRef: 'ref',
      name: 'My Folder',
      placeholderId: 'local-1',
    })

    expect(t.createSQLSnippetFolder).toHaveBeenCalledWith({ projectRef: 'ref', name: 'My Folder' })
    expect(t.state.removeFolder).toHaveBeenCalledWith('local-1')
    expect(t.state.folders['real-id']).toMatchObject({ status: 'idle', folder: { id: 'real-id' } })
    expect(t.notify.success).toHaveBeenCalled()
  })

  it('rolls back the placeholder when creation fails', async () => {
    const t = setup({
      folders: {
        'local-1': {
          projectRef: 'ref',
          status: 'new_saving',
          folder: makeFolder('local-1', ''),
        },
      },
    })
    t.createSQLSnippetFolder.mockRejectedValueOnce(new Error('boom'))

    await t.mechanism.createFolder({
      projectRef: 'ref',
      name: 'My Folder',
      placeholderId: 'local-1',
    })

    expect(t.state.removeFolder).toHaveBeenCalledWith('local-1')
    expect(t.notify.error).toHaveBeenCalled()
  })
})

describe('save mechanism — updateFolder', () => {
  it('renames an existing folder and resets its status to idle', async () => {
    const t = setup({
      folders: { f1: { projectRef: 'ref', status: 'saving', folder: makeFolder('f1', 'Old') } },
    })

    await t.mechanism.updateFolder({ id: 'f1', projectRef: 'ref', name: 'New' })

    expect(t.updateSQLSnippetFolder).toHaveBeenCalledWith({
      projectRef: 'ref',
      id: 'f1',
      name: 'New',
    })
    expect(t.state.folders['f1']!.status).toBe('idle')
    expect(t.notify.success).toHaveBeenCalled()
  })

  it("rolls the name back to the folder's own previousName when the rename fails", async () => {
    const t = setup({
      folders: {
        f1: {
          projectRef: 'ref',
          status: 'saving',
          folder: makeFolder('f1', 'New'),
          previousName: 'Old',
        },
      },
    })
    t.updateSQLSnippetFolder.mockRejectedValueOnce(new Error('boom'))

    await t.mechanism.updateFolder({ id: 'f1', projectRef: 'ref', name: 'New' })

    expect(t.state.folders['f1']!.folder.name).toBe('Old')
    expect(t.state.folders['f1']!.status).toBe('idle')
    expect(t.state.folders['f1']!.previousName).toBeUndefined()
  })

  it('clears previousName on a successful rename', async () => {
    const t = setup({
      folders: {
        f1: {
          projectRef: 'ref',
          status: 'saving',
          folder: makeFolder('f1', 'New'),
          previousName: 'Old',
        },
      },
    })

    await t.mechanism.updateFolder({ id: 'f1', projectRef: 'ref', name: 'New' })

    expect(t.state.folders['f1']!.previousName).toBeUndefined()
  })

  it('rolls back each folder to its own previousName when concurrent renames fail', async () => {
    const t = setup({
      folders: {
        a: {
          projectRef: 'ref',
          status: 'saving',
          folder: makeFolder('a', 'A-new'),
          previousName: 'A-old',
        },
        b: {
          projectRef: 'ref',
          status: 'saving',
          folder: makeFolder('b', 'B-new'),
          previousName: 'B-old',
        },
      },
    })
    t.updateSQLSnippetFolder.mockRejectedValue(new Error('boom'))

    // Both renames in flight at once; each must restore its own previous name.
    await Promise.all([
      t.mechanism.updateFolder({ id: 'a', projectRef: 'ref', name: 'A-new' }),
      t.mechanism.updateFolder({ id: 'b', projectRef: 'ref', name: 'B-new' }),
    ])

    expect(t.state.folders['a']!.folder.name).toBe('A-old')
    expect(t.state.folders['b']!.folder.name).toBe('B-old')
  })
})
