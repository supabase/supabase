import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { beforeAll, describe, expect, test } from 'vitest'

import { scratchDir } from '../../helpers/static.ts'
import {
  BASE,
  COMPOSE_TARGET,
  EDITED,
  MALFORMED,
  MERGED,
  scenarios,
  stampedRef,
  standardDeployment,
  standardUpstream,
  TARGET,
  treeState,
  type Upstream,
  USER_FILES,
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

const HELLO = 'volumes/functions/hello/index.ts'
const KONG = 'volumes/api/kong.yml'
const SEED = 'volumes/snippets/seed.sql'

// A file that git can't merge line by line. Both releases have it, with
// different content, and the user has a third version.
const BINARY = 'binary.dat'
const binary = (text: string) => Buffer.from(`\0${text}\n`)

// The update that leaves a file unmerged, then the command that records it.
// `fixed` is what the user made of the file in between, if anything.
async function unmergeable(upstream: Upstream, name: string, fixed?: Buffer) {
  const deployment = await standardDeployment(join(dir(), name), upstream)
  const file = () => readFileSync(deployment.path(BINARY))
  deployment.write(BINARY, binary('local'))

  const update = await deployment.update(['--to', TARGET, '--yes'])
  const afterUpdate = { file: file(), stamp: stampedRef(deployment) }

  if (fixed !== undefined) deployment.write(BINARY, fixed)
  const record = await deployment.update([...RECORD, '--yes'])
  return { update, afterUpdate, record, file: file(), stamp: stampedRef(deployment) }
}

const releases = () =>
  standardUpstream(join(dir(), 'upstream'), {
    base: { [BINARY]: binary('base') },
    target: { [BINARY]: binary('target') },
  })

const scenario = scenarios(releases, {
  // One deployment, taken through the steps of a user. What each step left
  // behind is read right after it.
  async finish(upstream) {
    const deployment = await standardDeployment(join(dir(), 'finish'), upstream, {
      conflict: true,
    })
    const compose = () => deployment.read('docker-compose.yml')

    const backups = () => treeState(deployment.path('backups'))

    const conflicted = await deployment.update(['--to', TARGET, '--yes'])
    const withMarkers = compose()
    const firstBackup = backups()

    const rerun = { run: await deployment.update(['--to', TARGET, '--yes']), compose: compose() }
    const otherTarget = await deployment.update(['--to', MALFORMED, '--yes'])
    const early = {
      run: await deployment.update([...RECORD, '--yes']),
      stamp: stampedRef(deployment),
      backups: backups(),
    }

    deployment.write('docker-compose.yml', RESOLVED)
    const beforeDryRun = treeState(deployment.dir)
    const dryRun = {
      run: await deployment.update([...RECORD, '--dry-run']),
      before: beforeDryRun,
      after: treeState(deployment.dir),
      stamp: stampedRef(deployment),
    }
    const recorded = {
      run: await deployment.update([...RECORD, '--yes']),
      compose: compose(),
      stamp: stampedRef(deployment),
      hello: deployment.read(HELLO),
    }
    return { conflicted, withMarkers, firstBackup, rerun, otherTarget, early, dryRun, recorded }
  },

  unmergeableFixed: (upstream) => unmergeable(upstream, 'unmergeable-fixed', binary('resolved')),
  unmergeableLeft: (upstream) => unmergeable(upstream, 'unmergeable-left'),

  // Lines that look like a part of a conflict and are none of `update.sh`:
  // in a file of the release that the user edited, and in a file under a
  // path that belongs to the user.
  async otherMarkers(upstream) {
    const deployment = await standardDeployment(join(dir(), 'other-markers'), upstream)
    const kong = `${EDITED[KONG]}<<<<<<< HEAD\n=======\n>>>>>>> branch\n`
    const seed = `<<<<<<< yours (${SEED})\n${USER_FILES[SEED]}=======\n>>>>>>> new (${TARGET})\n`
    deployment.write(KONG, kong)
    deployment.write(SEED, seed)
    const run = await deployment.update(['--to', TARGET, '--yes'])
    const left = { kong: deployment.read(KONG) === kong, seed: deployment.read(SEED) === seed }
    return { run, left, stamp: stampedRef(deployment) }
  },

  // The file with the conflict, saved by an editor that writes CRLF line ends.
  async crlf(upstream) {
    const deployment = await standardDeployment(join(dir(), 'crlf'), upstream, { conflict: true })
    await deployment.update(['--to', TARGET, '--yes'])
    const withCrlf = deployment.read('docker-compose.yml').replaceAll('\n', '\r\n')
    deployment.write('docker-compose.yml', withCrlf)
    const run = await deployment.update(['--to', TARGET, '--yes'])
    return { run, unchanged: deployment.read('docker-compose.yml') === withCrlf }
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

    // The release in the command is the one the markers name, whatever
    // release the refused run was for.
    test('an update to another target is refused, and the command names the release of the conflict', () => {
      expect(finish.otherTarget.code).toBe(1)
      const commands = finish.otherTarget.output.split('\n').filter((line) => /--from /.test(line))
      expect(commands).toEqual([`WARNING:     ${RECORD_COMMAND}`])
    })

    test('the command that records the update is refused too', () => {
      expect(finish.early.run.code).toBe(1)
    })

    test('the stamp is not advanced', () => {
      expect(finish.early.stamp).toBe(BASE)
    })

    test('the refused runs take no backup', () => {
      // The name of an archive has the time to the second, so a count alone
      // would miss one that was written over the first.
      expect(Object.keys(finish.firstBackup)).toHaveLength(1)
      expect(finish.early.backups).toEqual(finish.firstBackup)
    })
  })

  describe('after the user resolved the conflict', () => {
    test('the command that records the update writes nothing with --dry-run', () => {
      expect(finish.dryRun.run.code).toBe(0)
      expect(finish.dryRun.after).toEqual(finish.dryRun.before)
      expect(finish.dryRun.stamp).toBe(BASE)
    })

    test('the command that records the update exits with status 0', () => {
      expect(finish.recorded.run.code).toBe(0)
    })

    test('the resolution of the user is left as it is', () => {
      expect(finish.recorded.compose).toBe(RESOLVED)
    })

    test('a file that the first run merged is left as it is', () => {
      expect(finish.recorded.hello).toBe(MERGED[HELLO])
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

describe('a file that git cannot merge, changed by the user and by the release', () => {
  let fixed: Awaited<ReturnType<typeof scenario.unmergeableFixed>>
  let left: Awaited<ReturnType<typeof scenario.unmergeableLeft>>

  beforeAll(async () => {
    fixed = await scenario.unmergeableFixed()
    left = await scenario.unmergeableLeft()
  })

  test('the update exits with status 2 and lists the file as one it could not merge', () => {
    expect(fixed.update.code).toBe(2)
    const listed = fixed.update.output.split('Files git could not merge')[1] ?? ''
    expect(listed).toContain(`\n    ${BINARY}\n`)
  })

  test("the update leaves the user's file and the stamp as they are", () => {
    expect(fixed.afterUpdate.file.equals(binary('local'))).toBe(true)
    expect(fixed.afterUpdate.stamp).toBe(BASE)
  })

  test('the update prints the command that records it', () => {
    expect(fixed.update.output).toContain(RECORD_COMMAND)
  })

  test('after the user fixed the file, the command records the update and leaves the file as it is', () => {
    expect(fixed.record.code).toBe(0)
    expect(fixed.stamp).toBe(TARGET)
    expect(fixed.file.equals(binary('resolved'))).toBe(true)
  })

  // Such a file has no markers, so nothing tells `update.sh` whether the
  // user dealt with it. The command that records the update is the user's
  // word that they did.
  test('the command also records the update when the file is as it was', () => {
    expect(left.record.code).toBe(0)
    expect(left.stamp).toBe(TARGET)
    expect(left.file.equals(binary('local'))).toBe(true)
  })
})

describe('lines that look like a conflict and are not one of update.sh', () => {
  let other: Awaited<ReturnType<typeof scenario.otherMarkers>>

  beforeAll(async () => {
    other = await scenario.otherMarkers()
  })

  // A line of `=======` is ordinary text in a Markdown file, and other tools
  // write `<<<<<<<` lines with labels of their own.
  test('an update is not refused for them, and is recorded', () => {
    expect(other.run.code).toBe(0)
    expect(other.stamp).toBe(TARGET)
  })

  test('in a file of the release that the release did not change, they stay as they are', () => {
    expect(other.left.kong).toBe(true)
  })

  // Even with the labels of `update.sh`: the file is not one it merges.
  test('in a file under a path of the user, they stay as they are', () => {
    expect(other.left.seed).toBe(true)
  })
})

describe('a file with a conflict that was saved with CRLF line ends', () => {
  let crlf: Awaited<ReturnType<typeof scenario.crlf>>

  beforeAll(async () => {
    crlf = await scenario.crlf()
  })

  test('the next update is still refused, and leaves the file as it is', () => {
    expect(crlf.run.code).toBe(1)
    expect(crlf.unchanged).toBe(true)
  })

  test('the command it prints names the release, without the carriage return', () => {
    const commands = crlf.run.output.split('\n').filter((line) => /--from /.test(line))
    expect(commands).toEqual([`WARNING:     ${RECORD_COMMAND}`])
  })
})
