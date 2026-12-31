import { symlinkSync } from 'node:fs'
import { join } from 'node:path'
import { beforeAll, describe, expect, test } from 'vitest'

import { commandPath, scratchDir, standIn } from '../../helpers/static.ts'
import {
  scenarios,
  standardDeployment,
  standardUpstream,
  TARGET,
  treeState,
} from '../../helpers/update-fixture.ts'

// `update.sh` fetches the base and the target into temporary directories
// before it touches the deployment. A step of that can fail after git has
// done its part: the disk is full, a directory can't be made. A copy that
// fails halfway leaves a directory that looks like a release with files
// missing, and a merge from it would take those files for removed or new.
// So every step of a fetch has to succeed, or the update stops.
//
// Each case lets one step fail. A stand-in for `cp`, `mkdir`, `mktemp` and
// `git` comes first in PATH and passes every call on to the real command,
// except the one that the case names.

const dir = scratchDir()

const STAND_IN = `#!/bin/sh
# Called as cp, mkdir, mktemp or git. Fails the one call that SNAPSHOT_FAULT
# names and passes every other call on.
fail() {
    echo 'injected snapshot failure' >&2
    exit 1
}
case "\${0##*/}" in
    cp)
        case "$SNAPSHOT_FAULT:$1:$3" in
            target-copy*:-rf:*/target/|base-copy*:-rf:*/base/)
                # A copy that stops halfway: all files but one arrive.
                "$REAL_CP" "$@" || exit $?
                case "$SNAPSHOT_FAULT" in
                    target-copy-file) rm -f "$3/new-only.txt" ;;
                    target-copy*) rm -f "$3/upgrades.json" ;;
                    base-copy*) rm -f "$3/docker-compose.yml" ;;
                esac
                fail ;;
        esac
        exec "$REAL_CP" "$@" ;;
    mkdir)
        case "$SNAPSHOT_FAULT:$1:$2" in
            target-mkdir:-p:*/target|base-mkdir:-p:*/base) fail ;;
        esac
        exec "$REAL_MKDIR" "$@" ;;
    mktemp)
        case "$SNAPSHOT_FAULT:$2" in
            mktemp:*/fetch.XXXXXX) fail ;;
        esac
        exec "$REAL_MKTEMP" "$@" ;;
    git)
        # git -C <directory> <command> <argument>
        case "$SNAPSHOT_FAULT:$3:$4" in
            git-config:config:core.sparseCheckout|git-rev-parse:rev-parse:HEAD) fail ;;
        esac
        exec "$REAL_GIT" "$@" ;;
esac
exit 1
`
const COMMANDS = ['cp', 'mkdir', 'mktemp', 'git']

interface Fault {
  /** The value of SNAPSHOT_FAULT. */
  mode: string
  fault: string
  args: string[]
}

const FAULTS: Fault[] = [
  {
    // Without --yes: a target without its manifest would look like a release
    // with no manual step, and the update would go on without asking.
    mode: 'target-copy-gate',
    fault: 'the copy of the target fails and leaves no upgrades.json, in a run that would ask',
    args: [],
  },
  {
    mode: 'target-copy-file',
    fault: 'the copy of the target fails and leaves one file out',
    args: ['--yes'],
  },
  {
    mode: 'base-copy',
    fault: 'the copy of the base fails and leaves no docker-compose.yml',
    args: ['--yes'],
  },
  {
    mode: 'target-copy-dry',
    fault: 'the copy of the target fails in a dry run',
    args: ['--dry-run'],
  },
  { mode: 'base-copy-dry', fault: 'the copy of the base fails in a dry run', args: ['--dry-run'] },
  { mode: 'target-mkdir', fault: 'the directory for the target cannot be made', args: ['--yes'] },
  { mode: 'base-mkdir', fault: 'the directory for the base cannot be made', args: ['--yes'] },
  { mode: 'mktemp', fault: 'the directory to fetch into cannot be made', args: ['--yes'] },
  { mode: 'git-config', fault: 'git cannot be set up for a sparse checkout', args: ['--yes'] },
  {
    mode: 'git-rev-parse',
    fault: 'git cannot tell which commit it fetched',
    args: ['--yes'],
  },
]

async function prepare() {
  const stubs = join(dir(), 'stand-ins')
  standIn(stubs, 'fault', STAND_IN)
  const real: Record<string, string> = {}
  for (const name of COMMANDS) {
    symlinkSync('fault', join(stubs, name))
    real[`REAL_${name.toUpperCase()}`] = await commandPath(name)
  }
  return { upstream: await standardUpstream(join(dir(), 'upstream')), stubs, real }
}

type Prepared = Awaited<ReturnType<typeof prepare>>

async function updateWith({ mode, args }: Fault, { upstream, stubs, real }: Prepared) {
  const deployment = await standardDeployment(join(dir(), mode), upstream)
  const before = treeState(deployment.dir)
  const run = await deployment.update(['--to', TARGET, ...args], {
    stubs,
    env: { ...real, SNAPSHOT_FAULT: mode },
  })
  return { run, before, after: treeState(deployment.dir) }
}

const scenario = scenarios(
  prepare,
  Object.fromEntries(
    FAULTS.map((fault) => [fault.mode, (prepared: Prepared) => updateWith(fault, prepared)])
  )
)

// The names are built here: a value that Vitest puts into a name for
// `describe.for` is cut short, and two of these start alike.
for (const { mode, fault } of FAULTS) {
  describe(`${mode}: ${fault}`, () => {
    let result: Awaited<ReturnType<typeof updateWith>>

    beforeAll(async () => {
      result = await scenario[mode]()
    })

    // Without this line the run would have stopped for another reason.
    test('the step fails as planned', () => {
      expect(result.run.output).toContain('injected snapshot failure')
    })

    test('the update stops with status 1 and says that it could not fetch', () => {
      expect(result.run.code).toBe(1)
      expect(result.run.output).toContain('Could not fetch')
    })

    test('the deployment is as it was', () => {
      expect(result.after).toEqual(result.before)
    })
  })
}
