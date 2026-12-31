import { join } from 'node:path'
import { beforeAll, describe, expect, test } from 'vitest'

import { scratchDir } from '../../helpers/static.ts'
import {
  type Deployment,
  MALFORMED,
  standardDeployment,
  standardUpstream,
  treeState,
  type UpdateRun,
} from '../../helpers/update-fixture.ts'

// `upgrades.json` of the target tells `update.sh` at which releases to stop
// and ask. Which entries a run shows is checked where the runs are:
// `apply.test.ts` and `refs.test.ts`. Here: a manifest that can't be read.

const dir = scratchDir()

describe('a target whose upgrades.json is not a JSON object', () => {
  let deployment: Deployment
  let before: Record<string, string>
  let run: UpdateRun

  beforeAll(async () => {
    const upstream = await standardUpstream(join(dir(), 'upstream'))
    deployment = await standardDeployment(join(dir(), 'malformed'), upstream)
    before = treeState(deployment.dir)
    run = await deployment.update(['--to', MALFORMED, '--yes'])
  })

  // Without the manifest the script can't know whether the update needs a
  // manual step, so it must not go on as if there were none.
  test('the update is refused with an error, not ended like an update with conflicts', () => {
    expect(run.code).toBe(1)
    expect(run.output).toContain('not a valid JSON object')
  })

  test('nothing is written: no key in .env, no backup, the stamp as it was', () => {
    expect(deployment.read('.env')).not.toContain('NEW_KEY')
    expect(deployment.exists('backups')).toBe(false)
    expect(treeState(deployment.dir)).toEqual(before)
  })
})
