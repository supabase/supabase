import { randomBytes } from 'node:crypto'

import { redact } from './env.ts'

/**
 * Everything the suite creates in a stack carries this prefix: buckets, users,
 * tables, functions. It marks the object as disposable test data.
 */
export const NAME_PREFIX = 'sh-test'

// Each test file loads its own copy of this module, so the id differs between
// files and between runs, and the counter only has to be unique within a file.
const fileId = randomBytes(4).toString('hex')
let counter = 0

/**
 * A name no other test, file or run uses, for example
 * `sh-test-3fa9c1d2-bucket-1`. Lowercase letters, digits and hyphens only, so
 * it is valid as a bucket name and as the local part of an email address.
 */
export function uniqueName(label: string): string {
  counter += 1
  return `${NAME_PREFIX}-${fileId}-${label}-${counter}`
}

/** Like `uniqueName`, with underscores: valid as an unquoted SQL identifier. */
export function uniqueSqlName(label: string): string {
  return uniqueName(label).replaceAll('-', '_')
}

interface Cleanup {
  what: string
  run: () => Promise<unknown>
}

const CLEANUP_TIMEOUT_MS = 15_000
const cleanups: Cleanup[] = []

/**
 * Registers the removal of something a test created. Register it right after
 * the object exists, before any assertion. The removals of a test file run
 * when the file ends, newest first, also when tests failed.
 *
 * A removal fails when it throws, when it takes longer than 15 seconds, or
 * when it resolves with an `error`, which is how supabase-js reports one.
 */
export function onCleanup(what: string, run: () => Promise<unknown>): void {
  cleanups.push({ what, run })
}

function errorText(error: unknown): string {
  const message =
    typeof error === 'object' && error !== null && 'message' in error ? error.message : error
  return redact(String(message)).slice(0, 200)
}

async function runOne(cleanup: Cleanup): Promise<string | null> {
  let timer: NodeJS.Timeout | undefined
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(
      () => reject(new Error(`no result after ${CLEANUP_TIMEOUT_MS / 1000} s`)),
      CLEANUP_TIMEOUT_MS
    )
  })
  try {
    const result = await Promise.race([cleanup.run(), timeout])
    if (typeof result === 'object' && result !== null && 'error' in result && result.error) {
      return errorText(result.error)
    }
    return null
  } catch (error) {
    return errorText(error)
  } finally {
    clearTimeout(timer)
  }
}

/** Runs the registered removals. Called for every test file by `helpers/setup.ts`. */
export async function runCleanups(): Promise<void> {
  const failures: string[] = []
  for (const cleanup of cleanups.splice(0).reverse()) {
    const failure = await runOne(cleanup)
    if (failure !== null) failures.push(`${cleanup.what}: ${failure}`)
  }
  if (failures.length > 0) {
    throw new Error(`Cleanup failed, test data may be left in the stack:\n${failures.join('\n')}`)
  }
}
