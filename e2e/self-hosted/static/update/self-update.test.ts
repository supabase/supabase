import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { beforeAll, describe, expect, test } from 'vitest'

import { dockerDir, scratchDir } from '../../helpers/static.ts'
import {
  createUpstream,
  type Deployment,
  layDown,
  type UpdateRun,
} from '../../helpers/update-fixture.ts'

// `update.sh` is a file of the release too. A shell reads a script while it
// runs it, so the running script is never written: when the release has
// another version, that one is put next to it as `update.sh.dist`.

const dir = scratchDir()

const RELEASE = 'self-hosted/v2.0.0'
const OTHER_SCRIPT = '#!/bin/sh\necho THIS-IS-THE-NEW-UPDATE-SH\n'
const scriptUnderTest = () => readFileSync(join(dockerDir, 'update.sh'), 'utf8')

describe('a release with another update.sh', () => {
  let deployment: Deployment
  let run: UpdateRun

  beforeAll(async () => {
    const upstream = await createUpstream(join(dir(), 'upstream'), [
      {
        name: 'release',
        tag: RELEASE,
        files: {
          'docker-compose.yml': 'services:\n  db:\n    image: x\n',
          '.env.example': 'KEEP=1\n',
          'update.sh': OTHER_SCRIPT,
        },
      },
    ])
    // The deployment is at that release already, with the script under test.
    deployment = await layDown(join(dir(), 'deployment'), upstream, RELEASE)
    deployment.write('.env', 'KEEP=1\n')
    deployment.write('.supabase-version', `ref=${RELEASE}\n`)
    run = await deployment.update(['--to', RELEASE, '--yes'])
  })

  test('the run exits with status 0', () => {
    expect(run.code).toBe(0)
  })

  // Not replaced, not merged, and so without a marker.
  test('the running script is left as it is, byte for byte', () => {
    expect(deployment.read('update.sh') === scriptUnderTest()).toBe(true)
  })

  test("the release's script is put next to it as update.sh.dist", () => {
    expect(deployment.read('update.sh.dist')).toBe(OTHER_SCRIPT)
  })

  test('the summary names update.sh.dist', () => {
    expect(run.output).toContain('update.sh.dist')
  })
})
