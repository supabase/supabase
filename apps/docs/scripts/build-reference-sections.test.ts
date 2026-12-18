import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import { clientSdkIds, REFERENCES, selfHostingServices } from '~/content/navigation.references'
import { SUPPORTS_NEW_REFERENCE_PROCESS } from '~/features/docs/Reference.constants'

import {
  buildReferenceSections,
  collectReferenceSections,
  readSectionSlugs,
} from './build-reference-sections'

const tempDirs: Array<string> = []

async function makeTempDir() {
  const dir = await mkdtemp(join(tmpdir(), 'reference-sections-'))
  tempDirs.push(dir)
  return dir
}

async function writeJson(filePath: string, value: unknown) {
  await mkdir(dirname(filePath), { recursive: true })
  await writeFile(filePath, JSON.stringify(value))
}

afterEach(async () => {
  await Promise.all(tempDirs.splice(0).map((dir) => rm(dir, { recursive: true, force: true })))
})

describe('build-reference-sections', () => {
  it('filters, dedupes, and sorts section slugs', async () => {
    const dir = await makeTempDir()
    const filePath = join(dir, 'flat.json')
    await writeJson(filePath, [
      { slug: 'select', type: 'function' },
      { slug: 'category-heading', type: 'category' },
      { slug: 'introduction', type: 'markdown' },
      { slug: 'select', type: 'function' },
      { type: 'markdown' },
    ])

    await expect(readSectionSlugs(filePath)).resolves.toEqual(['introduction', 'select'])
  })

  it('collects slugs from the new and legacy pipelines, CLI, and self-hosting services', async () => {
    const root = await makeTempDir()
    const legacyDir = join(root, 'generated')
    const newDir = join(root, 'reference')

    for (const sdkId of clientSdkIds) {
      for (const version of REFERENCES[sdkId].versions) {
        const isNewPipeline = SUPPORTS_NEW_REFERENCE_PROCESS.has(`${sdkId}-${version}`)
        const filePath = isNewPipeline
          ? join(newDir, sdkId, version, 'flat.json')
          : join(legacyDir, `${sdkId}.${version}.flat.json`)
        await writeJson(filePath, [
          { slug: isNewPipeline ? 'new-section' : 'legacy-section', type: 'markdown' },
          { slug: 'category-heading', type: 'category' },
        ])
      }
    }

    await writeJson(join(legacyDir, 'cli.latest.flat.json'), [
      { slug: 'supabase-init', type: 'cli-command' },
      { slug: 'category-heading', type: 'category' },
    ])
    for (const service of selfHostingServices) {
      const libPath = REFERENCES[service].libPath
      await writeJson(join(legacyDir, `${libPath}.latest.flat.json`), [
        { slug: 'introduction', type: 'markdown' },
      ])
    }

    const sections = await collectReferenceSections({ legacyDir, newDir })

    expect(sections['javascript-v2']).toEqual(['new-section'])
    expect(sections['javascript-v1']).toEqual(['legacy-section'])
    expect(sections.cli).toEqual(['supabase-init'])
    for (const service of selfHostingServices) {
      expect(sections[REFERENCES[service].libPath]).toEqual(['introduction'])
    }
    expect(Object.keys(sections)).toEqual([...Object.keys(sections)].sort())
  })

  it('writes deterministic JSON sorted by reference key', async () => {
    const root = await makeTempDir()
    const legacyDir = join(root, 'generated')
    const newDir = join(root, 'reference')
    const outputPath = join(root, 'public', 'reference-sections.json')

    for (const sdkId of clientSdkIds) {
      for (const version of REFERENCES[sdkId].versions) {
        const isNewPipeline = SUPPORTS_NEW_REFERENCE_PROCESS.has(`${sdkId}-${version}`)
        const filePath = isNewPipeline
          ? join(newDir, sdkId, version, 'flat.json')
          : join(legacyDir, `${sdkId}.${version}.flat.json`)
        await writeJson(filePath, [{ slug: 'section', type: 'function' }])
      }
    }
    await writeJson(join(legacyDir, 'cli.latest.flat.json'), [
      { slug: 'init', type: 'cli-command' },
    ])
    for (const service of selfHostingServices) {
      const libPath = REFERENCES[service].libPath
      await writeJson(join(legacyDir, `${libPath}.latest.flat.json`), [
        { slug: 'introduction', type: 'markdown' },
      ])
    }

    const sections = await buildReferenceSections({ legacyDir, newDir, outputPath })
    const written = await readFile(outputPath, 'utf-8')

    expect(written).toBe(`${JSON.stringify(sections)}\n`)
  })
})
