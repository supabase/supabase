import { rmSync } from 'node:fs'
import { join } from 'node:path'
import { beforeAll, describe, expect, test } from 'vitest'

import { scratchDir } from '../../helpers/static.ts'
import {
  BASE,
  type Deployment,
  scenarios,
  stampedRef,
  standardDeployment,
  standardUpstream,
  TARGET,
  treeState,
  type UpdateRun,
  USER_ENV,
} from '../../helpers/update-fixture.ts'

// Where the two ends of an update come from. The target is `--to`, or the
// newest release tag of the repository. The base is the stamp that the last
// update or `setup.sh` wrote, or `--from`.

const dir = scratchDir()

const scenario = scenarios(() => standardUpstream(join(dir(), 'upstream')), {
  async defaultTarget(upstream) {
    const deployment = await standardDeployment(join(dir(), 'default-target'), upstream)
    return { deployment, run: await deployment.update(['--yes']) }
  },
  async from(upstream) {
    const deployment = await standardDeployment(join(dir(), 'from'), upstream)
    rmSync(deployment.path('.supabase-version'))
    return { deployment, run: await deployment.update(['--from', BASE, '--to', TARGET, '--yes']) }
  },
  async noStamp(upstream) {
    const deployment = await standardDeployment(join(dir(), 'no-stamp'), upstream)
    rmSync(deployment.path('.supabase-version'))
    const before = treeState(deployment.dir)
    // No --yes: the report asks nothing.
    return { deployment, before, run: await deployment.update(['--to', TARGET]) }
  },
})

describe('without --to', () => {
  let deployment: Deployment
  let run: UpdateRun

  beforeAll(async () => {
    ;({ deployment, run } = await scenario.defaultTarget())
  })

  // The repository has a third tag, which is not a release tag.
  test('the target is the newest release tag', () => {
    expect(run.code).toBe(0)
    expect(run.output).toContain(`Latest release tag: ${TARGET}`)
  })

  test('the update is applied and stamped with that tag', () => {
    expect(stampedRef(deployment)).toBe(TARGET)
    expect(deployment.read('.env')).toContain('\nNEW_KEY=new-default\n')
  })
})

describe('--from, for a deployment without a stamp', () => {
  let deployment: Deployment
  let run: UpdateRun

  beforeAll(async () => {
    ;({ deployment, run } = await scenario.from())
  })

  test('the update is a real one, not a report', () => {
    expect(run.code).toBe(0)
    expect(run.output).not.toContain('REPORT-ONLY')
  })

  test('the update is applied and the stamp is written', () => {
    expect(deployment.read('.env')).toContain('\nNEW_KEY=new-default\n')
    expect(stampedRef(deployment)).toBe(TARGET)
  })
})

describe('without a stamp and without --from', () => {
  let deployment: Deployment
  let before: Record<string, string>
  let run: UpdateRun

  beforeAll(async () => {
    ;({ deployment, before, run } = await scenario.noStamp())
  })

  test('the run only reports, and exits with status 0', () => {
    expect(run.code).toBe(0)
    expect(run.output).toContain('REPORT-ONLY')
  })

  test('nothing is written: no key in .env, no backup, no other file', () => {
    expect(deployment.read('.env')).toBe(USER_ENV)
    expect(deployment.exists('backups')).toBe(false)
    expect(treeState(deployment.dir)).toEqual(before)
  })

  // Without a base the window has no lower end, so the entry of the base's
  // own version is shown too: better one entry too many than one too few.
  test.for(['Breaking changes / required manual steps', '[1.0.0]', '[0.9.0]'])(
    'the report still shows the steps of the releases: %s',
    (text) => {
      expect(run.output).toContain(text)
    }
  )
})
