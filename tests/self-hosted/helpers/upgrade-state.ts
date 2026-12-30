import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

import { addSecret, stateDir } from './env.ts'
import type { StorageState } from './storage-dataset.ts'

// The state of the Storage dataset between the runs of the upgrade tests. It
// holds a signed URL and the passwords of two throwaway users, so only its
// owner can read it.

function stateFile(): string {
  if (stateDir === undefined) throw new Error('SELF_HOSTED_STATE_DIR is not set')
  return join(stateDir, 'storage.json')
}

/**
 * Creates the state file. It never replaces one: the data that the earlier
 * state describes would stay in the stack with nothing that knows its names.
 */
export function createStorageState(state: StorageState): void {
  const file = stateFile()
  mkdirSync(stateDir!, { recursive: true })
  writeFileSync(file, `${JSON.stringify(state, null, 2)}\n`, { flag: 'wx', mode: 0o600 })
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
  let state: StorageState
  try {
    state = JSON.parse(text)
  } catch {
    // The parser's message can quote the file, which holds passwords.
    throw new Error(`${stateFile()} is not valid JSON`)
  }
  addSecret(state.signedUrlPath)
  addSecret(state.users.owner.password)
  addSecret(state.users.other.password)
  return state
}

export function removeStorageState(): void {
  rmSync(stateFile(), { force: true })
}
