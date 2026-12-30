import { afterAll, beforeAll } from 'vitest'

import { runCleanups } from './names.ts'
import { expectNoOtherRestarts, rememberRestarts } from './restarts.ts'

beforeAll(rememberRestarts)

// Registered before the hooks of the test file, so they run after them, the
// first one last: a file's own afterAll must not close a connection that a
// removal still needs, and the restart counts are read when all else is done.
afterAll(expectNoOtherRestarts)
afterAll(runCleanups, 120_000)
