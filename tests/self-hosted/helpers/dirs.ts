import { isAbsolute, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

// This module and dotenv.ts read no `.env`, so the static tests, which have
// no stack, can use them.

const packageDir = fileURLToPath(new URL('..', import.meta.url))

/**
 * The directory that relative paths in the suite's variables are resolved
 * against. pnpm runs a script from the package directory and keeps the
 * directory it was started in as INIT_CWD. The scripts of the root
 * `package.json` start a second pnpm from the root of the checkout, so with
 * them it is that root, wherever the first one was called.
 */
export const callerDir = process.env.INIT_CWD ?? process.cwd()

function resolveStackDir(): string {
  const fromEnv = process.env.SELF_HOSTED_DIR
  if (!fromEnv) return resolve(packageDir, '../../docker')
  return isAbsolute(fromEnv) ? fromEnv : resolve(callerDir, fromEnv)
}

/**
 * The `docker/` directory under test, from `SELF_HOSTED_DIR`. For the smoke
 * tests it is the directory of a running stack, and its `.env` describes
 * that stack. The static tests check its files and never read its `.env`.
 */
export const stackDir = resolveStackDir()
