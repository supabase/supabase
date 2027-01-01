import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { generateDeterministicUuid } from './snippets.browser'
import { createFolder, getSnippet, type Snippet, updateSnippet } from './snippets.utils'

const directory = vi.hoisted(() => ({ path: '' }))

vi.mock('./snippets.constants', () => ({
  get SNIPPETS_DIR() {
    return directory.path
  },
}))

describe('updating filesystem snippets', () => {
  const originalSql = 'select 42;'
  const originalId = generateDeterministicUuid(['original.sql'])
  const originalPath = () => path.join(directory.path, 'original.sql')

  beforeEach(async () => {
    directory.path = await fs.mkdtemp(path.join(os.tmpdir(), 'studio-snippet-update-'))
    await fs.writeFile(originalPath(), originalSql)
  })

  afterEach(async () => {
    vi.restoreAllMocks()
    await fs.rm(directory.path, { recursive: true, force: true })
  })

  it.each(['../invalid', 'invalid\0name'])(
    'preserves SQL when the name %j is rejected',
    async (name) => {
      await expect(updateSnippet(originalId, { name })).rejects.toThrow('Invalid name')

      expect(await fs.readFile(originalPath(), 'utf8')).toBe(originalSql)
      expect((await getSnippet(originalId)).content.sql).toBe(originalSql)
    }
  )

  it('preserves SQL when the destination folder no longer exists', async () => {
    const folderId = generateDeterministicUuid(['deleted-folder'])

    await expect(updateSnippet(originalId, { folder_id: folderId })).rejects.toThrow(
      `Folder with id ${folderId} not found`
    )

    expect(await fs.readFile(originalPath(), 'utf8')).toBe(originalSql)
  })

  it('preserves SQL when the destination cannot be written', async () => {
    await fs.mkdir(path.join(directory.path, 'blocked.sql'))

    await expect(updateSnippet(originalId, { name: 'blocked' })).rejects.toThrow()

    expect(await fs.readFile(originalPath(), 'utf8')).toBe(originalSql)
    expect((await fs.readdir(directory.path)).sort()).toEqual(['blocked.sql', 'original.sql'])
  })

  it('preserves the saved SQL and removes partial temporary files when a write fails', async () => {
    const writeFile = fs.writeFile.bind(fs)
    vi.spyOn(fs, 'writeFile').mockImplementationOnce(async (filePath) => {
      await writeFile(filePath, 'partial SQL')
      throw new Error('Disk full')
    })

    await expect(updateSnippet(originalId, { content: { sql: 'select 43;' } })).rejects.toThrow(
      'Disk full'
    )

    expect(await fs.readFile(originalPath(), 'utf8')).toBe(originalSql)
    expect(await fs.readdir(directory.path)).toEqual(['original.sql'])
  })

  it('preserves both snippets when the destination is already occupied', async () => {
    const targetPath = path.join(directory.path, 'existing.sql')
    await fs.writeFile(targetPath, 'select 7;')

    await expect(updateSnippet(originalId, { name: 'existing' })).rejects.toThrow('already exists')

    expect(await fs.readFile(originalPath(), 'utf8')).toBe(originalSql)
    expect(await fs.readFile(targetPath, 'utf8')).toBe('select 7;')
  })

  it.each(['select 43;', ''])('keeps content-only updates at the original path', async (sql) => {
    const updated = await updateSnippet(originalId, { content: { sql } })

    expect(updated.id).toBe(originalId)
    expect(updated.content.sql).toBe(sql)
    expect(await fs.readFile(originalPath(), 'utf8')).toBe(sql)
    expect(await fs.readdir(directory.path)).toEqual(['original.sql'])
  })

  it('renames and moves the snippet after saving its updated SQL', async () => {
    const folder = await createFolder('destination')
    const updated = await updateSnippet(originalId, {
      name: 'renamed',
      folder_id: folder.id,
      content: { sql: 'select 43;' },
    })

    expect(updated.name).toBe('renamed')
    expect(updated.folder_id).toBe(folder.id)
    expect(await fs.readFile(path.join(directory.path, 'destination', 'renamed.sql'), 'utf8')).toBe(
      'select 43;'
    )
    await expect(fs.access(originalPath())).rejects.toMatchObject({ code: 'ENOENT' })

    const moved = await updateSnippet(updated.id, { folder_id: null })

    expect(moved.folder_id).toBeNull()
    expect(await fs.readFile(path.join(directory.path, 'renamed.sql'), 'utf8')).toBe('select 43;')
    expect(await fs.readdir(path.join(directory.path, 'destination'))).toEqual([])
  })

  it('preserves SQL when only the filename casing changes', async () => {
    const updated = await updateSnippet(originalId, { name: 'Original' })

    expect(await fs.readdir(directory.path)).toEqual(['Original.sql'])
    expect((await getSnippet(updated.id)).content.sql).toBe(originalSql)
  })

  it('moves the SQL saved by an overlapping content update', async () => {
    const savedSql = 'select 43;'
    const save = updateSnippet(originalId, { content: { sql: savedSql } })
    const move = updateSnippet(originalId, { name: 'renamed' })

    const [, moved] = await Promise.all([save, move])
    expect((await getSnippet(moved.id)).content.sql).toBe(savedSql)
    expect(await fs.readdir(directory.path)).toEqual(['renamed.sql'])
  })

  it('does not overwrite another snippet when concurrent renames choose the same destination', async () => {
    const secondSql = 'select 7;'
    await fs.writeFile(path.join(directory.path, 'second.sql'), secondSql)
    const secondId = generateDeterministicUuid(['second.sql'])

    const first = updateSnippet(originalId, { name: 'target' })
    const second = updateSnippet(secondId, { name: 'target' })
    const results = await Promise.allSettled([first, second])

    expect(results[0].status).toBe('fulfilled')
    expect(results[1]).toMatchObject({
      status: 'rejected',
      reason: new Error('Snippet named "target" already exists in the specified folder'),
    })
    expect(await fs.readFile(path.join(directory.path, 'target.sql'), 'utf8')).toBe(originalSql)
    expect(await fs.readFile(path.join(directory.path, 'second.sql'), 'utf8')).toBe(secondSql)
    expect((await fs.readdir(directory.path)).sort()).toEqual(['second.sql', 'target.sql'])
  })

  it('allows concurrent content updates to the same snippet', async () => {
    const secondSql = 'select 2;'

    const first = updateSnippet(originalId, { content: { sql: 'select 1;' } })
    const second = updateSnippet(originalId, { content: { sql: secondSql } })
    await Promise.all([first, second])

    expect(await fs.readFile(originalPath(), 'utf8')).toBe(secondSql)
    expect(await fs.readdir(directory.path)).toEqual(['original.sql'])
  })

  it('rejects the losing operation when the same snippet moves to different destinations', async () => {
    const first = updateSnippet(originalId, {
      name: 'first',
      content: { sql: 'select 1;' },
    })
    const second = updateSnippet(originalId, {
      name: 'second',
      content: { sql: 'select 2;' },
    })
    const results = await Promise.allSettled([first, second])

    expect(results[0].status).toBe('fulfilled')
    expect(results[1]).toMatchObject({
      status: 'rejected',
      reason: new Error(`Snippet with id ${originalId} not found`),
    })
    expect(await fs.readFile(path.join(directory.path, 'first.sql'), 'utf8')).toBe('select 1;')
    expect(await fs.readdir(directory.path)).toEqual(['first.sql'])
  })

  it('removes the new destination when the source cannot be removed', async () => {
    const unlink = fs.unlink.bind(fs)
    vi.spyOn(fs, 'unlink').mockImplementation(async (filePath) => {
      if (filePath === originalPath()) {
        throw Object.assign(new Error('Permission denied'), { code: 'EACCES' })
      }
      return unlink(filePath)
    })

    await expect(
      updateSnippet(originalId, { name: 'renamed', content: { sql: 'select 43;' } })
    ).rejects.toThrow('Permission denied')

    expect(await fs.readFile(originalPath(), 'utf8')).toBe(originalSql)
    expect(await fs.readdir(directory.path)).toEqual(['original.sql'])
  })

  it('rejects a save to a destination rolled back by an overlapping move', async () => {
    const destinationId = generateDeterministicUuid(['renamed.sql'])
    const save = Promise.withResolvers<PromiseSettledResult<Snippet>>()
    const unlink = fs.unlink.bind(fs)
    vi.spyOn(fs, 'unlink').mockImplementation(async (filePath) => {
      if (filePath === originalPath()) {
        void updateSnippet(destinationId, { content: { sql: 'select 43;' } }).then(
          (value) => save.resolve({ status: 'fulfilled', value }),
          (reason) => save.resolve({ status: 'rejected', reason })
        )
        throw Object.assign(new Error('Permission denied'), { code: 'EACCES' })
      }
      return unlink(filePath)
    })

    await expect(updateSnippet(originalId, { name: 'renamed' })).rejects.toThrow(
      'Permission denied'
    )
    await expect(save.promise).resolves.toMatchObject({
      status: 'rejected',
      reason: new Error(`Snippet with id ${destinationId} not found`),
    })
    expect(await fs.readFile(originalPath(), 'utf8')).toBe(originalSql)
    expect(await fs.readdir(directory.path)).toEqual(['original.sql'])
  })

  it.each(['case rename', 'content replacement'])(
    'preserves the original filename and SQL when a case-only %s fails',
    async (failure) => {
      const targetPath = path.join(directory.path, 'Original.sql')
      const sourceRealPath = await fs.realpath(originalPath())
      const realpath = fs.realpath.bind(fs)
      const rename = fs.rename.bind(fs)
      // Exercise case-insensitive path resolution on every test platform.
      vi.spyOn(fs, 'realpath').mockImplementation(async (filePath) => {
        return filePath === targetPath ? sourceRealPath : realpath(filePath)
      })
      vi.spyOn(fs, 'rename').mockImplementation(async (source, target) => {
        const isContentReplacement = String(source).includes('.snippet-')
        if (
          (failure === 'content replacement' && isContentReplacement) ||
          (failure === 'case rename' && source === originalPath() && target === targetPath)
        ) {
          throw Object.assign(new Error('Permission denied'), { code: 'EACCES' })
        }
        return rename(source, target)
      })

      await expect(
        updateSnippet(originalId, { name: 'Original', content: { sql: 'select 43;' } })
      ).rejects.toThrow('Permission denied')

      expect(await fs.readFile(originalPath(), 'utf8')).toBe(originalSql)
      expect(await fs.readdir(directory.path)).toEqual(['original.sql'])
    }
  )
})
