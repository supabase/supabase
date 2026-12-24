import { promises as fs } from 'node:fs'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { GuideModelLoader } from './guideModelLoader'

async function loadChecksum(fileContent: string) {
  vi.spyOn(fs, 'readFile').mockResolvedValueOnce(fileContent)
  return (await GuideModelLoader.fromFs('test.mdx')).unwrap().checksum
}

describe('GuideModelLoader checksum', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('changes only when the guide content changes', async () => {
    const original = await loadChecksum('# Upgrading\n\nOpen Infrastructure settings.')
    const unchanged = await loadChecksum('# Upgrading\n\nOpen Infrastructure settings.')
    const edited = await loadChecksum('# Upgrading\n\nOpen General settings.')

    expect(original).toBeTruthy()
    expect(unchanged).toBe(original)
    expect(edited).not.toBe(original)
  })
})
