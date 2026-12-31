import { createHmac, timingSafeEqual } from 'node:crypto'
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

import { addSecret, requireStackVar, stateDir } from './env.ts'
import type { StorageState } from './storage-dataset.ts'

// The state of the Storage dataset between the runs of the upgrade tests. It
// holds a signed URL and the passwords of two throwaway users, so only its
// owner can read it.

function stateFile(): string {
  if (stateDir === undefined) throw new Error('SELF_HOSTED_STATE_DIR is not set')
  return join(stateDir, 'storage.json')
}

// Cleanup uses these names in SQL and admin requests. Authenticate the seed
// with a stack-specific secret that survives the upgrade and stays out of the file.
function stateTag(state: StorageState): Buffer {
  return createHmac('sha256', requireStackVar('POSTGRES_PASSWORD'))
    .update('self-hosted/upgrade/storage/v1:')
    .update(JSON.stringify(state))
    .digest()
}

/**
 * Creates the state file. It never replaces one: the data that the earlier
 * state describes would stay in the stack with nothing that knows its names.
 */
export function createStorageState(state: StorageState): void {
  const file = stateFile()
  mkdirSync(stateDir!, { recursive: true, mode: 0o700 })
  const tag = stateTag(state).toString('hex')
  writeFileSync(file, `${JSON.stringify({ state, tag }, null, 2)}\n`, { flag: 'wx', mode: 0o600 })
}

export function hasStorageState(): boolean {
  try {
    readFileSync(stateFile())
    return true
  } catch {
    return false
  }
}

export function loadStorageState(): StorageState {
  let text: string
  try {
    text = readFileSync(stateFile(), 'utf8')
  } catch {
    throw new Error(`No ${stateFile()}. Run upgrade/seed with the same directory first.`)
  }
  let saved: { state: StorageState; tag: string }
  try {
    saved = JSON.parse(text)
  } catch {
    // The parser's message can quote the file, which holds passwords.
    throw new Error(`${stateFile()} is not valid JSON`)
  }
  if (
    !saved?.state ||
    typeof saved.tag !== 'string' ||
    !/^[a-f0-9]{64}$/.test(saved.tag) ||
    !timingSafeEqual(stateTag(saved.state), Buffer.from(saved.tag, 'hex'))
  ) {
    throw new Error(
      'Upgrade state has changed or belongs to a different stack. Refusing to use it.'
    )
  }
  const { state } = saved
  const run = /^sh-test-([a-f0-9]{8})-public-\d+$/.exec(state.buckets.public)?.[1]
  if (
    !run ||
    !new RegExp(`^sh-test-${run}-private-[0-9]+$`).test(state.buckets.private) ||
    Object.keys(state.buckets).length !== 2 ||
    !state.policies.every((name) =>
      new RegExp(`^sh_test_${run}_folder_[0-9]+_(read|add|replace)$`).test(name)
    ) ||
    ![state.users.owner.id, state.users.other.id].every((id) =>
      /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(id)
    )
  ) {
    throw new Error('Upgrade state contains unexpected resource names.')
  }
  addSecret(state.signedUrlPath)
  addSecret(state.users.owner.password)
  addSecret(state.users.other.password)
  return state
}

export function removeStorageState(): void {
  rmSync(stateFile(), { force: true })
}
