import { beforeAll } from 'vitest'

import { describeWhen, need } from '../helpers/services.ts'
import { testStorageChecks, type StorageState } from '../helpers/storage-dataset.ts'
import { loadStorageState } from '../helpers/upgrade-state.ts'

// Reads back what upgrade/seed wrote. It changes nothing that was seeded, so it
// can run any number of times, for example after each change of the stack.
describeWhen(
  need.service('storage'),
  need.publicHost(),
  need.stateDir()
)('upgrade: verify', () => {
  let state: StorageState

  beforeAll(() => {
    state = loadStorageState()
  })

  testStorageChecks(() => state)
})
