import fs from 'fs/promises'
import os from 'os'
import path from 'path'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { callRoute } from '@/tests/lib/server-route'

type CountRoute = typeof import('@/routes/api/platform/projects/$ref/content/count').Route

describe('/api/platform/projects/$ref/content/count', () => {
  let tempDir: string
  let Route: CountRoute

  beforeEach(async () => {
    tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'studio-content-count-test-'))
    vi.resetModules()
    vi.stubEnv('SNIPPETS_MANAGEMENT_FOLDER', tempDir)
    ;({ Route } = await import('@/routes/api/platform/projects/$ref/content/count'))
  })

  afterEach(async () => {
    vi.unstubAllEnvs()
    await fs.rm(tempDir, { recursive: true, force: true })
  })

  it('counts snippets matching the name in every folder, split by visibility', async () => {
    await fs.mkdir(path.join(tempDir, 'Reports'))
    await fs.writeFile(path.join(tempDir, 'Monthly report.sql'), 'select 1;', 'utf-8')
    await fs.writeFile(path.join(tempDir, 'Reports', 'Weekly report.sql'), 'select 2;', 'utf-8')
    await fs.writeFile(path.join(tempDir, 'Active users.sql'), 'select 3;', 'utf-8')

    const response = await callRoute(
      Route,
      new Request(
        'http://localhost/api/platform/projects/default/content/count?type=sql&name=report'
      ),
      { ref: 'default' }
    )

    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({ shared: 0, favorites: 0, private: 2 })
  })
})
