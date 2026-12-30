import { isAbsolute, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

// This module and dotenv.ts read no `.env`, so the static tests, which have
// no stack, can use them.

const packageDir = fileURLToPath(new URL('..', import.meta.url))

/**
 * The directory `pnpm` was called from. pnpm runs a script from the package
 * directory and keeps the caller's in INIT_CWD. Relative paths in the suite's
 * variables are resolved against it.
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
