import { join } from 'node:path'
import { beforeAll, describe, expect, test } from 'vitest'

import { scratchDir } from '../../helpers/static.ts'
import {
  backupEntries,
  BASE,
  COMPOSE_TARGET,
  type Deployment,
  MERGED,
  scenarios,
  standardDeployment,
  standardUpstream,
  TARGET,
  treeState,
  type UpdateRun,
  USER_ENV,
  USER_FILES,
} from '../../helpers/update-fixture.ts'

// `update.sh` merges a newer release into a deployment: a three-way merge
// per file of the release, new keys appended to `.env`, and nothing else
// touched. Each group below has a deployment of its own, in which the update
// ran once.

const dir = scratchDir()

const scenario = scenarios(() => standardUpstream(join(dir(), 'upstream')), {
  async conflict(upstream) {
    const deployment = await standardDeployment(join(dir(), 'conflict'), upstream, {
      conflict: true,
    })
    return { deployment, run: await deployment.update(['--to', TARGET, '--yes']) }
  },
  async clean(upstream) {
    const deployment = await standardDeployment(join(dir(), 'clean'), upstream)
    return { deployment, run: await deployment.update(['--to', TARGET, '--yes']) }
  },
  async dryRun(upstream) {
    const deployment = await standardDeployment(join(dir(), 'dry-run'), upstream, {
      conflict: true,
    })
    const before = treeState(deployment.dir)
    return { deployment, before, run: await deployment.update(['--to', TARGET, '--dry-run']) }
  },
})

const assignments = (env: string) => env.split('\n').filter((line) => /^[A-Za-z_]\w*=/.test(line))

describe('an update that conflicts with an edit of the user', () => {
  let deployment: Deployment
  let run: UpdateRun

  beforeAll(async () => {
    ;({ deployment, run } = await scenario.conflict())
  })

  test('exits with status 2', () => {
    expect(run.code).toBe(2)
  })

  test('.env keeps every line it had, with the secret and the key of the user', () => {
    expect(deployment.read('.env').startsWith(USER_ENV)).toBe(true)
  })

  test('.env gets the new key of .env.example at its end', () => {
    expect(assignments(deployment.read('.env')).at(-1)).toBe('NEW_KEY=new-default')
  })

  test('a key that the user commented out is not added again', () => {
    expect(assignments(deployment.read('.env'))).toEqual([
      'POSTGRES_PASSWORD=test-secret-123',
      'JWT_SECRET=changeme',
      'EXTRA_USER_KEY=mine',
      'NEW_KEY=new-default',
    ])
  })

  // The override file, the data directories, and the files under the paths
  // that `.gitignore` gives to the user. `seed.sql` is the one that the
  // release ships too: it is skipped, not merged, so it has no line of the
  // release's file and no marker.
  test.for(Object.entries(USER_FILES))('%s is left as the user has it', ([file, content]) => {
    expect(deployment.read(file)).toBe(content)
  })

  test('the line that both sides changed has both versions between markers, and the other change is merged', () => {
    expect(deployment.read('docker-compose.yml')).toBe(
      [
        'services:',
        '  studio:',
        '<<<<<<< yours (docker-compose.yml)',
        '    image: supabase/studio:USER-PINNED',
        '=======',
        '    image: supabase/studio:NEW',
        `>>>>>>> new (${TARGET})`,
        '  db:',
        '    image: supabase/postgres:17',
        '',
      ].join('\n')
    )
  })

  test('a file that is new in the release is added', () => {
    expect(deployment.read('new-only.txt')).toBe('brand new\n')
  })

  test('a file that the release removed stays in place', () => {
    expect(deployment.read('old-only.txt')).toBe('remove me\n')
  })

  test('a file that the user did not edit is replaced by the one of the release', () => {
    expect(deployment.read('volumes/functions/main/index.ts')).toBe('target main\n')
  })

  // `hello/index.ts` is an exception in `.gitignore`, so it is a file of the
  // release: the change of the release and the line of the user are both in,
  // with no line lost or doubled and no marker.
  test.for(Object.entries(MERGED))(
    '%s has the edit of the user after the merge',
    ([file, merged]) => {
      expect(deployment.read(file)).toBe(merged)
    }
  )

  test('the stamp is not advanced', () => {
    expect(deployment.read('.supabase-version')).toBe(`ref=${BASE}\n`)
  })

  test('the summary names the file with the conflict', () => {
    expect(run.output).toContain('Files with merge conflicts')
    expect(run.output).toContain('\n    docker-compose.yml\n')
  })

  // The entries of `upgrades.json` in the window (0.9.0, 1.1.0]. The last
  // one has no `requires`, and the script has to get past it.
  test.for([
    ['[1.0.0]', true, 'an entry inside the window'],
    ['[1.1.0] BREAKING', true, 'the entry of the target, which has no steps'],
    ['[0.9.0]', false, 'the entry of the base'],
    ['Run the demo migration first.', true, 'a required step'],
    ['utils/demo-migrate.sh', true, 'the gate script'],
    ['example.test/guide', true, 'the migration guide'],
  ] as const)('the output has %s: %s (%s)', ([text, shown]) => {
    expect(run.output.includes(text)).toBe(shown)
  })

  test('the keys of .env that are gone from .env.example are listed', () => {
    const listed = run.output.split('gone from the new .env.example')[1] ?? ''
    expect(listed).toContain('    - EXTRA_USER_KEY\n')
  })

  test('one backup is taken, with .env and without the data directories and older backups', async () => {
    const archives = deployment.backups()
    expect(archives).toHaveLength(1)
    const entries = await backupEntries(deployment, archives[0])
    expect(entries).toContain('./.env')
    const excluded = entries.filter((entry) =>
      /volumes\/db\/data|volumes\/storage|backups\//.test(entry)
    )
    expect(excluded).toEqual([])
  })
})

