import { mkdir, rm, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

import { stackDir } from './env.ts'
import { onCleanup, uniqueName } from './names.ts'

/**
 * Writes a throwaway Edge Function into the stack's `volumes/functions` and
 * returns its name. The function is served at `/functions/v1/<name>` and is
 * removed when the test file ends.
 *
 * Docker tier: the stack's files must be on this host, so a test that calls
 * this needs `need.docker()`. The first request to a new function starts its
 * worker, which can take a few seconds.
 */
export async function createFunction(label: string, source: string): Promise<string> {
  const name = uniqueName(label)
  const dir = join(stackDir, 'volumes', 'functions', name)
  onCleanup(`function ${name}`, () => rm(dir, { recursive: true, force: true }))
  await mkdir(dir)
  await writeFile(join(dir, 'index.ts'), source)
  return name
}
