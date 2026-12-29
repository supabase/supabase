import { expect, test } from 'vitest'

import { describeWhen, need } from '../helpers/services.ts'
import { removeStorage, seedStorage } from '../helpers/storage-dataset.ts'
import { createStorageState, hasStorageState } from '../helpers/upgrade-state.ts'

// The first step of an upgrade test: write data into the stack as it is now,
// and save what a later run needs to read it back.
describeWhen(
  need.service('storage'),
  need.publicHost(),
  need.stateDir()
)('upgrade: seed', () => {
  test('writes the Storage dataset and saves its state', { timeout: 120_000 }, async () => {
    expect(hasStorageState(), 'there is a state from an earlier seed: run upgrade/cleanup').toBe(
      false
    )
    const state = await seedStorage({ keep: true })
    try {
      createStorageState(state)
    } catch (error) {
      await removeStorage(state)
      throw error
    }
  })
})
