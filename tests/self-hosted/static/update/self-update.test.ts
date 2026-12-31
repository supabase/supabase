import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { beforeAll, describe, expect, test } from 'vitest'

import { dockerDir, scratchDir } from '../../helpers/static.ts'
import {
  COMPOSE_TARGET,
  createUpstream,
  type Deployment,
  layDown,
  scenarios,
  standardDeployment,
  standardUpstream,
  TARGET,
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

// The same in the middle of other work: an update that merges files, with
// and without a conflict, and the run that records a resolved one.

const MOVE = 'mv update.sh.dist update.sh'

// The running script as it is now, and the copy of the release's one.
function scripts(deployment: Deployment) {
  return {
    running: deployment.read('update.sh') === scriptUnderTest(),
    staged: deployment.exists('update.sh.dist') ? deployment.read('update.sh.dist') : null,
  }
}

const scenario = scenarios(
  () => standardUpstream(join(dir(), 'releases'), { target: { 'update.sh': OTHER_SCRIPT } }),
  {
    async clean(upstream) {
      const deployment = await standardDeployment(join(dir(), 'clean'), upstream)
      const run = await deployment.update(['--to', TARGET, '--yes'])
      return { run, ...scripts(deployment) }
    },
    async conflict(upstream) {
      const deployment = await standardDeployment(join(dir(), 'conflict'), upstream, {
        conflict: true,
      })
      const update = await deployment.update(['--to', TARGET, '--yes'])
      const afterUpdate = scripts(deployment)
      deployment.write('docker-compose.yml', COMPOSE_TARGET)
      const record = await deployment.update(['--from', TARGET, '--to', TARGET, '--yes'])
      return { update, afterUpdate, record, afterRecord: scripts(deployment) }
    },
  }
)

describe('an update to a release with another update.sh', () => {
  let clean: Awaited<ReturnType<typeof scenario.clean>>
  let conflict: Awaited<ReturnType<typeof scenario.conflict>>

  beforeAll(async () => {
    clean = await scenario.clean()
    conflict = await scenario.conflict()
  })

  test('without a conflict: the script is put next to the running one, and the output names the command that swaps them', () => {
    expect(clean.run.code).toBe(0)
    expect({ running: clean.running, staged: clean.staged }).toEqual({
      running: true,
      staged: OTHER_SCRIPT,
    })
    expect(clean.run.output).toContain(MOVE)
  })

  test('with a conflict: the same', () => {
    expect(conflict.update.code).toBe(2)
    expect(conflict.afterUpdate).toEqual({ running: true, staged: OTHER_SCRIPT })
    expect(conflict.update.output).toContain(MOVE)
  })

  // The run that records the update is made by the script that ran the
  // update, so it has to be the old one still.
  test('the run that records the resolved update: the same', () => {
    expect(conflict.record.code).toBe(0)
    expect(conflict.afterRecord).toEqual({ running: true, staged: OTHER_SCRIPT })
    expect(conflict.record.output).toContain(MOVE)
  })
})