describe('an update without a conflict', () => {
  let deployment: Deployment
  let run: UpdateRun

  beforeAll(async () => {
    ;({ deployment, run } = await scenario.clean())
  })

  test('exits with status 0 and says that it applied cleanly', () => {
    expect(run.code).toBe(0)
    expect(run.output).toContain('Update applied cleanly.')
  })

  test('docker-compose.yml is the one of the release, without a marker', () => {
    expect(deployment.read('docker-compose.yml')).toBe(COMPOSE_TARGET)
  })

  test('the stamp is advanced to the release', () => {
    expect(deployment.read('.supabase-version')).toContain(`ref=${TARGET}\n`)
  })

  test('.env gets the new key', () => {
    expect(assignments(deployment.read('.env'))).toContain('NEW_KEY=new-default')
  })

  test.for(Object.entries(MERGED))(
    '%s has the edit of the user after the merge',
    ([file, merged]) => {
      expect(deployment.read(file)).toBe(merged)
    }
  )

  // `kong.yml` was edited by the user only, so there was nothing to merge
  // into it. `hello/index.ts` was changed by both.
  test('only a file that both sides changed is listed as merged', () => {
    const after = run.output.split('Files merged cleanly (review recommended):\n')[1] ?? ''
    const listed = after
      .split('\n\n')[0]
      .split('\n')
      .map((line) => line.trim())
    expect(listed).toEqual(['volumes/functions/hello/index.ts'])
  })
})

describe('--dry-run', () => {
  let deployment: Deployment
  let before: Record<string, string>
  let run: UpdateRun

  beforeAll(async () => {
    ;({ deployment, before, run } = await scenario.dryRun())
  })

  test('exits with status 0 and says that it is a dry run', () => {
    expect(run.code).toBe(0)
    expect(run.output).toContain('DRY RUN')
  })

  // No key in `.env`, no marker in `docker-compose.yml`, the stamp as it
  // was, no backup, and nothing else either.
  test('changes, adds and removes no file of the deployment', () => {
    expect(treeState(deployment.dir)).toEqual(before)
    expect(deployment.read('.env')).toBe(USER_ENV)
    expect(deployment.read('.supabase-version')).toBe(`ref=${BASE}\n`)
    expect(deployment.exists('backups')).toBe(false)
  })

  test('previews the conflict and the new key', () => {
    expect(run.output).toMatch(/CONFLICTS: +1\n/)
    expect(run.output).toContain('    + NEW_KEY\n')
  })
})
