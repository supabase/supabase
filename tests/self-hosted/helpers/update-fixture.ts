import { createHash } from 'node:crypto'
import {
  appendFileSync,
  copyFileSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  readlinkSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { dirname, join } from 'node:path'
import { afterAll, beforeAll } from 'vitest'

import { command, commandEnv, dockerDir, outcome, tail } from './static.ts'

// What the tests of `update.sh` share. The script fetches two versions of
// `docker/` from a git repository and merges them into a deployment
// directory. Here both are made up, in a scratch directory: a repository
// built from a list of releases, and a deployment laid down from one of them
// with the edits of a user. `update.sh` and `.gitignore` are the real ones of
// the `docker/` directory under test. Nothing reaches the network.

/** Files of `docker/`, by their path in it. */
export type Files = Record<string, string | Buffer>

/** One commit of the scratch repository. */
export interface Release {
  /** The commit message. */
  name: string
  /** A tag for the commit. */
  tag?: string
  /** The branch to commit on. It is created from the current commit when it is new. */
  branch?: string
  /** Files to write. */
  files?: Files
  /** Files to remove. */
  remove?: string[]
  /** The content of `upgrades.json`, as a value. */
  manifest?: unknown
}

export interface Upstream {
  /** The repository. `update.sh` gets it as SUPABASE_REPO_URL. */
  dir: string
  /** Adds a commit and returns its id. */
  add(release: Release): Promise<string>
}

export interface UpdateRun {
  /** The exit status of `update.sh`. */
  code: number | null
  /** What it wrote to its output and its error output, in the order it wrote it. */
  output: string
}

export interface UpdateOptions {
  /** A directory of stand-in commands, put first in PATH. */
  stubs?: string
  /** More variables for the script, such as one that a stand-in reads. */
  env?: Record<string, string>
}

export interface Deployment {
  dir: string
  /** The absolute path of a file of the deployment. */
  path(file: string): string
  exists(file: string): boolean
  read(file: string): string
  write(file: string, content: string | Buffer): void
  append(file: string, content: string): void
  /** The archives in `backups/`. */
  backups(): string[]
  /** Runs `sh ./update.sh` with these arguments in the deployment. */
  update(args: string[], options?: UpdateOptions): Promise<UpdateRun>
}

// Git reads the configuration of the user and of the machine, which can sign
// commits, run hooks or ignore more files. Neither the commits made here nor
// the git commands of `update.sh` may depend on it.
const ISOLATED = { GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_NOSYSTEM: '1' }
const AUTHOR = {
  GIT_AUTHOR_NAME: 'Test',
  GIT_AUTHOR_EMAIL: 'test@example.com',
  GIT_COMMITTER_NAME: 'Test',
  GIT_COMMITTER_EMAIL: 'test@example.com',
}

function runGit(dir: string, args: string[]) {
  const env = { ...commandEnv(), ...ISOLATED, ...AUTHOR }
  return command('git', ['-C', dir, ...args], { env })
}

async function git(dir: string, ...args: string[]): Promise<string> {
  const result = await runGit(dir, args)
  if (result.code !== 0) {
    throw new Error(`git ${args[0]} ${outcome(result)} in a scratch repository\n${tail(result, 5)}`)
  }
  return result.stdout.trim()
}

function writeFile(path: string, content: string | Buffer): void {
  mkdirSync(dirname(path), { recursive: true })
  writeFileSync(path, content)
}

async function commit(dir: string, release: Release): Promise<string> {
  if (release.branch !== undefined) {
    const known = await runGit(dir, ['rev-parse', '--verify', '-q', release.branch])
    await git(dir, 'checkout', '-q', ...(known.code === 0 ? [] : ['-b']), release.branch)
  }
  const root = join(dir, 'docker')
  for (const [file, content] of Object.entries(release.files ?? {})) {
    writeFile(join(root, file), content)
  }
  for (const file of release.remove ?? []) rmSync(join(root, file))
  if (release.manifest !== undefined) {
    writeFile(join(root, 'upgrades.json'), `${JSON.stringify(release.manifest, null, 2)}\n`)
  }
  // With --force, a file under a path that `.gitignore` gives to the user is
  // committed too: a release can ship one.
  await git(dir, 'add', '--all', '--force', 'docker')
  await git(dir, 'commit', '-q', '-m', release.name)
  if (release.tag !== undefined) await git(dir, 'tag', release.tag)
  return git(dir, 'rev-parse', 'HEAD')
}

/**
 * A git repository with a `docker/` directory and one commit per release.
 * Every commit has the real `.gitignore`, which is where `update.sh` reads
 * from which paths belong to the user. The branch is named here because
 * git's own default differs between versions, and `update.sh` falls back to
 * `master` when the repository has no release tag.
 */
export async function createUpstream(
  dir: string,
  releases: Release[],
  branch = 'master'
): Promise<Upstream> {
  mkdirSync(join(dir, 'docker'), { recursive: true })
  await git(dir, 'init', '-q', '-b', branch)
  copyFileSync(join(dockerDir, '.gitignore'), join(dir, 'docker', '.gitignore'))
  const upstream: Upstream = { dir, add: (release) => commit(dir, release) }
  for (const release of releases) await upstream.add(release)
  return upstream
}

/**
 * A deployment with the files of `docker/` at a tag or a commit of the
 * repository, and the `update.sh` under test in place of the one the release
 * has. It has no `.env` and no stamp yet.
 */
export async function layDown(dir: string, upstream: Upstream, ref: string): Promise<Deployment> {
  mkdirSync(dir, { recursive: true })
  const archive = `${dir}.tar`
  await git(upstream.dir, 'archive', '--format=tar', '-o', archive, `${ref}:docker`)
  const unpacked = await command('tar', ['-xf', archive, '-C', dir])
  rmSync(archive)
  if (unpacked.code !== 0) {
    throw new Error(`tar ${outcome(unpacked)} for a scratch deployment\n${tail(unpacked, 5)}`)
  }
  copyFileSync(join(dockerDir, 'update.sh'), join(dir, 'update.sh'))

  // Where `mktemp` reads TMPDIR, the temporary files of `update.sh` go next
  // to the deployment and end with the scratch directory, whatever becomes
  // of a run. The `mktemp` of macOS has a directory of its own: there the
  // script's cleanup on exit is what removes them.
  const temp = `${dir}.tmp`
  mkdirSync(temp)

  const path = (file: string) => join(dir, file)
  return {
    dir,
    path,
    exists: (file) => existsSync(path(file)),
    read: (file) => readFileSync(path(file), 'utf8'),
    write: (file, content) => writeFile(path(file), content),
    append: (file, content) => appendFileSync(path(file), content),
    backups: () =>
      existsSync(path('backups'))
        ? readdirSync(path('backups')).filter((file) => file.endsWith('.tgz'))
        : [],
    async update(args, options = {}) {
      const base = commandEnv()
      const env = {
        ...base,
        ...ISOLATED,
        TMPDIR: temp,
        SUPABASE_REPO_URL: upstream.dir,
        ...options.env,
        PATH: options.stubs === undefined ? base.PATH : `${options.stubs}:${base.PATH}`,
      }
      // One stream, as a terminal shows it: a message of the script is found
      // whichever of the two it was written to. No case may reach the
      // question that `update.sh` asks before a breaking update: started
      // from a terminal, the script would ask there, and the run would end
      // at its time limit.
      const script = 'exec sh ./update.sh "$@" 2>&1'
      const result = await command('sh', ['-c', script, 'sh', ...args], { cwd: dir, env })
      if (result.problem !== null) {
        throw new Error(`sh update.sh ${args.join(' ')} ${result.problem}\n${tail(result, 15)}`)
      }
      return { code: result.code, output: result.stdout }
    },
  }
}

/** The names in a backup archive of the deployment. */
export async function backupEntries(deployment: Deployment, archive: string): Promise<string[]> {
  const listed = await command('tar', ['-tzf', deployment.path(join('backups', archive))])
  if (listed.code !== 0)
    throw new Error(`tar ${outcome(listed)} for ${archive}\n${tail(listed, 5)}`)
  return listed.stdout.split('\n').filter((entry) => entry !== '')
}

/**
 * Every file, directory and link under a directory, with a checksum of each
 * file. Two states are equal when nothing was added, removed or changed.
 */
export function treeState(dir: string): Record<string, string> {
  const state: Record<string, string> = {}
  const entries = readdirSync(dir, { recursive: true, withFileTypes: true })
  for (const entry of entries) {
    const path = join(entry.parentPath, entry.name)
    const name = path.slice(dir.length + 1)
    if (entry.isDirectory()) state[name] = 'directory'
    else if (entry.isSymbolicLink()) state[name] = `link to ${readlinkSync(path)}`
    else state[name] = createHash('sha256').update(readFileSync(path)).digest('hex')
  }
  return state
}

// The releases that most cases use. The update goes from BASE to TARGET.
// `1.0.0` exists only as an entry of the manifest.

export const BASE = 'self-hosted/v0.9.0'
export const TARGET = 'self-hosted/v1.1.0'
/**
 * A tag whose `upgrades.json` is valid JSON and not an object. It is not a
 * release tag, and its name sorts after the release tags: a default target
 * that was simply the last tag of the repository would be this one.
 */
export const MALFORMED = 'unreleased/malformed-manifest'

export const COMPOSE_BASE = `services:
  studio:
    image: supabase/studio:OLD
  db:
    image: supabase/postgres:15
`
export const COMPOSE_TARGET = `services:
  studio:
    image: supabase/studio:NEW
  db:
    image: supabase/postgres:17
`
export const ENV_EXAMPLE_BASE = `POSTGRES_PASSWORD=changeme
JWT_SECRET=changeme
KEEP_ME=base-default
`

const HELLO = 'volumes/functions/hello/index.ts'
const KONG = 'volumes/api/kong.yml'

const standardReleases = (more: MoreFiles): Release[] => [
  {
    name: 'base',
    tag: BASE,
    files: {
      'docker-compose.yml': COMPOSE_BASE,
      '.env.example': ENV_EXAMPLE_BASE,
      [KONG]: 'base kong\n',
      'old-only.txt': 'remove me\n',
      'volumes/functions/main/index.ts': 'base main\n',
      // `.gitignore` lists the function as an exception of the user's
      // directory, so it is a file of the release and is merged.
      [HELLO]: 'greeting=base\nmiddle\ntail\n',
      ...more.base,
    },
  },
  {
    name: 'target',
    tag: TARGET,
    files: {
      'docker-compose.yml': COMPOSE_TARGET,
      '.env.example': `${ENV_EXAMPLE_BASE}NEW_KEY=new-default\n`,
      'new-only.txt': 'brand new\n',
      'volumes/functions/main/index.ts': 'target main\n',
      [HELLO]: 'greeting=target\nmiddle\ntail\n',
      // A file of the release under a path that `.gitignore` gives to the
      // user. It must never replace the user's file of that name.
      'volumes/snippets/seed.sql': 'VENDOR SEED\n',
      ...more.target,
    },
    remove: ['old-only.txt'],
    // The update window is (0.9.0, 1.1.0]: the entry of the base is outside
    // it, the two others are in it. `update.sh` reads the entries in the
    // order of their keys, and the last one has no `requires` on purpose: a
    // loop that ended on such an entry once stopped the script. Add no key
    // that sorts after 1.1.0.
    manifest: {
      '0.9.0': { breaking: true },
      '1.0.0': {
        breaking: true,
        gate: 'utils/demo-migrate.sh',
        migration_guide_url: 'https://example.test/guide',
        requires: ['Run the demo migration first.'],
      },
      '1.1.0': { breaking: true },
    },
  },
  { name: 'malformed manifest', tag: MALFORMED, manifest: ['valid JSON, but not an object'] },
]

/** Files that a case adds to the two releases. */
export interface MoreFiles {
  base?: Files
  target?: Files
}

export function standardUpstream(dir: string, more: MoreFiles = {}): Promise<Upstream> {
  return createUpstream(dir, standardReleases(more))
}

/** The `.env` of the standard deployment before an update. */
export const USER_ENV = `POSTGRES_PASSWORD=test-secret-123
JWT_SECRET=changeme
#KEEP_ME=base-default
EXTRA_USER_KEY=mine
`

/** What the user of the standard deployment owns. An update must leave each file as it is. */
export const USER_FILES: Record<string, string> = {
  'docker-compose.override.yml': 'services: {}\n# my override\n',
  'volumes/db/data/keep.txt': 'DBDATA\n',
  'volumes/storage/keep.txt': 'OBJ\n',
  'volumes/snippets/user.sql': 'USER_SNIPPET\n',
  'volumes/functions/my-fn/index.ts': 'user fn\n',
  // The same path as the file that TARGET ships.
  'volumes/snippets/seed.sql': 'USER SEED\n',
}

/** The files of a release that the user of the standard deployment edited, as they are before an update. */
export const EDITED = {
  // Upstream does not change this file.
  [KONG]: 'base kong\nuser added line\n',
  // Upstream changes another line of this one.
  [HELLO]: 'greeting=base\nmiddle\ntail\nuser hello\n',
}

/** The same two files after an update to TARGET: both sides' changes are in. */
export const MERGED = {
  [KONG]: 'base kong\nuser added line\n',
  [HELLO]: 'greeting=target\nmiddle\ntail\nuser hello\n',
}

export const COMPOSE_PINNED = COMPOSE_BASE.replace('studio:OLD', 'studio:USER-PINNED')

/**
 * A configured deployment at BASE: a secret in `.env`, a key that the user
 * commented out and one of their own, an override file, data directories,
 * files in the paths that belong to the user, edits of two files of the
 * release, and the stamp. With `conflict`, the user also pinned the image
 * that TARGET changes, so the update can't merge that line.
 */
export async function standardDeployment(
  dir: string,
  upstream: Upstream,
  options: { conflict?: boolean } = {}
): Promise<Deployment> {
  const deployment = await layDown(dir, upstream, BASE)
  deployment.write('.env', USER_ENV)
  for (const [file, content] of Object.entries(USER_FILES)) deployment.write(file, content)
  for (const [file, content] of Object.entries(EDITED)) deployment.write(file, content)
  deployment.write('.supabase-version', `ref=${BASE}\n`)
  if (options.conflict) deployment.write('docker-compose.yml', COMPOSE_PINNED)
  return deployment
}

/** The version that the stamp of a deployment records, or `null` without a stamp. */
export function stampedRef(deployment: Deployment): string | null {
  if (!deployment.exists('.supabase-version')) return null
  return /^ref=(.*)$/m.exec(deployment.read('.supabase-version'))?.[1] ?? null
}

type Setups<Shared> = Record<string, (shared: Shared) => Promise<unknown>>

/**
 * The scenarios of a test file, started together. A scenario is a deployment
 * of its own with the runs of `update.sh` in it, so scenarios can't touch
 * each other, and a run takes about a second. `shared` is built once, before
 * them. A group of tests takes its scenario in a `beforeAll` hook:
 *
 *     const scenario = scenarios(() => standardUpstream(join(dir(), 'upstream')), {
 *       async clean(upstream) { ... },
 *     })
 *
 *     describe('an update without a conflict', () => {
 *       beforeAll(async () => {
 *         ;({ deployment, run } = await scenario.clean())
 *       })
 *
 * A scenario that fails fails the group that takes it, and no other. Call
 * this after `scratchDir()`: the file then ends only when every scenario
 * has, and the directory is removed after that.
 */
export function scenarios<Shared, T extends Setups<Shared>>(
  shared: () => Promise<Shared>,
  setups: T
): { [Name in keyof T]: () => ReturnType<T[Name]> } {
  const started = new Map<string, Promise<unknown>>()
  beforeAll(async () => {
    const value = await shared()
    for (const [name, setup] of Object.entries(setups)) {
      const result = setup(value)
      // The failure is thrown where the scenario is taken.
      result.catch(() => {})
      started.set(name, result)
    }
  })
  afterAll(async () => {
    await Promise.allSettled(started.values())
  })
  const take = (name: string) => () => {
    const result = started.get(name)
    if (result === undefined) throw new Error(`The scenario ${name} was not started`)
    return result
  }
  const taken = Object.keys(setups).map((name) => [name, take(name)])
  return Object.fromEntries(taken) as { [Name in keyof T]: () => ReturnType<T[Name]> }
}
