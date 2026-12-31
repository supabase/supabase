import { existsSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { beforeAll, describe, expect, test } from 'vitest'

import { commandPath, scratchDir, standIn } from '../../helpers/static.ts'
import {
  BASE,
  createUpstream,
  type Deployment,
  layDown,
  scenarios,
  stampedRef,
  standardDeployment,
  standardUpstream,
  TARGET,
  treeState,
  type UpdateRun,
  type Upstream,
  USER_ENV,
} from '../../helpers/update-fixture.ts'

// Where the two ends of an update come from. The target is `--to`, or the
// newest release tag of the repository. The base is the stamp that the last
// update or `setup.sh` wrote, or `--from`.
//
// What a run writes into the stamp is the base of the next update. A release
// tag is recorded by its name. Anything else, such as a branch, is recorded
// as the commit that was fetched: a branch moves, and an update that merged
// from its new tip would take the lines of the last update for edits of the
// user.

const dir = scratchDir()

const RELEASE = 'self-hosted/v1.0.0'
const studio = (tag: string) => `services:\n  studio:\n    image: supabase/studio:${tag}\n`
const COMPOSE = 'docker-compose.yml'

// A repository of its own for a case, with one commit, and a deployment at
// that commit. `tag` makes the commit a release.
async function oneCommit(name: string, tag?: string) {
  const upstream = await createUpstream(join(dir(), `${name}-upstream`), [])
  const files = { [COMPOSE]: studio('A'), '.env.example': 'KEEP=1\n' }
  const first = await upstream.add({ name: 'first', tag, files })
  const deployment = await layDown(join(dir(), name), upstream, first)
  deployment.write('.env', 'KEEP=1\n')
  deployment.write('.supabase-version', `ref=${tag ?? first}\n`)
  return { upstream, deployment }
}

const change = (upstream: Upstream, tag: string, branch?: string) =>
  upstream.add({ name: tag, branch, files: { [COMPOSE]: studio(tag) } })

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

  // The full name of the tag, as `git ls-remote` prints it.
  async fullTagName(upstream) {
    const deployment = await standardDeployment(join(dir(), 'full-tag-name'), upstream)
    const run = await deployment.update(['--to', `refs/tags/${TARGET}`, '--yes'])
    return { run, stamp: stampedRef(deployment) }
  },

  // Two updates to a branch, which gets a commit in between.
  async branch() {
    const { upstream, deployment } = await oneCommit('branch', RELEASE)
    const commitB = await change(upstream, 'B', 'edge')
    const first = await deployment.update(['--to', 'edge', '--yes'])
    const afterFirst = { compose: deployment.read(COMPOSE), stamp: stampedRef(deployment) }
    const commitC = await change(upstream, 'C')
    const second = await deployment.update(['--to', 'edge', '--yes'])
    const afterSecond = { compose: deployment.read(COMPOSE), stamp: stampedRef(deployment) }
    return { commitB, commitC, first, afterFirst, second, afterSecond }
  },

  // A repository without a release tag: `update.sh` falls back to `master`.
  async noReleaseTag() {
    const { upstream, deployment } = await oneCommit('no-release-tag')
    const tip = await change(upstream, 'B')
    const run = await deployment.update(['--yes'])
    return { tip, run, compose: deployment.read(COMPOSE), stamp: stampedRef(deployment) }
  },

  // The tags can't be listed, as when the network is down: git fails for
  // `ls-remote` only. The default branch has a commit after the release.
  async tagLookupFails() {
    const { upstream, deployment } = await oneCommit('tag-lookup-fails', RELEASE)
    await change(upstream, 'UNRELEASED')
    const stubs = join(dir(), 'stand-ins')
    const reached = join(dir(), 'tag-lookup-reached')
    const script = `#!/bin/sh
if [ "$1" = ls-remote ]; then
    : > "$LOOKUP_REACHED"
    exit 128
fi
exec "$REAL_GIT" "$@"
`
    standIn(stubs, 'git', script)
    const before = treeState(deployment.dir)
    const run = await deployment.update(['--yes'], {
      stubs,
      env: { REAL_GIT: await commandPath('git'), LOOKUP_REACHED: reached },
    })
    return {
      run,
      reached: existsSync(reached),
      before,
      after: treeState(deployment.dir),
      compose: deployment.read(COMPOSE),
    }
  },
})

describe('without --to', () => {
  let deployment: Deployment
  let run: UpdateRun

  beforeAll(async () => {
    ;({ deployment, run } = await scenario.defaultTarget())
  })

  // The repository has a third tag, which sorts after the two releases and
  // is not a release tag.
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

describe('--to with the full name of a release tag', () => {
  let full: Awaited<ReturnType<typeof scenario.fullTagName>>

  beforeAll(async () => {
    full = await scenario.fullTagName()
  })

  test('the update is applied, and the stamp is the name as it was given', () => {
    expect(full.run.code).toBe(0)
    expect(full.stamp).toBe(`refs/tags/${TARGET}`)
  })

  // The window is computed from the version in the name, so the entry of the
  // base is left out, as for the short name.
  test.for([
    ['[1.0.0]', true],
    ['[0.9.0]', false],
    ['cannot compute an exact update window', false],
  ] as const)('the output has %s: %s', ([text, shown]) => {
    expect(full.run.output.includes(text)).toBe(shown)
  })
})

describe('--to with a branch', () => {
  let branch: Awaited<ReturnType<typeof scenario.branch>>

  beforeAll(async () => {
    branch = await scenario.branch()
  })

  test('the update is applied', () => {
    expect(branch.first.code).toBe(0)
    expect(branch.afterFirst.compose).toBe(studio('B'))
  })

  test('the stamp is the commit that was fetched, not the name of the branch', () => {
    expect(branch.afterFirst.stamp).toBe(branch.commitB)
  })

  // With the name in the stamp, the base of this update would be the new tip
  // of the branch, and the line of the first update would stay.
  test('after the branch moved, the next update applies its new commit', () => {
    expect(branch.second.code).toBe(0)
    expect(branch.afterSecond.compose).toBe(studio('C'))
    expect(branch.afterSecond.stamp).toBe(branch.commitC)
  })
})

describe('without --to, for a repository without a release tag', () => {
  let none: Awaited<ReturnType<typeof scenario.noReleaseTag>>

  beforeAll(async () => {
    none = await scenario.noReleaseTag()
  })

  test('the target is master, with a warning', () => {
    expect(none.run.code).toBe(0)
    expect(none.run.output).toContain("targeting 'master'")
    expect(none.compose).toBe(studio('B'))
  })

  test('the stamp is the commit of master that was fetched', () => {
    expect(none.stamp).toBe(none.tip)
  })
})

describe('without --to, when the tags of the repository cannot be listed', () => {
  let failed: Awaited<ReturnType<typeof scenario.tagLookupFails>>

  beforeAll(async () => {
    failed = await scenario.tagLookupFails()
  })

  test('the update stops with an error that says so', () => {
    expect(failed.reached, 'the stand-in for git was asked for the tags').toBe(true)
    expect(failed.run.code).toBe(1)
    expect(failed.run.output).toContain('Could not reach')
  })

  // Not the same as a repository without a release tag: the default branch
  // must not be installed in place of a release that could not be looked up.
  test('the default branch is not installed: no file changes, no backup, the stamp as it was', () => {
    expect(failed.compose).toBe(studio('A'))
    expect(failed.after).toEqual(failed.before)
  })
})
