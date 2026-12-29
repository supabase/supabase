import { join } from 'node:path'
import { beforeAll, describe, expect, test } from 'vitest'

import { scratchDir } from '../../helpers/static.ts'
import {
  BASE,
  COMPOSE_TARGET,
  scenarios,
  stampedRef,
  standardDeployment,
  standardUpstream,
  TARGET,
} from '../../helpers/update-fixture.ts'

// After a conflict, `update.sh` keeps no state of its own: the markers in the
// files are the state. While they are there, a run stops before it changes
// anything. Once the user has resolved them, one command records the update:
// `--from <target> --to <target>`, which merges nothing and writes the stamp.

const dir = scratchDir()

const RECORD = ['--from', TARGET, '--to', TARGET]
const RECORD_COMMAND = `sh update.sh ${RECORD.join(' ')}`

// A resolution that keeps the user's image. It is neither the base nor the
// target, so a merge from the old base would bring the conflict back.
const RESOLVED = COMPOSE_TARGET.replace('studio:NEW', 'studio:USER-PINNED')

const scenario = scenarios(() => standardUpstream(join(dir(), 'upstream')), {
  // One deployment, taken through the steps of a user. What each step left
  // behind is read right after it.
  async finish(upstream) {
    const deployment = await standardDeployment(join(dir(), 'finish'), upstream, {
      conflict: true,
    })
    const compose = () => deployment.read('docker-compose.yml')

    const conflicted = await deployment.update(['--to', TARGET, '--yes'])
    const withMarkers = compose()

    const rerun = { run: await deployment.update(['--to', TARGET, '--yes']), compose: compose() }
    const early = {
      run: await deployment.update([...RECORD, '--yes']),
      stamp: stampedRef(deployment),
      backups: deployment.backups().length,
    }

    deployment.write('docker-compose.yml', RESOLVED)
    const recorded = {
      run: await deployment.update([...RECORD, '--yes']),
      compose: compose(),
      stamp: stampedRef(deployment),
    }
    return { conflicted, withMarkers, rerun, early, recorded }
  },
})

describe('finishing an update after a conflict', () => {
  let finish: Awaited<ReturnType<typeof scenario.finish>>

  beforeAll(async () => {
    finish = await scenario.finish()
  })

  test('the run with the conflict prints the command that records the update', () => {
    expect(finish.conflicted.code).toBe(2)
    expect(finish.conflicted.output).toContain(RECORD_COMMAND)
  })

  describe('while the markers are in the file', () => {
    test('the same update again is refused', () => {
      expect(finish.rerun.run.code).toBe(1)
    })

    // A second merge would put markers inside the markers.
    test('the refused run leaves the file with the conflict as it is', () => {
      expect(finish.rerun.compose).toBe(finish.withMarkers)
    })

    test('the refused run names the file and prints the command that records the update', () => {
      expect(finish.rerun.run.output).toContain('\n    docker-compose.yml\n')
      expect(finish.rerun.run.output).toContain(RECORD_COMMAND)
    })

    test('the command that records the update is refused too', () => {
      expect(finish.early.run.code).toBe(1)
    })

    test('the stamp is not advanced', () => {
      expect(finish.early.stamp).toBe(BASE)
    })

    test('the refused runs take no backup', () => {
      expect(finish.early.backups).toBe(1)
    })
  })

  describe('after the user resolved the conflict', () => {
    test('the command that records the update exits with status 0', () => {
      expect(finish.recorded.run.code).toBe(0)
    })

    test('the resolution of the user is left as it is', () => {
      expect(finish.recorded.compose).toBe(RESOLVED)
    })

    test('the stamp is advanced to the release', () => {
      expect(finish.recorded.stamp).toBe(TARGET)
    })

    // The window of that run is empty: the base is the target.
    test('the steps of the release are not shown again', () => {
      expect(finish.recorded.run.output).not.toContain('[1.1.0]')
    })
  })
})
