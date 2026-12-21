import { untrustedSql } from '@supabase/pg-meta'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { statusOnDiscard, statusOnEdit } from './sql-editor-lifecycle'
import { createSaveMechanism, type SaveMechanismStore } from './sql-editor-save'
import type { StateSnippet } from './types'
import type { SnippetFolder } from '@/data/content/sql-folders-query'
import { classifyResponseError } from '@/data/error-classification'
import type { SqlSnippets } from '@/types'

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
  const upsertContent = vi.fn(async () => null)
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

describe('save mechanism — overlapping saves', () => {
  afterEach(() => vi.useRealTimers())

  function deferredUpserts(t: ReturnType<typeof setup>) {
    const pending: { resolve: () => void; reject: (error: Error) => void }[] = []
    t.upsertContent.mockImplementation(
      () =>
        new Promise<null>((resolve, reject) => {
          pending.push({ resolve: () => resolve(null), reject })
        })
    )
    return pending
  }

  it('ignores an older failure while a remounted coordinator saves the same snippet', async () => {
    vi.useFakeTimers()
    const storeSnippet = makeStateSnippet({ status: 'unsaved' })
    const t = setup({ snippets: { 'snippet-1': storeSnippet } })
    const pending = deferredUpserts(t)
    const args = { id: 'snippet-1', projectRef: 'ref', shouldInvalidate: false }

    t.mechanism.saveSnippet(args)
    await vi.runAllTimersAsync()

    const remounted = createSaveMechanism(t)
    storeSnippet.snippet.content!.unchecked_sql = untrustedSql('select 2')
    remounted.saveSnippet(args)
    await vi.runAllTimersAsync()

    pending[0].reject(new Error('older save failed'))
    await vi.runAllTimersAsync()
    expect(storeSnippet.snippet.status).toBe('saving')
    expect(t.notify.error).not.toHaveBeenCalled()

    pending[1].resolve()
    await vi.runAllTimersAsync()
    expect(storeSnippet.snippet.status).toBe('saved')
  })

  it.each([
    { change: 'an unchanged copy', edits: {}, expected: 'saved' },
    { change: 'a rename', edits: { name: 'Renamed' }, expected: 'unsaved' },
  ])(
    'marks the live snippet $expected after $change during a save',
    async ({ edits, expected }) => {
      const t = setup({ snippets: { 'snippet-1': makeStateSnippet({ status: 'saved' }) } })
      const pending = deferredUpserts(t)

      const saving = t.mechanism.saveFavorite({
        id: 'snippet-1',
        projectRef: 'ref',
        previousFavorite: false,
      })
      const storeSnippet = t.state.snippets['snippet-1']!
      storeSnippet.snippet = { ...storeSnippet.snippet, ...edits }
      pending[0].resolve()
      await saving

      expect(t.state.snippets['snippet-1']!.snippet.status).toBe(expected)
    }
  )

  it('keeps the favorite persisted by a newer content save when the favorite request fails', async () => {
    vi.useFakeTimers()
    const storeSnippet = makeStateSnippet({ status: 'saved', favorite: true })
    const t = setup({ snippets: { 'snippet-1': storeSnippet } })
    const pending = deferredUpserts(t)

    const first = t.mechanism.saveFavorite({
      id: 'snippet-1',
      projectRef: 'ref',
      previousFavorite: false,
    })
    t.mechanism.saveSnippet({ id: 'snippet-1', projectRef: 'ref', shouldInvalidate: false })
    await vi.runAllTimersAsync()
    pending[1].resolve()
    await vi.runAllTimersAsync()
    pending[0].reject(new Error('boom'))
    await first

    expect(storeSnippet.snippet).toMatchObject({ status: 'saved', favorite: true })
    expect(t.notify.error).not.toHaveBeenCalled()
  })

  it('does not report a stale content save failure after a favorite save succeeds', async () => {
    vi.useFakeTimers()
    const storeSnippet = makeStateSnippet({ status: 'saved' })
    const t = setup({ snippets: { 'snippet-1': storeSnippet } })
    const pending = deferredUpserts(t)

    t.mechanism.saveSnippet({ id: 'snippet-1', projectRef: 'ref', shouldInvalidate: false })
    await vi.runAllTimersAsync()
    storeSnippet.snippet = { ...storeSnippet.snippet, favorite: true }
    const second = t.mechanism.saveFavorite({
      id: 'snippet-1',
      projectRef: 'ref',
      previousFavorite: false,
    })
    pending[1].resolve()
    await second
    pending[0].reject(new Error('boom'))
    await vi.runAllTimersAsync()

    expect(t.state.snippets['snippet-1']!.snippet.status).toBe('saved')
    expect(t.notify.error).not.toHaveBeenCalled()
  })

  it.each(['closed', 'reopened'])(
    'silently rolls back a failed favorite after discard with the tab %s',
    async (tab) => {
      const storeSnippet = makeStateSnippet({ status: 'saved', favorite: true })
      const t = setup({ snippets: { 'snippet-1': storeSnippet } })
      const pending = deferredUpserts(t)

      const saving = t.mechanism.saveFavorite({
        id: 'snippet-1',
        projectRef: 'ref',
        previousFavorite: false,
      })
      storeSnippet.snippet = { ...storeSnippet.snippet, name: 'Generated title' }
      storeSnippet.snippet.content = undefined
      storeSnippet.snippet.status = statusOnDiscard(storeSnippet.snippet.status)
      if (tab === 'reopened') storeSnippet.snippet.content = makeStateSnippet().snippet.content
      pending[0].reject(new Error('boom'))
      await saving

      expect(storeSnippet.snippet).toMatchObject({ status: 'saved', favorite: false })
      expect(t.notify.error).not.toHaveBeenCalled()
    }
  )

  it.each([
    { edited: false, expected: 'saved' },
    { edited: true, expected: 'unsaved' },
  ])(
    'keeps a reopened snippet $expected when the discarded save succeeds',
    async ({ edited, expected }) => {
      const storeSnippet = makeStateSnippet({ status: 'saved', favorite: true })
      const t = setup({ snippets: { 'snippet-1': storeSnippet } })
      const pending = deferredUpserts(t)
      const { snippet } = storeSnippet
      snippet.content!.unchecked_sql = untrustedSql('select 2')

      const saving = t.mechanism.saveFavorite({
        id: 'snippet-1',
        projectRef: 'ref',
        previousFavorite: false,
      })
      snippet.content = undefined
      snippet.status = statusOnDiscard(snippet.status)
      snippet.content = makeStateSnippet().snippet.content
      if (edited) {
        snippet.content!.unchecked_sql = untrustedSql('select 3')
        snippet.status = statusOnEdit(snippet.status)
      }
      pending[0].resolve()
      await saving

      expect(storeSnippet.snippet.status).toBe(expected)
    }
  )

  it('records that an older save persisted a new snippet when a newer save fails', async () => {
    const t = setup({ snippets: { 'snippet-1': makeStateSnippet({ status: 'new' }) } })
    const pending = deferredUpserts(t)

    const first = t.mechanism.saveFavorite({
      id: 'snippet-1',
      projectRef: 'ref',
      previousFavorite: false,
    })
    const second = t.mechanism.saveFavorite({
      id: 'snippet-1',
      projectRef: 'ref',
      previousFavorite: false,
    })
    pending[1].reject(new Error('boom'))
    await second
    pending[0].resolve()
    await first

    expect(t.state.snippets['snippet-1']!.snippet.status).toBe('save_failed')
  })

  it('leaves the snippet unsaved when its content changed during the request', async () => {
    const t = setup({ snippets: { 'snippet-1': makeStateSnippet({ status: 'saved' }) } })
    const pending = deferredUpserts(t)

    const saving = t.mechanism.saveFavorite({
      id: 'snippet-1',
      projectRef: 'ref',
      previousFavorite: false,
    })
    t.state.snippets['snippet-1']!.snippet.content!.unchecked_sql = untrustedSql('select 2')
    pending[0].resolve()
    await saving

    expect(t.state.snippets['snippet-1']!.snippet.status).toBe('unsaved')
  })

  it('keeps the snippet saved when its content is discarded during the request', async () => {
    const t = setup({ snippets: { 'snippet-1': makeStateSnippet({ status: 'saved' }) } })
    const pending = deferredUpserts(t)

    const saving = t.mechanism.saveFavorite({
      id: 'snippet-1',
      projectRef: 'ref',
      previousFavorite: false,
    })
    t.state.snippets['snippet-1']!.snippet.content = undefined
    pending[0].resolve()
    await saving

    expect(t.state.snippets['snippet-1']!.snippet.status).toBe('saved')
  })
})
